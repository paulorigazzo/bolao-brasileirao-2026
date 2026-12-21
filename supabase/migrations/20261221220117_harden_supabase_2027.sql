-- Segurança e desempenho para 2027. Sem DML de migração ou alteração de pontuação.
-- Produção exige autorização operacional, backup pontual e reconciliação do histórico.
begin;
set local lock_timeout='5s';
set local statement_timeout='60s';
set local search_path=public,extensions;

do $preflight$ begin
  if md5(replace(pg_get_functiondef('public.atualizar_meu_perfil(text,text)'::regprocedure),chr(13)||chr(10),chr(10))) <> '2bfddd8dde7e51fc8db7435915bf1b21' then
    raise exception 'Definição divergente: atualizar_meu_perfil; revisar antes de aplicar.';
  end if;
  if md5(replace(pg_get_functiondef('public.atualizar_meu_perfil_v2(text,text)'::regprocedure),chr(13)||chr(10),chr(10))) <> 'dc6068059e82db9df660ee13cf168a9a' then
    raise exception 'Definição divergente: atualizar_meu_perfil_v2; revisar antes de aplicar.';
  end if;
  if md5(replace(pg_get_functiondef('public.solicitar_participacao(text,text)'::regprocedure),chr(13)||chr(10),chr(10))) <> '430079f56ec0e98b48da13eb8b131cd9' then
    raise exception 'Definição divergente: solicitar_participacao; revisar antes de aplicar.';
  end if;
  if md5(replace(pg_get_functiondef('public.solicitar_participacao_v2(text,text,text)'::regprocedure),chr(13)||chr(10),chr(10))) <> 'ad0039155236a2724cb64f58178a99e5' then
    raise exception 'Definição divergente: solicitar_participacao_v2; revisar antes de aplicar.';
  end if;
  if md5(replace(pg_get_functiondef('public.alterar_status_participante_autorizado(uuid,boolean)'::regprocedure),chr(13)||chr(10),chr(10))) <> '8909c561dce5aaca96d383d26ed2e75a' then
    raise exception 'Definição divergente: alterar_status_participante_autorizado; revisar antes de aplicar.';
  end if;
  if md5(replace(pg_get_functiondef('public.usuario_atual_e_admin()'::regprocedure),chr(13)||chr(10),chr(10))) <> '49b2bcd498eff8bcaf24964329345681' then
    raise exception 'Definição divergente: usuario_atual_e_admin; revisar antes de aplicar.';
  end if;
end $preflight$;

CREATE OR REPLACE FUNCTION public.atualizar_meu_perfil(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS participantes
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular,''), '\\D', '', 'g'), '');
  v_result public.participantes;
begin
  if auth.uid() is null then
    raise exception 'Sessão inválida.';
  end if;

  if length(trim(coalesce(p_nome,''))) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Informe o celular com DDD.';
  end if;

  if not public.email_autorizado() then
    raise exception 'Seu cadastro ainda não está aprovado ou está inativo.' using errcode='42501';
  end if;

  update public.participantes
  set nome = trim(p_nome),
      celular = v_phone
  where user_id = auth.uid()
  returning * into v_result;

  if v_result.user_id is null then
    insert into public.participantes (user_id, nome, email, celular)
    values (auth.uid(), trim(p_nome), v_email, v_phone)
    returning * into v_result;
  end if;

  update public.participantes_autorizados
  set nome = trim(p_nome),
      celular = v_phone,
      atualizado_em = now()
  where lower(email) = v_email;

  -- O nome é apenas uma informação de exibição. A identidade real continua sendo user_id.
  update public.palpites
  set usuario = trim(p_nome)
  where user_id = auth.uid();

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.atualizar_meu_perfil_v2(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_uid uuid := auth.uid();
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_name text := trim(coalesce(p_nome, ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g'), '');
  v_result public.participantes;
begin
  if v_uid is null or v_email = '' then
    raise exception 'Sessão inválida. Entre novamente com sua conta Google.';
  end if;

  if length(v_name) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Informe o celular com DDD.';
  end if;

  if not public.email_autorizado() then
    raise exception 'Seu cadastro ainda não está aprovado ou está inativo.' using errcode='42501';
  end if;

  insert into public.participantes (user_id, nome, email, celular)
  values (v_uid, v_name, v_email, v_phone)
  on conflict (user_id) do update
    set nome = excluded.nome,
        email = excluded.email,
        celular = excluded.celular
  returning * into v_result;

  update public.participantes_autorizados
     set nome = v_name,
         celular = v_phone,
         atualizado_em = now()
   where lower(email) = v_email;

  -- O nome histórico em palpites não é regravado. A aplicação resolve o nome
  -- atual pelo user_id, evitando acionar a proteção de prazo dos palpites.

  return to_jsonb(v_result);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.solicitar_participacao(p_nome text, p_celular text DEFAULT NULL::text)
 RETURNS participantes_autorizados
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_result public.participantes_autorizados;
begin
  if auth.uid() is null or v_email = '' then
    raise exception 'É necessário entrar com uma conta Google.';
  end if;

  if length(trim(coalesce(p_nome,''))) < 2 then
    raise exception 'Informe um nome válido.';
  end if;

  insert into public.participantes_autorizados
    (nome, email, celular, ativo, administrador, status, solicitado_em, criado_em, atualizado_em)
  values
    (trim(p_nome), v_email, nullif(regexp_replace(coalesce(p_celular,''), '\\D', '', 'g'), ''), false, false, 'pending', now(), now(), now())
  on conflict (email) do update
    set nome = excluded.nome,
        celular = coalesce(excluded.celular, public.participantes_autorizados.celular),
        solicitado_em = case
          when public.participantes_autorizados.status in ('rejected','inactive') then now()
          else coalesce(public.participantes_autorizados.solicitado_em, now())
        end,
        status = case
          when public.participantes_autorizados.status = 'approved' then 'approved'
          else 'pending'
        end,
        ativo = case
          when public.participantes_autorizados.status = 'approved' then public.participantes_autorizados.ativo
          else false
        end,
        atualizado_em = now()
  returning * into v_result;

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.solicitar_participacao_v2(p_nome text, p_celular text DEFAULT NULL::text, p_time_favorito text DEFAULT NULL::text)
 RETURNS participantes_autorizados
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_email text := lower(coalesce(auth.jwt() ->> 'email', ''));
  v_phone text := nullif(regexp_replace(coalesce(p_celular, ''), '[^0-9]', '', 'g'), '');
  v_team text := nullif(trim(coalesce(p_time_favorito, '')), '');
  v_result public.participantes_autorizados;
begin
  if auth.uid() is null or v_email = '' then
    raise exception 'É necessário entrar com uma conta Google.';
  end if;

  if length(trim(coalesce(p_nome, ''))) < 2 then
    raise exception 'Informe um nome com pelo menos 2 caracteres.';
  end if;

  if v_phone is not null and length(v_phone) not between 12 and 13 then
    raise exception 'Confira o DDD e o número do celular.';
  end if;

  if v_team is not null and length(v_team) > 80 then
    raise exception 'Time favorito inválido.';
  end if;

  insert into public.participantes_autorizados
    (nome, email, celular, time_favorito, ativo, administrador, status, solicitado_em, criado_em, atualizado_em)
  values
    (trim(p_nome), v_email, v_phone, v_team, false, false, 'pending', now(), now(), now())
  on conflict (email) do update
    set nome = excluded.nome,
        celular = excluded.celular,
        time_favorito = excluded.time_favorito,
        solicitado_em = case
          when public.participantes_autorizados.status in ('rejected', 'inactive') then now()
          else coalesce(public.participantes_autorizados.solicitado_em, now())
        end,
        status = case
          when public.participantes_autorizados.status = 'approved' then 'approved'
          else 'pending'
        end,
        ativo = case
          when public.participantes_autorizados.status = 'approved' then public.participantes_autorizados.ativo
          else false
        end,
        atualizado_em = now()
  returning * into v_result;

  return v_result;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.alterar_status_participante_autorizado(p_id uuid, p_ativo boolean)
RETURNS public.participantes_autorizados LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $function$
declare resultado public.participantes_autorizados; email_alvo text;
begin
  if not public.usuario_atual_e_admin() then
    raise exception 'Apenas administradores podem alterar participantes.' using errcode='42501';
  end if;
  select email into email_alvo from public.participantes_autorizados where id=p_id;
  if email_alvo is null then raise exception 'Participante não encontrado.'; end if;
  if lower(email_alvo)=lower(coalesce(auth.jwt()->>'email','')) and p_ativo=false then
    raise exception 'Você não pode desativar o próprio acesso administrativo.';
  end if;
  update public.participantes_autorizados
    set ativo=p_ativo, status=case when p_ativo then 'approved' else 'inactive' end, atualizado_em=now()
    where id=p_id returning * into resultado;
  return resultado;
end;
$function$;

CREATE OR REPLACE FUNCTION public.usuario_atual_e_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $function$
  select auth.uid() is not null and exists (
    select 1 from public.participantes_autorizados pa
    where lower(pa.email)=lower(coalesce(auth.jwt()->>'email',''))
      and pa.ativo is true and pa.administrador is true
      and coalesce(pa.status,'approved')='approved'
  );
$function$
;

-- Resolve somente funções/operadores de catálogo; nenhuma regra de cálculo muda.
alter function public.calcular_pontos(integer,integer,integer,integer) set search_path = '';
alter function public.atualizar_data_participante_autorizado() set search_path = '';

-- Uma só política de calendário, com a autorização canônica existente.
drop policy "jogos leitura autenticados" on public.jogos;
alter policy "participantes podem ler jogos" on public.jogos
  using ((select public.email_autorizado()));

alter policy "usuario cria seu palpite no prazo" on public.palpites
  with check ((select public.email_autorizado()) and user_id=(select auth.uid()) and public.palpite_no_prazo(id_jogo));
alter policy "usuario altera seu palpite no prazo" on public.palpites
  using ((select public.email_autorizado()) and user_id=(select auth.uid()))
  with check ((select public.email_autorizado()) and user_id=(select auth.uid()) and public.palpite_no_prazo(id_jogo));
alter policy "participante atualiza o proprio time favorito" on public.participantes
  using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));

-- Índices aditivos dos módulos ativos; preservar índices de recuperação e legado.
create index liga_membros_adicionado_por_idx on public.liga_membros(adicionado_por);
create index ligas_criado_por_idx on public.ligas(criado_por);
create index push_automaticos_subscription_id_idx on public.push_automaticos(subscription_id);
create index push_consolidados_adm_subscription_id_idx on public.push_consolidados_adm(subscription_id);

-- Remover exposição anônima sem retirar RPCs necessárias ao usuário autenticado.
revoke all on function public.registrar_participante_autorizado() from public,anon;
revoke all on function public.registrar_participante_autorizado() from authenticated;
revoke all on function public.usuario_atual_e_admin() from public,anon;
grant execute on function public.usuario_atual_e_admin() to authenticated;
revoke all on function public.palpite_no_prazo(bigint) from public,anon;
grant execute on function public.palpite_no_prazo(bigint) to authenticated;
revoke all on function public.limitar_participantes_ativos() from public,anon;
revoke all on function public.limitar_participantes_ativos() from authenticated;
revoke all on function public.salvar_participante_autorizado(text,text,boolean) from public,anon;
grant execute on function public.salvar_participante_autorizado(text,text,boolean) to authenticated;
revoke all on function public.alterar_status_participante_autorizado(uuid,boolean) from public,anon;
grant execute on function public.alterar_status_participante_autorizado(uuid,boolean) to authenticated;
revoke all on function public.registrar_meu_perfil(text) from public,anon;
grant execute on function public.registrar_meu_perfil(text) to authenticated;
revoke all on function public.atualizar_meu_perfil(text,text) from public,anon;
grant execute on function public.atualizar_meu_perfil(text,text) to authenticated;
revoke all on function public.decidir_solicitacao_participacao(uuid,text) from public,anon;
grant execute on function public.decidir_solicitacao_participacao(uuid,text) to authenticated;
revoke all on function public.solicitar_participacao(text,text) from public,anon;
grant execute on function public.solicitar_participacao(text,text) to authenticated;
revoke all on function public.atualizar_meu_perfil_v2(text,text) from public,anon;
grant execute on function public.atualizar_meu_perfil_v2(text,text) to authenticated;
revoke all on function public.deletar_participante_bolao(uuid) from public,anon;
grant execute on function public.deletar_participante_bolao(uuid) to authenticated;
revoke all on function public.obter_limite_participantes_ativos() from public,anon;
grant execute on function public.obter_limite_participantes_ativos() to authenticated;
revoke all on function public.solicitar_participacao_v2(text,text,text) from public,anon;
grant execute on function public.solicitar_participacao_v2(text,text,text) to authenticated;
revoke all on function public.registrar_meu_perfil_consolidado() from public,anon;
grant execute on function public.registrar_meu_perfil_consolidado() to authenticated;
revoke all on function public.definir_limite_participantes_ativos(integer) from public,anon;
grant execute on function public.definir_limite_participantes_ativos(integer) to authenticated;
revoke all on function public.validar_limite_participantes_ativos() from public,anon;
revoke all on function public.validar_limite_participantes_ativos() from authenticated;
revoke all on function public.validar_palpite() from public,anon;
revoke all on function public.validar_palpite() from authenticated;

commit;
