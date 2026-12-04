-- Somente banco de ensaio já inicializado com a conta fictícia do executor.
begin;
do $$
declare v_admin uuid:='20270000-0000-0000-0000-000000000001'; v_id uuid; v_rejected boolean;
begin
  if current_database() !~ '^bolao_cut_rehearsal_[0-9]+$' then raise exception 'CUT_LAB_ONLY'; end if;
  if exists(select 1 from public.jogos) or exists(select 1 from public.palpites)
    or exists(select 1 from public.push_subscriptions) or exists(select 1 from public.push_automaticos)
    or exists(select 1 from public.push_consolidados_adm)
    or exists(select 1 from private.liga_exclusao_contexto)
    or (select count(*) from public.temporadas)<>1
    or (select ano from public.temporadas)<>2027
    or (select count(*) from public.ligas where tipo='standard' and status='ativa')<>1 then
    raise exception 'CUT_2027_RESIDUE';
  end if;
  perform set_config('request.jwt.claim.sub',v_admin::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_admin,'email','admin@example.test','role','authenticated')::text,true);
  if (public.obter_contexto_temporada()->>'ano')::integer<>2027 then raise exception 'CUT_CONTEXT'; end if;
  update public.participantes_autorizados set ativo=false,status='inactive' where email='admin@example.test';
  update public.participantes set ativo=false where user_id=v_admin;
  update public.liga_membros set status='inativo',inativado_em=now() where user_id=v_admin;
  perform private.inicializar_temporada_2027(v_admin,'admin@example.test','Administrador teste',true);
  if not private.usuario_gestor_central_ligas() then raise exception 'CUT_ADMIN_RECOVERY'; end if;
  if has_function_privilege('anon','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute')
    or has_function_privilege('authenticated','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute')
    or has_function_privilege('service_role','private.inicializar_temporada_2027(uuid,text,text,boolean)','execute') then
    raise exception 'CUT_INITIALIZER_EXPOSED';
  end if;
end $$;
rollback;

-- Um novo cadastro e um palpite fictício persistem para o ensaio de recuperação.
begin;
do $$ begin
  if current_database() !~ '^bolao_cut_rehearsal_[0-9]+$' then raise exception 'CUT_LAB_ONLY'; end if;
end $$;
insert into auth.users(id,email,email_confirmed_at) values('20270000-0000-0000-0000-000000000002','member2@example.test',now());
do $$
declare v_auth uuid; v_bad boolean:=false; v_member uuid:='20270000-0000-0000-0000-000000000002';
begin
  perform set_config('request.jwt.claim.sub',v_member::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_member,'email','member2@example.test','role','authenticated')::text,true);
  select id into v_auth from public.solicitar_participacao_v2('Membro teste',null,null);
  begin perform public.obter_contexto_temporada(); exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'CUT_PENDING_ALLOWED'; end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  perform * from public.aprovar_participante_com_ligas(v_auth,array[]::uuid[],false);
  perform set_config('request.jwt.claim.sub',v_member::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_member,'email','member2@example.test','role','authenticated')::text,true);
  perform public.registrar_meu_perfil_consolidado();
  perform * from public.processar_minhas_designacoes_liga();
  if not exists(select 1 from public.liga_membros where user_id=v_member and liga_id=private.standard_temporada_operacional() and status='ativo') then raise exception 'CUT_STANDARD_MISSING'; end if;
  if private.usuario_gestor_central_ligas() then raise exception 'CUT_MEMBER_ADMIN'; end if;
end $$;
insert into public.jogos(id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,fonte)
  values(92799902,2027,1,'Casa teste','Fora teste',now()+interval '2 days','agendado','api_football');
select set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000002',true);
insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora)
  values(92799902,'20270000-0000-0000-0000-000000000002',1,2);
commit;

begin;
do $$ begin
  if current_database() !~ '^bolao_cut_rehearsal_[0-9]+$' then raise exception 'CUT_LAB_ONLY'; end if;
end $$;
-- A exceção administrativa não pode deixar snapshots ou auditorias mutáveis.
insert into private.jogos_encerrados_snapshot(id_jogo,rodada,time_casa,time_fora,inicio,gols_casa,gols_fora,status,fonte,captura_origem)
  values(92799902,1,'Casa teste','Fora teste',now(),1,2,'encerrado','teste','finalizacao');
insert into private.ligas_auditoria(liga_id,acao)
  values(private.standard_temporada_operacional(),'criada');
do $$
declare v_bad boolean:=false;
begin
  begin delete from private.jogos_encerrados_snapshot where id_jogo=92799902;
  exception when raise_exception then v_bad:=true; end;
  if not v_bad then raise exception 'CUT_SNAPSHOT_UNPROTECTED'; end if;
  v_bad:=false;
  begin delete from private.ligas_auditoria;
  exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'CUT_AUDIT_UNPROTECTED'; end if;
end $$;
rollback;
