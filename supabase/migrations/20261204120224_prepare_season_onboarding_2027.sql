-- Preparação aditiva. NÃO cria/ativa 2027, altera o limite atual ou remove dados.
-- Inicialização/recuperação são chamadas administrativas privadas, apenas no corte aprovado.
begin;

create function private.temporada_operacional()
returns public.temporadas language plpgsql stable security invoker set search_path='' as $$
declare v_result public.temporadas; v_count integer;
begin
  select count(*) into v_count from public.temporadas where status='ativa';
  if v_count<>1 then raise exception 'É necessária exatamente uma temporada operacional ativa.' using errcode='55000'; end if;
  select * into strict v_result from public.temporadas where status='ativa';
  return v_result;
end $$;
revoke all on function private.temporada_operacional() from public,anon,authenticated,service_role;

create function private.standard_temporada_operacional()
returns uuid language plpgsql stable security invoker set search_path='' as $$
declare v_id uuid;
begin
  select l.id into strict v_id from public.ligas l
    where l.temporada_id=(private.temporada_operacional()).id and l.tipo='standard' and l.status='ativa';
  return v_id;
exception when no_data_found or too_many_rows then
  raise exception 'A temporada operacional precisa de uma Liga Standard ativa.' using errcode='55000';
end $$;
revoke all on function private.standard_temporada_operacional() from public,anon,authenticated,service_role;

create function public.obter_contexto_temporada()
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare v_season public.temporadas;
begin
  if (select auth.uid()) is null or not public.email_autorizado() then
    raise exception 'Participante ativo e aprovado obrigatório.' using errcode='42501';
  end if;
  v_season:=private.temporada_operacional();
  return jsonb_build_object('temporada_id',v_season.id,'ano',v_season.ano,'codigo',v_season.codigo,
    'nome',v_season.nome,'standard_id',private.standard_temporada_operacional(),
    'limite_participantes',public.obter_limite_participantes_ativos());
end $$;
revoke all on function public.obter_contexto_temporada() from public,anon;
grant execute on function public.obter_contexto_temporada() to authenticated,service_role;

create function private.inicializar_temporada_2027(p_admin_user_id uuid,p_admin_email text,p_admin_nome text,p_recuperar boolean default false)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare v_email text:=lower(trim(coalesce(p_admin_email,''))); v_name text:=trim(coalesce(p_admin_nome,''));
  v_season public.temporadas; v_standard public.ligas; v_repeat boolean;
begin
  if current_user not in ('postgres','supabase_admin') then
    raise exception 'Inicialização restrita à operação administrativa do banco.' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bolao:inicializar-temporada-2027',0));
  lock table public.temporadas,public.ligas,public.participantes_autorizados,public.participantes,public.liga_membros in share row exclusive mode;
  if length(v_name)<2 or not exists(select 1 from auth.users u where u.id=p_admin_user_id and lower(u.email)=v_email and u.email_confirmed_at is not null) then
    raise exception 'Confirme a identidade Auth e o nome do administrador.' using errcode='22023';
  end if;
  select * into v_season from public.temporadas where ano=2027;
  v_repeat:=found;
  if v_repeat then
    select * into strict v_standard from public.ligas where temporada_id=v_season.id and tipo='standard';
    if v_season.status<>'ativa' or v_standard.status<>'ativa'
      or v_standard.criado_por is distinct from p_admin_user_id
      or exists(select 1 from public.temporadas where status='ativa' and id<>v_season.id)
      or exists(select 1 from public.participantes_autorizados where administrador and ativo
        and coalesce(status,'approved')='approved' and lower(email)<>v_email) then
      raise exception 'Contexto ou administrador divergente; não substituir automaticamente.' using errcode='55000';
    end if;
    if not p_recuperar then
      if not exists(select 1 from public.participantes_autorizados where lower(email)=v_email and administrador and ativo and status='approved')
        or not exists(select 1 from public.participantes where user_id=p_admin_user_id and ativo)
        or not exists(select 1 from public.liga_membros where liga_id=v_standard.id and user_id=p_admin_user_id and papel='administrador' and status='ativo') then
        raise exception 'Administrador incompleto; usar recuperação administrativa revisada.' using errcode='55000';
      end if;
      return jsonb_build_object('temporada_id',v_season.id,'standard_id',v_standard.id,'repetida',true,'recuperada',false);
    end if;
  else
    if p_recuperar then raise exception 'Não há temporada inicializada para recuperar.' using errcode='55000'; end if;
    if exists(select 1 from public.temporadas) or exists(select 1 from public.ligas)
      or exists(select 1 from public.jogos) or exists(select 1 from public.palpites)
      or exists(select 1 from private.jogos_encerrados_snapshot)
      or exists(select 1 from private.checkpoints_competitivos)
      or exists(select 1 from public.push_subscriptions)
      or exists(select 1 from public.push_automaticos)
      or exists(select 1 from public.push_consolidados_adm)
      or exists(select 1 from public.participantes where user_id<>p_admin_user_id)
      or exists(select 1 from public.participantes_autorizados where lower(email)<>v_email)
      or (select count(*) from auth.users)<>1 then
      raise exception 'Corte ainda não concluído: não inicializar sobre dados ou contas de 2026.' using errcode='55000';
    end if;
    insert into public.temporadas(codigo,nome,ano,status) values('brasileirao-2027','Brasileirão 2027',2027,'ativa') returning * into v_season;
    insert into public.configuracoes_bolao(chave,valor,atualizado_por)
      values('max_participantes_ativos','30'::jsonb,p_admin_user_id)
      on conflict(chave) do update set valor=excluded.valor,atualizado_em=now(),atualizado_por=excluded.atualizado_por;
  end if;
  insert into public.participantes(user_id,nome,email,ativo) values(p_admin_user_id,v_name,v_email,true)
    on conflict(user_id) do update set nome=excluded.nome,email=excluded.email,ativo=true;
  if not v_repeat then
    insert into public.ligas(temporada_id,codigo,nome,tipo,status,criado_por)
      values(v_season.id,'standard','Brasileirão 2027','standard','ativa',p_admin_user_id) returning * into v_standard;
  end if;
  insert into public.participantes_autorizados(nome,email,ativo,administrador,status,aprovado_em,aprovado_por)
    values(v_name,v_email,true,true,'approved',now(),p_admin_user_id)
    on conflict((lower(email))) do update set nome=excluded.nome,ativo=true,administrador=true,status='approved',aprovado_em=now(),aprovado_por=excluded.aprovado_por,atualizado_em=now();
  insert into public.liga_membros(liga_id,user_id,papel,status,adicionado_por)
    values(v_standard.id,p_admin_user_id,'administrador','ativo',p_admin_user_id)
    on conflict(liga_id,user_id) do update set papel='administrador',status='ativo',inativado_em=null,atualizado_em=now();
  return jsonb_build_object('temporada_id',v_season.id,'standard_id',v_standard.id,'repetida',v_repeat,'recuperada',v_repeat and p_recuperar);
end $$;
revoke all on function private.inicializar_temporada_2027(uuid,text,text,boolean) from public,anon,authenticated,service_role;

create function private.designar_standard_temporada_2027()
returns trigger language plpgsql security definer set search_path='' as $$
declare v_standard uuid;
begin
  if new.ativo is true and coalesce(new.status,'approved')='approved' and new.administrador is not true
    and exists(select 1 from public.temporadas where ano=2027 and status='ativa') then
    v_standard:=private.standard_temporada_operacional();
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por)
      values(new.id,v_standard,'pendente',new.aprovado_por)
      on conflict(participante_autorizado_id,liga_id) where liga_id is not null do nothing;
  end if;
  return new;
end $$;
revoke all on function private.designar_standard_temporada_2027() from public,anon,authenticated,service_role;
create trigger designar_standard_temporada_2027 after insert or update of ativo,status on public.participantes_autorizados
for each row execute function private.designar_standard_temporada_2027();

CREATE OR REPLACE FUNCTION private.usuario_gestor_central_ligas()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select (select auth.uid()) is not null and exists (
    select 1 from public.ligas l
    join public.temporadas t on t.id=l.temporada_id
    join public.participantes p on p.user_id=l.criado_por
    join public.participantes_autorizados pa on lower(pa.email)=lower(p.email)
    where l.tipo='standard' and t.id=(private.temporada_operacional()).id
      and l.criado_por=(select auth.uid()) and p.ativo is true and pa.ativo is true
      and coalesce(pa.status,'approved')='approved' and pa.administrador is true
  );
$function$;

CREATE OR REPLACE FUNCTION public.adicionar_ligas_participante_autorizado(p_participante_autorizado_id uuid, p_liga_ids uuid[])
 RETURNS TABLE(adicionadas integer, reativadas integer, ja_ativas integer, pendentes integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_ids uuid[];v_alvo public.participantes_autorizados%rowtype;v_user_id uuid;v_liga uuid;v_membro public.liga_membros%rowtype;v_existe boolean;v_add integer:=0;v_react integer:=0;v_active integer:=0;
begin
  if not private.usuario_gestor_central_ligas() then raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501';end if;
  if (private.temporada_operacional()).ano=2027 then
    p_liga_ids:=array(select distinct x from unnest(array_append(coalesce(p_liga_ids,array[]::uuid[]),private.standard_temporada_operacional())) x);
  end if;
  select array_agg(x.id order by x.id) into v_ids from (select distinct id from unnest(coalesce(p_liga_ids,array[]::uuid[])) item(id)) x;
  if coalesce(cardinality(v_ids),0)=0 then raise exception 'Selecione ao menos uma liga.';end if;
  if cardinality(v_ids)>50 then raise exception 'Selecione no máximo 50 ligas.';end if;
  if exists(select 1 from unnest(v_ids) x(id) where not exists(select 1 from public.ligas l join public.temporadas t on t.id=l.temporada_id where l.id=x.id and l.status='ativa' and t.status='ativa' and t.id=(private.temporada_operacional()).id)) then raise exception 'A seleção contém liga indisponível.';end if;
  select * into strict v_alvo from public.participantes_autorizados where id=p_participante_autorizado_id for update;
  if v_alvo.ativo is false or coalesce(v_alvo.status,'approved')<>'approved' or v_alvo.administrador is true then raise exception 'Participante indisponível para inclusão em ligas.';end if;
  select p.user_id into v_user_id from public.participantes p where lower(p.email)=lower(v_alvo.email) and p.ativo is true limit 1;
  update private.participante_liga_designacoes set estado='cancelada',cancelado_em=now(),atualizado_em=now() where participante_autorizado_id=v_alvo.id and liga_id is null and estado='pendente';
  if v_user_id is null then
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por)
    select v_alvo.id,x.id,'pendente',(select auth.uid()) from unnest(v_ids) x(id)
    on conflict(participante_autorizado_id,liga_id) where liga_id is not null do update set estado='pendente',aprovado_por=excluded.aprovado_por,atualizado_em=now(),aplicado_em=null,cancelado_em=null;
    return query select 0,0,0,cardinality(v_ids);return;
  end if;
  foreach v_liga in array v_ids loop
    select * into v_membro from public.liga_membros where liga_id=v_liga and user_id=v_user_id for update;v_existe:=found;
    if v_existe and v_membro.status='ativo' then v_active:=v_active+1;
    else
      insert into public.liga_membros(liga_id,user_id,papel,status,entrou_em,inativado_em,adicionado_por,atualizado_em) values(v_liga,v_user_id,'membro','ativo',now(),null,(select auth.uid()),now())
      on conflict(liga_id,user_id) do update set papel='membro',status='ativo',inativado_em=null,atualizado_em=now();
      insert into private.liga_membros_auditoria(liga_id,user_id,autor_user_id,acao,papel_anterior,papel_novo,status_anterior,status_novo) values(v_liga,v_user_id,(select auth.uid()),case when v_existe then 'reativado' else 'adicionado' end,v_membro.papel,'membro',v_membro.status,'ativo');
      if v_existe then v_react:=v_react+1;else v_add:=v_add+1;end if;
    end if;
    update private.participante_liga_designacoes set estado='aplicada',aplicado_em=now(),atualizado_em=now() where participante_autorizado_id=v_alvo.id and liga_id=v_liga and estado='pendente';
  end loop;
  return query select v_add,v_react,v_active,0;
end $function$;

CREATE OR REPLACE FUNCTION public.aprovar_participante_com_ligas(p_participante_autorizado_id uuid, p_liga_ids uuid[], p_sem_liga boolean DEFAULT false)
 RETURNS TABLE(designacoes_pendentes integer, sem_liga boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_ids uuid[]; v_alvo public.participantes_autorizados%rowtype; v_gestor uuid:=(select auth.uid());
begin
  if not private.usuario_gestor_central_ligas() then raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501'; end if;
  if (private.temporada_operacional()).ano=2027 then
    if p_sem_liga then raise exception 'Em 2027, a associação à Standard é obrigatória.' using errcode='22023'; end if;
    p_liga_ids:=array(select distinct x from unnest(array_append(coalesce(p_liga_ids,array[]::uuid[]),private.standard_temporada_operacional())) x);
  end if;
  select array_agg(distinct selected.liga_id) into v_ids from unnest(coalesce(p_liga_ids,array[]::uuid[])) selected(liga_id);
  if p_sem_liga and coalesce(cardinality(v_ids),0)>0 then raise exception 'Aprovação sem liga não aceita ligas selecionadas.'; end if;
  if not p_sem_liga and coalesce(cardinality(v_ids),0)=0 then raise exception 'Selecione ao menos uma liga ou confirme a aprovação sem liga.'; end if;
  if coalesce(cardinality(v_ids),0)>50 then raise exception 'Selecione no máximo 50 ligas.'; end if;
  select * into strict v_alvo from public.participantes_autorizados where id=p_participante_autorizado_id for update;
  if v_alvo.administrador is true then raise exception 'O gestor central não usa designações pendentes.' using errcode='42501'; end if;
  if exists(select 1 from unnest(coalesce(v_ids,array[]::uuid[])) selected(liga_id)
    where not exists(select 1 from public.ligas l join public.temporadas t on t.id=l.temporada_id
      where l.id=selected.liga_id and l.status='ativa' and t.status='ativa' and t.id=(private.temporada_operacional()).id))
  then raise exception 'A seleção contém liga indisponível.'; end if;

  update public.participantes_autorizados set status='approved',ativo=true,aprovado_em=now(),aprovado_por=v_gestor,atualizado_em=now()
  where id=p_participante_autorizado_id;
  update private.participante_liga_designacoes set estado='cancelada',cancelado_em=now(),atualizado_em=now()
  where participante_autorizado_id=p_participante_autorizado_id and estado='pendente';

  if p_sem_liga then
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por,criado_em,atualizado_em,aplicado_em,cancelado_em)
    values(p_participante_autorizado_id,null,'pendente',v_gestor,now(),now(),null,null)
    on conflict(participante_autorizado_id) where liga_id is null do update
      set estado='pendente',aprovado_por=excluded.aprovado_por,atualizado_em=now(),aplicado_em=null,cancelado_em=null;
  else
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por)
    select p_participante_autorizado_id,selected.liga_id,'pendente',v_gestor from unnest(v_ids) selected(liga_id)
    on conflict(participante_autorizado_id,liga_id) where liga_id is not null do update
      set estado='pendente',aprovado_por=excluded.aprovado_por,atualizado_em=now(),aplicado_em=null,cancelado_em=null;
  end if;
  return query select coalesce(cardinality(v_ids),0),p_sem_liga;
end $function$;

CREATE OR REPLACE FUNCTION public.criar_liga(p_nome text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_id uuid:=gen_random_uuid(); v_gestor uuid:=(select auth.uid()); v_temporada uuid;
begin
  if not private.usuario_gestor_central_ligas() then raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501'; end if;
  if length(trim(coalesce(p_nome,''))) not between 2 and 100 then raise exception 'O nome da liga deve ter entre 2 e 100 caracteres.'; end if;
  select id into strict v_temporada from public.temporadas where id=(private.temporada_operacional()).id and status='ativa' for share;
  insert into public.ligas(id,temporada_id,codigo,nome,tipo,status,criado_por)
  values(v_id,v_temporada,'privada-'||replace(v_id::text,'-',''),trim(p_nome),'privada','ativa',v_gestor);
  insert into public.liga_membros(liga_id,user_id,papel,status,adicionado_por)
  values(v_id,v_gestor,'administrador','ativo',v_gestor);
  insert into private.ligas_auditoria(liga_id,autor_user_id,acao,nome_novo,status_novo)
  values(v_id,v_gestor,'criada',trim(p_nome),'ativa');
  return v_id;
end $function$;

CREATE OR REPLACE FUNCTION public.listar_ligas_administracao()
 RETURNS TABLE(liga_id uuid, liga_nome text, liga_tipo text, liga_status text, membros_ativos bigint, criado_em timestamp with time zone)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if not private.usuario_gestor_central_ligas() then raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501'; end if;
  return query select l.id,l.nome,l.tipo,l.status,count(lm.user_id) filter(where lm.status='ativo'),l.criado_em
  from public.ligas l left join public.liga_membros lm on lm.liga_id=l.id
  join public.temporadas t on t.id=l.temporada_id
  where t.id=(private.temporada_operacional()).id group by l.id order by (l.tipo='standard') desc,l.nome;
end $function$;

CREATE OR REPLACE FUNCTION public.preparar_exclusao_liga(p_liga_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_liga public.ligas%rowtype;
begin
  if (select auth.uid()) is null or not private.usuario_gestor_central_ligas() then
    raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501';
  end if;
  select l.* into v_liga from public.ligas l join public.temporadas t on t.id=l.temporada_id
    where l.id=p_liga_id and t.id=(private.temporada_operacional()).id;
  if not found then raise exception 'Liga não encontrada. Atualize a lista.'; end if;
  if v_liga.tipo<>'privada' or v_liga.status<>'arquivada' then
    raise exception 'Somente ligas privadas arquivadas podem ser excluídas.' using errcode='42501';
  end if;
  return private.resumo_exclusao_liga(p_liga_id);
end $function$;

CREATE OR REPLACE FUNCTION public.salvar_participante_autorizado_com_ligas(p_nome text, p_email text, p_liga_ids uuid[], p_sem_liga boolean DEFAULT false)
 RETURNS TABLE(participante_autorizado_id uuid, designacoes_pendentes integer, associacoes_aplicadas integer, sem_liga boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_email text:=lower(trim(coalesce(p_email,'')));v_alvo public.participantes_autorizados%rowtype;v_result record;v_perfil boolean;
begin
  if not private.usuario_gestor_central_ligas() then raise exception 'Acesso restrito ao gestor central de ligas.' using errcode='42501';end if;
  if (private.temporada_operacional()).ano=2027 then
    if p_sem_liga then raise exception 'Em 2027, a associação à Standard é obrigatória.' using errcode='22023'; end if;
    p_liga_ids:=array(select distinct x from unnest(array_append(coalesce(p_liga_ids,array[]::uuid[]),private.standard_temporada_operacional())) x);
  end if;
  if length(trim(coalesce(p_nome,'')))<2 then raise exception 'Informe um nome com pelo menos 2 caracteres.';end if;
  if v_email='' or v_email!~'^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then raise exception 'Informe um e-mail válido.';end if;
  if exists(select 1 from public.participantes_autorizados pa where lower(pa.email)=v_email and pa.administrador is true) then raise exception 'O gestor central não pode ser alterado por este fluxo.' using errcode='42501';end if;
  if p_sem_liga and coalesce(cardinality(p_liga_ids),0)>0 then raise exception 'Aprovação sem liga não aceita ligas selecionadas.';end if;
  if not p_sem_liga and coalesce(cardinality(p_liga_ids),0)=0 then raise exception 'Selecione ao menos uma liga ou confirme a aprovação sem liga.';end if;
  insert into public.participantes_autorizados(nome,email,ativo,administrador,status,solicitado_em,aprovado_em,aprovado_por,criado_em,atualizado_em)
  values(trim(p_nome),v_email,true,false,'approved',now(),now(),(select auth.uid()),now(),now())
  on conflict((lower(email))) do update set nome=excluded.nome,ativo=true,administrador=false,status='approved',aprovado_em=now(),aprovado_por=excluded.aprovado_por,atualizado_em=now()
  returning * into v_alvo;
  if p_sem_liga then
    update private.participante_liga_designacoes set estado='cancelada',cancelado_em=now(),atualizado_em=now() where participante_autorizado_id=v_alvo.id and estado='pendente';
    select exists(select 1 from public.participantes p where lower(p.email)=v_email and p.ativo is true) into v_perfil;
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por,aplicado_em)
    values(v_alvo.id,null,case when v_perfil then 'aplicada' else 'pendente' end,(select auth.uid()),case when v_perfil then now() else null end)
    on conflict(participante_autorizado_id) where liga_id is null do update set estado=excluded.estado,aprovado_por=excluded.aprovado_por,atualizado_em=now(),aplicado_em=excluded.aplicado_em,cancelado_em=null;
    return query select v_alvo.id,case when v_perfil then 0 else 1 end,0,true;return;
  end if;
  select * into v_result from public.adicionar_ligas_participante_autorizado(v_alvo.id,p_liga_ids);
  return query select v_alvo.id,v_result.pendentes,v_result.adicionadas+v_result.reativadas,false;
end $function$;

create or replace function public.obter_limite_participantes_ativos() returns integer
language sql stable security definer set search_path='' as $$
 select case when exists(select 1 from public.temporadas where ano=2027 and status='ativa') then least(30,v.limite) else v.limite end
 from (select greatest(1, least(100, coalesce((
    select (valor #>> '{}')::integer
    from public.configuracoes_bolao
    where chave = 'max_participantes_ativos'
  ), 10)))) as legacy(limite) cross join lateral (select legacy.limite) v;
$$;

CREATE OR REPLACE FUNCTION public.definir_limite_participantes_ativos(p_limite integer)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_admin boolean;
  v_ativos integer;
begin
  if exists(select 1 from public.temporadas where ano=2027 and status='ativa') and p_limite>30 then
    raise exception 'O limite máximo de 2027 é de 30 participantes ativos.' using errcode='22023';
  end if;
  select exists(
    select 1
    from public.participantes_autorizados
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email',''))
      and administrador is true
      and ativo is true
      and coalesce(status,'approved') = 'approved'
  ) into v_admin;

  if not v_admin then
    raise exception 'Apenas administradores podem alterar o limite de participantes.';
  end if;

  if p_limite is null or p_limite < 1 or p_limite > 100 then
    raise exception 'Informe um limite entre 1 e 100 participantes.';
  end if;

  select count(*) into v_ativos
  from public.participantes_autorizados
  where ativo is true
    and coalesce(status,'approved') = 'approved';

  if p_limite < v_ativos then
    raise exception 'O limite não pode ser menor que os % participantes ativos atuais.', v_ativos;
  end if;

  insert into public.configuracoes_bolao (chave, valor, atualizado_em, atualizado_por)
  values ('max_participantes_ativos', to_jsonb(p_limite), now(), auth.uid())
  on conflict (chave) do update
    set valor = excluded.valor,
        atualizado_em = excluded.atualizado_em,
        atualizado_por = excluded.atualizado_por;

  return p_limite;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validar_limite_participantes_ativos()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_limite integer;
  v_ativos integer;
  v_era_ativo boolean := false;
  v_sera_ativo boolean := false;
begin
  if new.administrador is true and exists(select 1 from public.temporadas where ano=2027 and status='ativa') and not exists(
    select 1 from public.ligas l join auth.users u on u.id=l.criado_por
    where l.id=private.standard_temporada_operacional() and lower(u.email)=lower(new.email)) then
    raise exception 'Somente o administrador original da Standard pode administrar 2027.' using errcode='42501';
  end if;
  v_sera_ativo := new.ativo is true and coalesce(new.status,'approved') = 'approved';
  if tg_op = 'UPDATE' then
    v_era_ativo := old.ativo is true and coalesce(old.status,'approved') = 'approved';
  end if;

  if v_sera_ativo and not v_era_ativo then
    -- Serializa aprovações/reativações concorrentes para não ultrapassar o limite.
    perform pg_advisory_xact_lock(hashtext('bolao:max_participantes_ativos'));
    v_limite := public.obter_limite_participantes_ativos();

    select count(*) into v_ativos
    from public.participantes_autorizados
    where ativo is true
      and coalesce(status,'approved') = 'approved'
      and (tg_op <> 'UPDATE' or id <> new.id);

    if v_ativos >= v_limite then
      raise exception 'O bolão atingiu o limite configurado de % participantes ativos.', v_limite;
    end if;
  end if;

  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.validar_palpite()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                                                                                                                            declare nome_participante text;
                                                                                                                                            begin
  if exists(select 1 from public.temporadas where ano=2027 and status='ativa') and not exists(select 1 from public.jogos j where j.id_jogo=new.id_jogo and j.temporada=(private.temporada_operacional()).ano) then
    raise exception 'Partida fora da temporada operacional.' using errcode='22023';
  end if;

                                                                                                                                              if auth.uid() is not null and new.user_id <> auth.uid() then
                                                                                                                                                  raise exception 'Não é permitido salvar palpite para outro usuário.';
                                                                                                                                                    end if;

                                                                                                                                                      if not public.palpite_no_prazo(new.id_jogo) then
                                                                                                                                                          raise exception 'O prazo para este palpite terminou.';
                                                                                                                                                            end if;

                                                                                                                                                              select nome into nome_participante
                                                                                                                                                                from public.participantes where user_id=new.user_id;

                                                                                                                                                                  if nome_participante is null then
                                                                                                                                                                      raise exception 'Participante não autorizado.';
                                                                                                                                                                        end if;

                                                                                                                                                                          new.usuario := nome_participante;
                                                                                                                                                                            new.atualizado_em := now();
                                                                                                                                                                              return new;
                                                                                                                                                                              end;
                                                                                                                                                                              $function$;

CREATE OR REPLACE FUNCTION public.processar_minhas_designacoes_liga()
 RETURNS TABLE(aplicadas integer, reativadas integer, ja_ativas integer, pendentes integer, sem_liga boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_email text:=lower(coalesce((select auth.jwt()->>'email'),'')); v_autorizacao public.participantes_autorizados%rowtype;
  v_item record; v_membro public.liga_membros%rowtype; v_existed boolean; v_add integer:=0; v_react integer:=0; v_active integer:=0; v_pending integer:=0; v_sem boolean:=false;
begin
  if (select auth.uid()) is null or v_email='' then raise exception 'Sessão inválida.' using errcode='42501'; end if;
  select * into strict v_autorizacao from public.participantes_autorizados
  where lower(email)=v_email and ativo is true and coalesce(status,'approved')='approved' for update;
  if not exists(select 1 from public.participantes p where p.user_id=(select auth.uid()) and lower(p.email)=v_email and p.ativo is true)
  then raise exception 'Perfil competitivo ainda não consolidado.'; end if;

  if (private.temporada_operacional()).ano=2027 and not exists(
    select 1 from public.liga_membros where liga_id=private.standard_temporada_operacional()
      and user_id=(select auth.uid()) and status='ativo') and v_autorizacao.administrador is not true then
    insert into private.participante_liga_designacoes(participante_autorizado_id,liga_id,estado,aprovado_por)
      values(v_autorizacao.id,private.standard_temporada_operacional(),'pendente',v_autorizacao.aprovado_por)
      on conflict(participante_autorizado_id,liga_id) where liga_id is not null
      do update set estado='pendente',aplicado_em=null,cancelado_em=null,atualizado_em=now();
  end if;
  for v_item in select d.* from private.participante_liga_designacoes d
    where d.participante_autorizado_id=v_autorizacao.id and d.estado='pendente' order by d.id for update
  loop
    if v_item.liga_id is null then
      update private.participante_liga_designacoes set estado='aplicada',aplicado_em=now(),atualizado_em=now() where id=v_item.id;
      v_sem:=true; continue;
    end if;
    if not exists(select 1 from public.ligas l join public.temporadas t on t.id=l.temporada_id where l.id=v_item.liga_id and l.status='ativa' and t.status='ativa') then
      v_pending:=v_pending+1; continue;
    end if;
    select * into v_membro from public.liga_membros where liga_id=v_item.liga_id and user_id=(select auth.uid()) for update;
    v_existed:=found;
    if v_existed and v_membro.status='ativo' then
      v_active:=v_active+1;
    else
      insert into public.liga_membros(liga_id,user_id,papel,status,entrou_em,inativado_em,adicionado_por,atualizado_em)
      values(v_item.liga_id,(select auth.uid()),'membro','ativo',now(),null,v_item.aprovado_por,now())
      on conflict(liga_id,user_id) do update set papel='membro',status='ativo',inativado_em=null,atualizado_em=now();
      insert into private.liga_membros_auditoria(liga_id,user_id,autor_user_id,acao,papel_anterior,papel_novo,status_anterior,status_novo)
      values(v_item.liga_id,(select auth.uid()),v_item.aprovado_por,case when v_existed then 'reativado' else 'adicionado' end,v_membro.papel,'membro',v_membro.status,'ativo');
      if v_existed then v_react:=v_react+1; else v_add:=v_add+1; end if;
    end if;
    update private.participante_liga_designacoes set estado='aplicada',aplicado_em=now(),atualizado_em=now() where id=v_item.id;
  end loop;
  return query select v_add,v_react,v_active,v_pending,v_sem;
end $function$;

create trigger validar_administrador_temporada_2027 before update of administrador,email on public.participantes_autorizados
for each row execute function public.validar_limite_participantes_ativos();

alter function private.temporada_operacional() owner to postgres;
alter function private.standard_temporada_operacional() owner to postgres;
alter function public.obter_contexto_temporada() owner to postgres;
alter function private.inicializar_temporada_2027(uuid,text,text,boolean) owner to postgres;
alter function private.designar_standard_temporada_2027() owner to postgres;

commit;
