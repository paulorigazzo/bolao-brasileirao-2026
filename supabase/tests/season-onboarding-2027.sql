-- Fixtures exclusivamente fictícias em banco vazio e descartável.
begin;
insert into auth.users(id,email,email_confirmed_at) values('20270000-0000-0000-0000-000000000001','admin@example.test',now());
do $$
declare v_first jsonb; v_again jsonb; v_uid uuid:='20270000-0000-0000-0000-000000000001'; v_bad boolean:=false;
begin
  update auth.users set email_confirmed_at=null where id=v_uid;
  begin perform private.inicializar_temporada_2027(v_uid,'admin@example.test','Administrador teste'); exception when sqlstate '22023' then v_bad:=true; end;
  if not v_bad then raise exception 'Identidade não confirmada aceita'; end if;
  update auth.users set email_confirmed_at=now() where id=v_uid;
  v_first:=private.inicializar_temporada_2027(v_uid,'admin@example.test','Administrador teste');
  v_again:=private.inicializar_temporada_2027(v_uid,'admin@example.test','Administrador teste');
  if v_first->>'temporada_id'<>v_again->>'temporada_id' or v_first->>'standard_id'<>v_again->>'standard_id'
    or (v_again->>'repetida')::boolean is not true or (select count(*) from public.ligas)<>1 then raise exception 'Inicialização não idempotente'; end if;
  if public.obter_limite_participantes_ativos()<>30 or (select count(*) from public.participantes_autorizados where ativo and administrador)<>1 then raise exception 'Limite ou administrador incorretos'; end if;
  update public.participantes_autorizados set ativo=false,status='inactive' where lower(email)='admin@example.test';
  update public.participantes set ativo=false where user_id=v_uid;
  update public.liga_membros set status='inativo',inativado_em=now() where user_id=v_uid;
  perform private.inicializar_temporada_2027(v_uid,'admin@example.test','Administrador teste',true);
  if not exists(select 1 from public.liga_membros where user_id=v_uid and papel='administrador' and status='ativo') then raise exception 'Administrador não recuperado'; end if;
  perform set_config('request.jwt.claim.sub',v_uid::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_uid,'email','admin@example.test','role','authenticated')::text,true);
  if not private.usuario_gestor_central_ligas() or (public.obter_contexto_temporada()->>'ano')::integer<>2027 then raise exception 'Administrador sem gestão'; end if;
  begin perform public.definir_limite_participantes_ativos(31); exception when sqlstate '22023' then v_bad:=true; end;
  if not v_bad then raise exception 'Limite de 2027 pôde ser ampliado'; end if;
end $$;
commit;

begin;
insert into auth.users(id,email,email_confirmed_at) values('20270000-0000-0000-0000-000000000002','member2@example.test',now());
do $$
declare v_auth uuid; v_standard uuid; v_bad boolean:=false; v_replay jsonb;
begin
  if has_function_privilege('authenticated','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute')
    or has_function_privilege('anon','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute')
    or has_function_privilege('service_role','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute') then
    raise exception 'Inicializador acessível por papel público';
  end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000002',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000002","email":"member2@example.test","role":"authenticated"}',true);
  select id into v_auth from public.solicitar_participacao_v2('Membro teste',null,null);
  begin perform public.obter_contexto_temporada(); exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'Cadastro pendente recebeu contexto'; end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  v_bad:=false;
  begin perform * from public.aprovar_participante_com_ligas(v_auth,array[]::uuid[],true); exception when sqlstate '22023' then v_bad:=true; end;
  if not v_bad then raise exception 'Aprovação sem liga permitida'; end if;
  perform * from public.aprovar_participante_com_ligas(v_auth,array[]::uuid[],false);
  v_standard:=private.standard_temporada_operacional();
  if not exists(select 1 from private.participante_liga_designacoes where participante_autorizado_id=v_auth and liga_id=v_standard and estado='pendente') then raise exception 'Standard não designada'; end if;
  -- O cancelamento da reserva não pode deixar um aprovado sem a Standard ao entrar.
  perform public.cancelar_designacoes_pendentes_participante(v_auth);
  v_bad:=false;
  begin update public.participantes_autorizados set administrador=true where id=v_auth; exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'Segundo administrador permitido'; end if;
  v_bad:=false;
  begin perform private.inicializar_temporada_2027('20270000-0000-0000-0000-000000000002','member2@example.test','Outro teste',true); exception when sqlstate '55000' then v_bad:=true; end;
  if not v_bad then raise exception 'Recuperação trocou a identidade administrativa'; end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000002',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000002","email":"member2@example.test","role":"authenticated"}',true);
  perform public.registrar_meu_perfil_consolidado();
  perform * from public.processar_minhas_designacoes_liga();
  perform * from public.processar_minhas_designacoes_liga();
  if (select count(*) from public.liga_membros where user_id='20270000-0000-0000-0000-000000000002' and liga_id=v_standard and status='ativo')<>1 then raise exception 'Associação ausente ou duplicada'; end if;
  if private.usuario_gestor_central_ligas() then raise exception 'Membro comum virou gestor'; end if;
end $$;
commit;

begin;
do $$
declare n integer; v_auth uuid;
begin
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  -- Cadastro manual anterior ao primeiro login também exige Standard.
  perform * from public.salvar_participante_autorizado_com_ligas('Membro manual','member3@example.test',array[]::uuid[],false);
  if not exists(select 1 from private.participante_liga_designacoes d join public.participantes_autorizados a on a.id=d.participante_autorizado_id where a.email='member3@example.test' and d.liga_id=private.standard_temporada_operacional()) then raise exception 'Cadastro manual sem Standard'; end if;
  insert into auth.users(id,email) values('20270000-0000-0000-0000-000000000003','member3@example.test');
  for n in 4..31 loop
    insert into auth.users(id,email) values(('20270000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,'member'||n||'@example.test');
    insert into public.participantes_autorizados(nome,email,ativo,administrador,status) values('Membro teste '||n,'member'||n||'@example.test',false,false,'pending') returning id into v_auth;
    if n<30 then perform * from public.aprovar_participante_com_ligas(v_auth,array[]::uuid[],false); end if;
  end loop;
  if (select count(*) from public.participantes_autorizados where ativo and status='approved')<>29 then raise exception 'Fixture da última vaga incorreta'; end if;
end $$;
commit;
