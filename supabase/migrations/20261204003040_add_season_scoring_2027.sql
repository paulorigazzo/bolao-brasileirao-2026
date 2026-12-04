-- Regra aprovada: 1 ponto TOTAL por placar exato invertido apenas em 2027.
-- Preserva a função legada de quatro argumentos, os dados e os controles de acesso.
-- Aplicação remota depende de revisão; testar primeiro em cópia isolada.
begin;

create function public.calcular_pontos_temporada(
  p_palpite_casa integer, p_palpite_fora integer,
  p_resultado_casa integer, p_resultado_fora integer, p_temporada integer
) returns integer
language sql immutable security invoker
set search_path = ''
as $$
  select case
    when p_temporada = 2027 and (p_palpite_casa is null or p_palpite_fora is null
      or p_resultado_casa is null or p_resultado_fora is null) then 0
    when p_temporada = 2027 and p_resultado_casa <> p_resultado_fora
      and p_palpite_casa = p_resultado_fora and p_palpite_fora = p_resultado_casa then 1
    else public.calcular_pontos(p_palpite_casa,p_palpite_fora,p_resultado_casa,p_resultado_fora)
  end;
$$;
revoke all on function public.calcular_pontos_temporada(integer,integer,integer,integer,integer) from public;
grant execute on function public.calcular_pontos_temporada(integer,integer,integer,integer,integer) to anon, authenticated, service_role;
comment on function public.calcular_pontos_temporada(integer,integer,integer,integer,integer) is 'Pontuação pela temporada explícita do jogo. Invertido não empatado: 1 ponto total em 2027; legado preservado para demais temporadas.';

CREATE OR REPLACE FUNCTION private.criar_checkpoint_competitivo(p_tipo text, p_rodada integer DEFAULT NULL::integer)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare
  v_checkpoint_id bigint;
begin
  if p_tipo not in ('baseline_v6_15_0', 'rodada') then
    raise exception 'Tipo de checkpoint competitivo invÃ¡lido: %', p_tipo;
  end if;

  if p_tipo = 'rodada' then
    if p_rodada is null or p_rodada not between 1 and 38 then
      raise exception 'Rodada invÃ¡lida para checkpoint: %', p_rodada;
    end if;

    if (
      select count(*) <> 10
          or count(*) filter (
            where status = 'encerrado'
              and gols_casa is not null
              and gols_fora is not null
          ) <> 10
        from public.jogos
       where rodada = p_rodada
    ) then
      return null;
    end if;
  elsif p_rodada is not null then
    raise exception 'O baseline nÃ£o deve informar rodada';
  end if;

  insert into private.checkpoints_competitivos (
    tipo,
    rodada,
    jogos_encerrados,
    palpites_avaliados,
    participantes
  )
  select
    p_tipo,
    p_rodada,
    count(*) filter (
      where j.status = 'encerrado'
        and j.gols_casa is not null
        and j.gols_fora is not null
    ),
    (
      select count(*)
        from public.palpites p
        join public.jogos jogo on jogo.id_jogo = p.id_jogo
       where jogo.status = 'encerrado'
         and jogo.gols_casa is not null
         and jogo.gols_fora is not null
    ),
    (select count(*) from public.participantes)
  from public.jogos j
  on conflict do nothing
  returning id into v_checkpoint_id;

  if v_checkpoint_id is null then
    return null;
  end if;

  with totais as (
    select
      participante.user_id,
      participante.nome as usuario,
      coalesce(sum(public.calcular_pontos_temporada(palpite.gols_casa,palpite.gols_fora,jogo.gols_casa,jogo.gols_fora,jogo.temporada)) filter (
        where jogo.status = 'encerrado'
          and jogo.gols_casa is not null
          and jogo.gols_fora is not null
      ), 0)::integer as pontos,
      count(palpite.id) filter (
        where jogo.status = 'encerrado'
          and jogo.gols_casa is not null
          and jogo.gols_fora is not null
          and palpite.gols_casa = jogo.gols_casa
          and palpite.gols_fora = jogo.gols_fora
      )::integer as exatos
    from public.participantes participante
    left join public.palpites palpite on palpite.user_id = participante.user_id
    left join public.jogos jogo on jogo.id_jogo = palpite.id_jogo
    group by participante.user_id, participante.nome
  ), ranking as (
    select
      user_id,
      usuario,
      pontos,
      exatos,
      row_number() over (
        order by pontos desc, exatos desc, usuario asc
      )::integer as posicao
    from totais
  )
  insert into private.ranking_checkpoints (
    checkpoint_id,
    user_id,
    usuario,
    pontos,
    exatos,
    posicao
  )
  select
    v_checkpoint_id,
    user_id,
    usuario,
    pontos,
    exatos,
    posicao
  from ranking;

  return v_checkpoint_id;
end;
$function$;

CREATE OR REPLACE FUNCTION private.obter_destaques_rodada_liga(p_liga_id uuid, p_rodada integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_result jsonb;
begin
  if (select auth.uid()) is null or not private.usuario_membro_ativo(p_liga_id) then
    raise exception 'Associação ativa à liga obrigatória.' using errcode = '42501';
  end if;
  if p_rodada is null or p_rodada < 1 or p_rodada > 38 then
    raise exception 'Rodada inválida.' using errcode = '22023';
  end if;

  with games as (
    select j.*,
      case
        when lower(coalesce(j.status,'')) ~ '(cancel|anulad)' then 'cancelled'
        when lower(coalesce(j.status,'')) ~ '(suspend|suspens)' then 'suspended'
        when lower(coalesce(j.status,'')) ~ '(adiad|postpon)' then 'postponed'
        when lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)' then 'finished'
        when lower(coalesce(j.status,'')) ~ '(vivo|andamento|intervalo|1-tempo|2-tempo|in[_-]play|half[_-]time|paused|^live$)' then 'live'
        else 'future' end as phase,
      j.gols_casa is not null and j.gols_fora is not null
        and j.gols_casa >= 0 and j.gols_fora >= 0 as valid_score
    from public.jogos j
    join public.temporadas t on t.ano=j.temporada
    join public.ligas l on l.temporada_id=t.id
    where l.id=p_liga_id and j.rodada=p_rodada
  ), official as (
    select * from public.obter_ranking_liga(p_liga_id)
  ), totals as (
    select o.user_id,o.nome,o.pontos as official_total,o.exatos as official_exact,o.posicao as official_position,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,g.gols_casa,g.gols_fora,g.temporada))
        filter(where g.phase='finished' and g.valid_score),0)::integer as confirmed,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,g.gols_casa,g.gols_fora,g.temporada))
        filter(where g.phase in ('live','suspended') and g.valid_score),0)::integer as provisional,
      count(*) filter(where g.phase='finished' and g.valid_score and p.gols_casa=g.gols_casa and p.gols_fora=g.gols_fora)::integer as confirmed_exact,
      count(*) filter(where g.phase in ('live','suspended') and g.valid_score and p.gols_casa=g.gols_casa and p.gols_fora=g.gols_fora)::integer as provisional_exact
    from official o
    left join public.palpites p on p.user_id=o.user_id
    left join games g on g.id_jogo=p.id_jogo
    group by o.user_id,o.nome,o.pontos,o.exatos,o.posicao
  ), projected as (
    select t.*, t.confirmed+t.provisional as total, t.confirmed_exact+t.provisional_exact as exact,
      t.official_total+t.provisional as projected_total,
      -- Equal names retain the official order; no artificial movement on ties.
      row_number() over(order by t.official_total+t.provisional desc,t.official_exact+t.provisional_exact desc,t.nome,t.official_position) as projected_position
    from totals t
  ), ranked as (
    select p.*, row_number() over(order by p.total desc,p.exact desc,p.nome,p.user_id) as position,
      max(p.projected_total) over()-p.projected_total as gap from projected p
  ), lifecycle as (
    select count(*) as total,
      count(*) filter(where phase='finished' and valid_score) as finished,
      count(*) filter(where phase='live') as live,
      count(*) filter(where phase='live' and valid_score) as live_with_score,
      count(*) filter(where phase='suspended') as suspended,
      count(*) filter(where phase='suspended' and valid_score) as suspended_with_score,
      count(*) filter(where phase='postponed') as postponed,
      count(*) filter(where phase='future') as future,
      count(*) filter(where phase='cancelled') as cancelled,
      max(coalesce(g.sincronizado_em,g.atualizado_em)) as updated_at
    from games g
  )
  select jsonb_build_object(
    'round',p_rodada,'leagueId',p_liga_id,'updatedAt',l.updated_at,
    'lifecycle',jsonb_build_object('total',l.total,'finished',l.finished,'live',l.live,
      'liveWithScore',l.live_with_score,'suspended',l.suspended,'suspendedWithScore',l.suspended_with_score,
      'postponed',l.postponed,'future',l.future,'cancelled',l.cancelled,
      'complete',l.total>0 and l.finished+l.cancelled=l.total),
    'ranking',coalesce((select jsonb_agg(jsonb_build_object(
      'user_id',r.user_id,'nome',r.nome,'position',r.position,
      'confirmed',r.confirmed,'provisional',r.provisional,'total',r.total,'exact',r.exact,
      'officialPosition',r.official_position,'projectedPosition',r.projected_position,'gap',r.gap
    ) order by r.position) from ranked r),'[]'::jsonb)
  ) into v_result from lifecycle l;
  return v_result;
end;
$function$;

CREATE OR REPLACE FUNCTION private.ocorrencias_protecao_recuperacao()
 RETURNS TABLE(chave text, id_jogo bigint, rodada integer, time_casa text, time_fora text, tipo text, severidade text, explicacao text, status_preservado text, status_atual text, gols_casa_preservado integer, gols_fora_preservado integer, gols_casa_atual integer, gols_fora_atual integer, alteracao_registrada boolean, palpites_afetados integer, checkpoint_consistente boolean, pode_conferir boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
  with divergencias_base as (
    select
      snapshot.id_jogo,
      jogo.rodada,
      jogo.time_casa,
      jogo.time_fora,
      snapshot.status as status_preservado,
      jogo.status as status_atual,
      snapshot.gols_casa as gols_casa_preservado,
      snapshot.gols_fora as gols_fora_preservado,
      jogo.gols_casa as gols_casa_atual,
      jogo.gols_fora as gols_fora_atual,
      exists (
        select 1
          from private.historico_resultados historico
         where historico.id_jogo = jogo.id_jogo
           and historico.status_novo is not distinct from jogo.status
           and historico.gols_casa_novo is not distinct from jogo.gols_casa
           and historico.gols_fora_novo is not distinct from jogo.gols_fora
      ) as alteracao_registrada,
      (
        select count(*)::integer
          from private.palpites_encerrados_snapshot palpite
         where palpite.id_jogo = jogo.id_jogo
           and public.calcular_pontos_temporada(palpite.gols_casa,palpite.gols_fora,snapshot.gols_casa,snapshot.gols_fora,jogo.temporada) is distinct from public.calcular_pontos_temporada(palpite.gols_casa,palpite.gols_fora,jogo.gols_casa,jogo.gols_fora,jogo.temporada)
      ) as palpites_afetados
    from private.jogos_encerrados_snapshot snapshot
    join public.jogos jogo on jogo.id_jogo = snapshot.id_jogo
    where jogo.status is distinct from snapshot.status
       or jogo.gols_casa is distinct from snapshot.gols_casa
       or jogo.gols_fora is distinct from snapshot.gols_fora
  ), divergencias as (
    select
      divergencia.*,
      case
        when checkpoint.id is null then null
        when divergencia.palpites_afetados = 0 then true
        when exists (
          select 1
            from private.historico_resultados historico
           where historico.id_jogo = divergencia.id_jogo
             and historico.status_novo is not distinct from divergencia.status_atual
             and historico.gols_casa_novo is not distinct from divergencia.gols_casa_atual
             and historico.gols_fora_novo is not distinct from divergencia.gols_fora_atual
             and historico.registrado_em <= checkpoint.criado_em
        ) then true
        else false
      end as checkpoint_consistente
    from divergencias_base divergencia
    left join private.checkpoints_competitivos checkpoint
      on checkpoint.tipo = 'rodada'
     and checkpoint.rodada = divergencia.rodada
  ), ocorrencias_divergentes as (
    select
      'divergencia:' || divergencia.id_jogo || ':' || md5(concat_ws('|',
        divergencia.status_preservado,
        divergencia.status_atual,
        divergencia.gols_casa_preservado::text,
        divergencia.gols_fora_preservado::text,
        divergencia.gols_casa_atual::text,
        divergencia.gols_fora_atual::text
      )) as chave,
      divergencia.id_jogo,
      divergencia.rodada,
      divergencia.time_casa,
      divergencia.time_fora,
      case
        when divergencia.checkpoint_consistente is false then 'impacto_checkpoint'
        when divergencia.alteracao_registrada then 'alteracao_registrada'
        else 'divergencia_sem_historico'
      end as tipo,
      case
        when divergencia.checkpoint_consistente is false then 'critica'
        when divergencia.alteracao_registrada then 'informativa'
        else 'critica'
      end as severidade,
      case
        when divergencia.status_preservado is not distinct from divergencia.status_atual
         and divergencia.gols_casa_preservado is not distinct from divergencia.gols_casa_atual
         and divergencia.gols_fora_preservado is distinct from divergencia.gols_fora_atual
          then format('Placar do visitante corrigido de %s para %s após a primeira captura.',
            divergencia.gols_fora_preservado, divergencia.gols_fora_atual)
        when divergencia.status_preservado is not distinct from divergencia.status_atual
         and divergencia.gols_casa_preservado is distinct from divergencia.gols_casa_atual
         and divergencia.gols_fora_preservado is not distinct from divergencia.gols_fora_atual
          then format('Placar do mandante corrigido de %s para %s após a primeira captura.',
            divergencia.gols_casa_preservado, divergencia.gols_casa_atual)
        when divergencia.gols_casa_preservado is distinct from divergencia.gols_casa_atual
          or divergencia.gols_fora_preservado is distinct from divergencia.gols_fora_atual
          then format('Resultado atualizado após o encerramento: %s×%s → %s×%s.',
            divergencia.gols_casa_preservado, divergencia.gols_fora_preservado,
            divergencia.gols_casa_atual, divergencia.gols_fora_atual)
        else format('Status atualizado após a captura: %s → %s.',
          divergencia.status_preservado, divergencia.status_atual)
      end as explicacao,
      divergencia.status_preservado,
      divergencia.status_atual,
      divergencia.gols_casa_preservado,
      divergencia.gols_fora_preservado,
      divergencia.gols_casa_atual,
      divergencia.gols_fora_atual,
      divergencia.alteracao_registrada,
      divergencia.palpites_afetados,
      divergencia.checkpoint_consistente,
      divergencia.checkpoint_consistente is false or not divergencia.alteracao_registrada as pode_conferir
    from divergencias divergencia
  ), jogos_sem_snapshot as (
    select
      'sem_snapshot:' || jogo.id_jogo as chave,
      jogo.id_jogo,
      jogo.rodada,
      jogo.time_casa,
      jogo.time_fora,
      'jogo_sem_snapshot'::text as tipo,
      'atencao'::text as severidade,
      'Jogo encerrado sem cópia de recuperação; a captura precisa ser conferida.'::text as explicacao,
      null::text as status_preservado,
      jogo.status as status_atual,
      null::integer as gols_casa_preservado,
      null::integer as gols_fora_preservado,
      jogo.gols_casa as gols_casa_atual,
      jogo.gols_fora as gols_fora_atual,
      false as alteracao_registrada,
      0::integer as palpites_afetados,
      null::boolean as checkpoint_consistente,
      true as pode_conferir
    from public.jogos jogo
    where jogo.status = 'encerrado'
      and jogo.gols_casa is not null
      and jogo.gols_fora is not null
      and not exists (
        select 1
          from private.jogos_encerrados_snapshot snapshot
         where snapshot.id_jogo = jogo.id_jogo
      )
  )
  select * from ocorrencias_divergentes
  union all
  select * from jogos_sem_snapshot;
$function$;

CREATE OR REPLACE FUNCTION public.obter_conteudo_push_automatico(p_id uuid, p_worker uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare q public.push_automaticos%rowtype; s public.push_subscriptions%rowtype;
  v_inicio timestamptz; v_due timestamptz; v_close timestamptz;
  v_pending integer; v_points integer; v_exact integer; v_nome text;
begin
  select * into q from public.push_automaticos x where x.id=p_id and x.worker_id=p_worker
    and x.estado='processing' and x.reserva_ate>now();
  if not found then return null; end if;
  select * into s from public.push_subscriptions x where x.id=q.subscription_id and x.ativo is true;
  if not found or not private.push_automatico_usuario_elegivel(s.user_id,q.temporada) then return null; end if;
  if q.tipo='summary' then
    if not private.push_automatico_rodada_completa(q.temporada,q.rodada) then
      return jsonb_build_object('deferUntil',now()+interval '5 minutes');
    end if;
    select coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada)),0)::integer,
      count(*) filter(where p.gols_casa=j.gols_casa and p.gols_fora=j.gols_fora)::integer
    into v_points,v_exact from public.jogos j
    join public.palpites p on p.id_jogo=j.id_jogo and p.user_id=s.user_id
    where j.temporada=q.temporada and j.rodada=q.rodada
      and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
      and j.gols_casa is not null and j.gols_fora is not null;
    return jsonb_build_object('endpoint',s.endpoint,'p256dh',s.p256dh,'auth',s.auth,
      'points',v_points,'exact',v_exact,'ttl',3600);
  end if;
  select min(j.inicio) into v_inicio from public.jogos j
    where j.temporada=q.temporada and j.rodada=q.rodada
      and lower(coalesce(j.status,'')) !~ '(cancel|anulad|adiad|postpon)';
  v_due:=v_inicio-case when q.tipo='12h' then interval '12 hours' else interval '2 hours' end;
  if v_due is null or now()>v_due+interval '15 minutes' then return null; end if;
  if now()<v_due then return jsonb_build_object('deferUntil',v_due); end if;
  select count(*)::integer,min(j.inicio-interval '30 minutes') into v_pending,v_close
  from public.jogos j where j.temporada=q.temporada and j.rodada=q.rodada
    and j.inicio>now()+interval '30 minutes'
    and lower(coalesce(j.status,'')) !~ '(encerr|finaliz|awarded|finished|cancel|anulad|adiad|postpon)'
    and not exists(select 1 from public.palpites p where p.user_id=s.user_id and p.id_jogo=j.id_jogo);
  if v_pending=0 then return null; end if;
  select p.nome into v_nome from public.participantes p where p.user_id=s.user_id;
  return jsonb_build_object('endpoint',s.endpoint,'p256dh',s.p256dh,'auth',s.auth,
    'name',v_nome,'pendingOpenPicks',v_pending,'nextCloseAt',v_close,
    'ttl',greatest(0,least(900,extract(epoch from v_close-now())::integer)));
end;
$function$;

CREATE OR REPLACE FUNCTION public.obter_movimentacao_ranking_liga(p_liga_id uuid)
 RETURNS TABLE(user_id uuid, nome text, rodada_anterior integer, posicao_anterior bigint, rodada_atual integer, posicao_atual bigint, variacao integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not private.usuario_membro_ativo(p_liga_id) then
    raise exception 'Associação ativa à liga obrigatória.' using errcode = '42501';
  end if;

  return query
  with contexto as (
    select t.ano
    from public.ligas l
    join public.temporadas t on t.id = l.temporada_id
    where l.id = p_liga_id
  ),
  rodadas_encerradas as (
    select distinct j.rodada
    from contexto c
    join public.jogos j on j.temporada = c.ano
    where j.rodada is not null
      and lower(coalesce(j.status, '')) ~ '(encerr|finaliz|awarded)'
      and lower(coalesce(j.status, '')) !~ '(cancel|anulad)'
      and j.gols_casa is not null
      and j.gols_fora is not null
  ),
  cortes as (
    select rodada, row_number() over (order by rodada desc) as ordem
    from rodadas_encerradas
    order by rodada desc
    limit 2
  ),
  membros as (
    select lm.user_id, participante.nome
    from public.liga_membros lm
    join public.participantes participante
      on participante.user_id = lm.user_id and participante.ativo is true
    where lm.liga_id = p_liga_id and lm.status = 'ativo'
  ),
  totais as (
    select c.rodada, c.ordem, m.user_id, m.nome,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada))
        filter (where lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)'
          and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
          and j.gols_casa is not null and j.gols_fora is not null), 0)::integer as pontos,
      count(*) filter (where lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)'
        and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
        and j.gols_casa is not null and j.gols_fora is not null
        and p.gols_casa = j.gols_casa and p.gols_fora = j.gols_fora)::integer as exatos
    from cortes c
    cross join membros m
    cross join contexto contexto_liga
    left join public.palpites p on p.user_id = m.user_id
    left join public.jogos j on j.id_jogo = p.id_jogo
      and j.temporada = contexto_liga.ano
      and j.rodada <= c.rodada
    group by c.rodada, c.ordem, m.user_id, m.nome
  ),
  posicoes as (
    select t.*,
      row_number() over (partition by t.rodada order by t.pontos desc,t.exatos desc,t.nome)::bigint as posicao
    from totais t
  ),
  atual as (
    select * from posicoes where ordem = 1
  ),
  anterior as (
    select * from posicoes where ordem = 2
  )
  select a.user_id, a.nome,
    ant.rodada as rodada_anterior,
    ant.posicao as posicao_anterior,
    a.rodada as rodada_atual,
    a.posicao as posicao_atual,
    case when ant.posicao is null then 0 else (ant.posicao - a.posicao)::integer end as variacao
  from atual a
  left join anterior ant on ant.user_id = a.user_id
  order by a.posicao;
end;
$function$;

CREATE OR REPLACE FUNCTION public.obter_ranking_liga(p_liga_id uuid)
 RETURNS TABLE(posicao bigint, user_id uuid, nome text, pontos integer, exatos integer, palpites integer, avaliados integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not private.usuario_membro_ativo(p_liga_id) then
    raise exception 'Associação ativa à liga obrigatória.' using errcode = '42501';
  end if;
  return query
  with totais as (
    select lm.user_id, participante.nome,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada))
        filter (where lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)'
          and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
          and j.gols_casa is not null and j.gols_fora is not null), 0)::integer as pontos,
      count(*) filter (where lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)'
        and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
        and p.gols_casa = j.gols_casa and p.gols_fora = j.gols_fora)::integer as exatos,
      count(j.id_jogo)::integer as palpites,
      count(*) filter (where lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded)'
        and lower(coalesce(j.status,'')) !~ '(cancel|anulad)'
        and j.gols_casa is not null and j.gols_fora is not null)::integer as avaliados
    from public.liga_membros lm
    join public.participantes participante on participante.user_id = lm.user_id and participante.ativo is true
    join public.ligas l on l.id = lm.liga_id
    join public.temporadas t on t.id = l.temporada_id
    left join public.palpites p on p.user_id = lm.user_id
    left join public.jogos j on j.id_jogo = p.id_jogo and j.temporada = t.ano
    where lm.liga_id = p_liga_id and lm.status = 'ativo'
    group by lm.user_id, participante.nome
  )
  select row_number() over(order by t.pontos desc,t.exatos desc,t.nome),
    t.user_id,t.nome,t.pontos,t.exatos,t.palpites,t.avaliados
  from totais t
  order by t.pontos desc,t.exatos desc,t.nome;
end;
$function$;

CREATE OR REPLACE FUNCTION public.obter_ranking_provisorio(p_rodada integer)
 RETURNS TABLE(user_id uuid, nome text, pontos_oficiais integer, exatos_oficiais integer, pontos_provisorios integer, exatos_provisorios integer, total_projetado integer, exatos_projetados integer, rodada integer, jogos_encerrados integer, jogos_ao_vivo integer, jogos_suspensos integer, jogos_adiados integer, jogos_futuros integer, jogos_cancelados integer, atualizado_em timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
begin
  if (select auth.uid()) is null or not public.email_autorizado() then
    raise exception 'Participante ativo e aprovado obrigatório.' using errcode = '42501';
  end if;
  if p_rodada is null or p_rodada < 1 or p_rodada > 38 then
    raise exception 'Rodada inválida.' using errcode = '22023';
  end if;

  return query
  with participantes_validos as (
    select p.user_id, p.nome
    from public.participantes p
    join public.participantes_autorizados pa on lower(pa.email) = lower(p.email)
    where p.ativo is true
      and pa.ativo is true
      and coalesce(pa.status, 'approved') = 'approved'
  ), jogos_classificados as (
    select j.*,
      case
        when lower(coalesce(j.status, '')) ~ '(cancel|anulad)' then 'cancelled'
        when lower(coalesce(j.status, '')) ~ '(encerr|finaliz|awarded|finished)' then 'finished'
        when lower(coalesce(j.status, '')) ~ '(suspend|suspens)' then 'suspended'
        when lower(coalesce(j.status, '')) ~ '(adiad|postpon)' then 'postponed'
        when lower(coalesce(j.status, '')) ~ '(vivo|andamento|intervalo|1-tempo|2-tempo|in[_-]play|half[_-]time|paused)' then 'live'
        else 'future'
      end as estado_provisorio
    from public.jogos j
  ), totais as (
    select pv.user_id, pv.nome,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada)) filter (
        where j.estado_provisorio = 'finished' and j.gols_casa is not null and j.gols_fora is not null
      ),0)::integer as pontos_oficiais,
      count(*) filter (
        where j.estado_provisorio = 'finished' and p.gols_casa = j.gols_casa and p.gols_fora = j.gols_fora
      )::integer as exatos_oficiais,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada)) filter (
        where j.rodada = p_rodada and j.estado_provisorio in ('live','suspended') and j.gols_casa is not null and j.gols_fora is not null
      ),0)::integer as pontos_provisorios,
      count(*) filter (
        where j.rodada = p_rodada and j.estado_provisorio in ('live','suspended') and p.gols_casa = j.gols_casa and p.gols_fora = j.gols_fora
      )::integer as exatos_provisorios
    from participantes_validos pv
    left join public.palpites p on p.user_id = pv.user_id
    left join jogos_classificados j on j.id_jogo = p.id_jogo
    group by pv.user_id, pv.nome
  ), resumo as (
    select
      count(*) filter (where jc.estado_provisorio='finished')::integer as encerrados,
      count(*) filter (where jc.estado_provisorio='live')::integer as ao_vivo,
      count(*) filter (where jc.estado_provisorio='suspended')::integer as suspensos,
      count(*) filter (where jc.estado_provisorio='postponed')::integer as adiados,
      count(*) filter (where jc.estado_provisorio='future')::integer as futuros,
      count(*) filter (where jc.estado_provisorio='cancelled')::integer as cancelados,
      max(coalesce(jc.sincronizado_em,jc.atualizado_em)) as atualizado_em
    from jogos_classificados jc
    where jc.rodada = p_rodada
  )
  select t.user_id,t.nome,t.pontos_oficiais,t.exatos_oficiais,t.pontos_provisorios,t.exatos_provisorios,
    (t.pontos_oficiais+t.pontos_provisorios)::integer,
    (t.exatos_oficiais+t.exatos_provisorios)::integer,
    p_rodada,r.encerrados,r.ao_vivo,r.suspensos,r.adiados,r.futuros,r.cancelados,r.atualizado_em
  from totais t cross join resumo r
  order by (t.pontos_oficiais+t.pontos_provisorios) desc,
    (t.exatos_oficiais+t.exatos_provisorios) desc,
    t.nome asc;
end;
$function$;

CREATE OR REPLACE FUNCTION public.obter_ranking_provisorio_liga(p_liga_id uuid, p_rodada integer)
 RETURNS TABLE(posicao bigint, user_id uuid, nome text, pontos_oficiais integer, exatos_oficiais integer, pontos_provisorios integer, exatos_provisorios integer, total_projetado integer, exatos_projetados integer, rodada integer, jogos_encerrados integer, jogos_ao_vivo integer, jogos_suspensos integer, jogos_adiados integer, jogos_futuros integer, jogos_cancelados integer, atualizado_em timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not private.usuario_membro_ativo(p_liga_id) then
    raise exception 'Associação ativa à liga obrigatória.' using errcode = '42501';
  end if;
  if p_rodada is null or p_rodada < 1 or p_rodada > 38 then
    raise exception 'Rodada inválida.' using errcode = '22023';
  end if;
  return query
  with contexto as (
    select t.ano from public.ligas l join public.temporadas t on t.id=l.temporada_id
    where l.id=p_liga_id
  ), membros as (
    select lm.user_id,p.nome from public.liga_membros lm
    join public.participantes p on p.user_id=lm.user_id and p.ativo is true
    where lm.liga_id=p_liga_id and lm.status='ativo'
  ), jogos_classificados as (
    select j.*,
      case
        when lower(coalesce(j.status,'')) ~ '(cancel|anulad)' then 'cancelled'
        when lower(coalesce(j.status,'')) ~ '(encerr|finaliz|awarded|finished)' then 'finished'
        when lower(coalesce(j.status,'')) ~ '(suspend|suspens)' then 'suspended'
        when lower(coalesce(j.status,'')) ~ '(adiad|postpon)' then 'postponed'
        when lower(coalesce(j.status,'')) ~ '(vivo|andamento|intervalo|1-tempo|2-tempo|in[_-]play|half[_-]time|paused)' then 'live'
        else 'future' end as estado
    from public.jogos j, contexto c where j.temporada=c.ano
  ), totais as (
    select m.user_id,m.nome,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada))
        filter(where j.estado='finished' and j.gols_casa is not null and j.gols_fora is not null),0)::integer as oficiais,
      count(*) filter(where j.estado='finished' and p.gols_casa=j.gols_casa and p.gols_fora=j.gols_fora)::integer as exatos_oficiais,
      coalesce(sum(public.calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada))
        filter(where j.rodada=p_rodada and j.estado in ('live','suspended') and j.gols_casa is not null and j.gols_fora is not null),0)::integer as provisorios,
      count(*) filter(where j.rodada=p_rodada and j.estado in ('live','suspended') and p.gols_casa=j.gols_casa and p.gols_fora=j.gols_fora)::integer as exatos_provisorios
    from membros m left join public.palpites p on p.user_id=m.user_id
    left join jogos_classificados j on j.id_jogo=p.id_jogo
    group by m.user_id,m.nome
  ), resumo as (
    select count(*) filter(where estado='finished')::integer encerrados,
      count(*) filter(where estado='live')::integer ao_vivo,
      count(*) filter(where estado='suspended')::integer suspensos,
      count(*) filter(where estado='postponed')::integer adiados,
      count(*) filter(where estado='future')::integer futuros,
      count(*) filter(where estado='cancelled')::integer cancelados,
      max(coalesce(jc.sincronizado_em,jc.atualizado_em)) atualizado
    from jogos_classificados jc where jc.rodada=p_rodada
  ), resultado as (
    select t.*, (t.oficiais+t.provisorios)::integer total,
      (t.exatos_oficiais+t.exatos_provisorios)::integer exatos
    from totais t
  )
  select row_number() over(order by r.total desc,r.exatos desc,r.nome),
    r.user_id,r.nome,r.oficiais,r.exatos_oficiais,r.provisorios,r.exatos_provisorios,
    r.total,r.exatos,p_rodada,s.encerrados,s.ao_vivo,s.suspensos,s.adiados,
    s.futuros,s.cancelados,s.atualizado
  from resultado r cross join resumo s
  order by r.total desc,r.exatos desc,r.nome;
end;
$function$;

create or replace view public.pontuacoes_detalhadas with (security_invoker=true) as
 SELECT p.id,
    p.id_jogo,
    p.user_id,
    p.usuario,
    j.rodada,
    p.gols_casa AS palpite_casa,
    p.gols_fora AS palpite_fora,
    j.gols_casa AS resultado_casa,
    j.gols_fora AS resultado_fora,
    public.calcular_pontos_temporada(p.gols_casa, p.gols_fora, j.gols_casa, j.gols_fora,j.temporada) AS pontos,
    ((j.gols_casa IS NOT NULL) AND (j.gols_fora IS NOT NULL) AND (p.gols_casa = j.gols_casa) AND (p.gols_fora = j.gols_fora)) AS exato
   FROM (palpites p
     JOIN jogos j ON ((j.id_jogo = p.id_jogo)));

commit;
