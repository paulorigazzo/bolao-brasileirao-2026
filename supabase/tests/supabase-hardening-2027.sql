-- Apenas em clone isolado. Identidades fictícias e todas as operações revertidas.
begin;
create function pg_temp.check_true(ok boolean, label text) returns void language plpgsql as $$
begin if ok is not true then raise exception 'CHECK: %',label; end if; end $$;
create function pg_temp.expect_denied(command text) returns void language plpgsql as $$
declare denied boolean:=false;
begin
  begin execute command; exception when insufficient_privilege or raise_exception then denied:=true; end;
  if not denied then raise exception 'Operação indevida foi aceita'; end if;
end $$;

-- Inspecionar permissões efetivas, inclusive as herdadas de PUBLIC.
do $$declare f record; begin
 for f in select p.oid,p.prorettype from pg_proc p join pg_namespace n on n.oid=p.pronamespace
   where n.nspname='public' and p.prosecdef loop
   perform pg_temp.check_true(not has_function_privilege('anon',f.oid,'execute'),'Definer exposta ao anônimo');
   if f.prorettype='trigger'::regtype then
     perform pg_temp.check_true(not has_function_privilege('authenticated',f.oid,'execute'),'Trigger exposto diretamente');
   end if;
 end loop;
 perform pg_temp.check_true((select count(*)=1 from pg_policies where schemaname='public' and tablename='jogos' and cmd='SELECT'),'Políticas de jogos duplicadas');
 perform pg_temp.check_true((select count(*)=4 from pg_indexes where schemaname='public' and indexname in ('liga_membros_adicionado_por_idx','ligas_criado_por_idx','push_automaticos_subscription_id_idx','push_consolidados_adm_subscription_id_idx')),'Índices ausentes');
 perform pg_temp.check_true((select count(*)=2 from pg_proc where oid in ('public.calcular_pontos(integer,integer,integer,integer)'::regprocedure,'public.atualizar_data_participante_autorizado()'::regprocedure) and proconfig @> array['search_path=""']),'search_path não fixado');
end $$;

select set_config('test.security_admin_id',(select u.id::text from auth.users u join public.participantes_autorizados a on lower(a.email)=lower(u.email) where a.administrador and a.ativo and a.status='approved' limit 1),true);
select set_config('test.security_admin_email',(select u.email from auth.users u where u.id=current_setting('test.security_admin_id')::uuid),true);
insert into auth.users(id,email,email_confirmed_at)
 select ('20279999-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,'security'||n||'@example.test',now() from generate_series(1,6) n;
insert into public.participantes_autorizados(nome,email,ativo,administrador,status,aprovado_por)
 select v.*,current_setting('test.security_admin_id')::uuid from (values ('Aprovado teste','security1@example.test',true,false,'approved'),
 ('Pendente teste','security2@example.test',false,false,'pending'),
 ('Inativo teste','security3@example.test',false,false,'inactive'),
 ('Rejeitado teste','security5@example.test',false,false,'rejected'),
 ('Desativado legado','security6@example.test',false,false,'approved')) v(nome,email,ativo,administrador,status);

-- Negativas reais com SET ROLE, e não apenas chamadas como superusuário.
set local role anon;
select pg_temp.expect_denied($q$select public.solicitar_participacao_v2('Teste',null,null)$q$);
select pg_temp.expect_denied($q$select public.atualizar_meu_perfil_v2('Teste',null)$q$);
reset role;

-- Um papel autenticado sem identidade não equivale a uma sessão válida.
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{}',true);
set local role authenticated;
select pg_temp.expect_denied($q$select public.atualizar_meu_perfil_v2('Teste',null)$q$);
select pg_temp.expect_denied($q$select public.solicitar_participacao_v2('Teste',null,null)$q$);
select pg_temp.check_true(not public.usuario_atual_e_admin(),'Sessão sem identidade virou administrador');
reset role;

do $$declare n integer; uid uuid; v_email text; begin
 for n in 2..6 loop
   uid:=('20279999-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid;
   v_email:='security'||n||'@example.test';
   perform set_config('request.jwt.claim.sub',uid::text,true);
   perform set_config('request.jwt.claims',jsonb_build_object('sub',uid,'email',v_email,'role','authenticated')::text,true);
   execute 'set local role authenticated';
   perform pg_temp.expect_denied($q$select public.atualizar_meu_perfil('Teste',null)$q$);
   perform pg_temp.expect_denied($q$select public.atualizar_meu_perfil_v2('Teste',null)$q$);
   perform pg_temp.expect_denied($q$select public.registrar_meu_perfil_consolidado()$q$);
   perform pg_temp.check_true((select count(*)=0 from public.jogos),'Calendário acessível antes de aprovação');
   perform pg_temp.check_true(not public.usuario_atual_e_admin(),'Privilégio administrativo indevido');
   perform pg_temp.expect_denied($q$select public.definir_limite_participantes_ativos(20)$q$);
   perform public.solicitar_participacao_v2('Solicitante teste',null,'Flamengo');
   perform public.solicitar_participacao('Solicitante teste',null);
   execute 'reset role';
   perform pg_temp.check_true(not exists(select 1 from public.participantes where user_id=uid),'Perfil criado sem aprovação');
   perform pg_temp.check_true((select not ativo from public.participantes_autorizados where email= 'security'||n||'@example.test'),'Solicitação reativou acesso');
 end loop;
end $$;

-- O administrador continua aprovando e reativando explicitamente.
select set_config('request.jwt.claim.sub',current_setting('test.security_admin_id'),true);
select set_config('request.jwt.claims',jsonb_build_object('sub',current_setting('test.security_admin_id'),'email',current_setting('test.security_admin_email'),'role','authenticated')::text,true);
select set_config('test.security_target',(select id::text from public.participantes_autorizados where email='security1@example.test'),true);
set local role authenticated;
select pg_temp.check_true(public.usuario_atual_e_admin(),'Administrador perdeu acesso');
select pg_temp.check_true(public.obter_limite_participantes_ativos()=30,'Limite alterado');
select public.alterar_status_participante_autorizado(current_setting('test.security_target')::uuid,false);
reset role;
select pg_temp.check_true((select status='inactive' and not ativo from public.participantes_autorizados where email='security1@example.test'),'Desativação inconsistente');
set local role authenticated;
select public.alterar_status_participante_autorizado(current_setting('test.security_target')::uuid,true);
reset role;
select pg_temp.check_true((select status='approved' and ativo from public.participantes_autorizados where email='security1@example.test'),'Reativação administrativa falhou');

-- Perfil, Standard e favorito de participante comum aprovado.
select set_config('request.jwt.claim.sub','20279999-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"20279999-0000-0000-0000-000000000001","email":"security1@example.test","role":"authenticated"}',true);
set local role authenticated;
select public.solicitar_participacao_v2('Aprovado teste',null,'Flamengo');
select public.solicitar_participacao('Aprovado teste',null);
select public.registrar_meu_perfil_consolidado();
select * from public.processar_minhas_designacoes_liga();
select public.atualizar_meu_perfil('Perfil teste',null);
select public.atualizar_meu_perfil_v2('Perfil atualizado','5511999999999');
select pg_temp.check_true((select count(*)=380 from public.jogos where temporada=2027),'Calendário aprovado incompleto');
update public.participantes set time_favorito='Flamengo' where user_id='20279999-0000-0000-0000-000000000001';
select pg_temp.check_true((select time_favorito='Flamengo' from public.participantes where user_id='20279999-0000-0000-0000-000000000001'),'Favorito não salvo');
select pg_temp.expect_denied($q$select public.alterar_status_participante_autorizado(current_setting('test.security_target')::uuid,false)$q$);
select pg_temp.expect_denied($q$select public.salvar_participante_autorizado('Indevido','other@example.test',false)$q$);
reset role;

-- Jogos fictícios: 1 ms antes do fechamento, no fechamento e depois.
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{}',true);
insert into public.jogos(id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,fonte)
 values (92997001,2027,1,'Casa teste','Fora teste',now()+interval '30 minutes 0.001 seconds','agendado','api_football'),
 (92997002,2027,1,'Casa teste','Fora teste',now()+interval '30 minutes','agendado','api_football'),
 (92997003,2027,1,'Casa teste','Fora teste',now()+interval '29 minutes 59 seconds','agendado','api_football'),
 (92997004,2027,1,'Casa teste','Fora teste',now()+interval '1 day','agendado','api_football');
insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora)
 values(92997004,current_setting('test.security_admin_id')::uuid,1,0);
select set_config('request.jwt.claim.sub','20279999-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"20279999-0000-0000-0000-000000000001","email":"security1@example.test","role":"authenticated"}',true);
set local role authenticated;
insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92997001,'20279999-0000-0000-0000-000000000001',2,1);
update public.palpites set gols_casa=3 where id_jogo=92997001 and user_id=auth.uid();
select pg_temp.check_true((select gols_casa=3 from public.palpites where id_jogo=92997001 and user_id=auth.uid()),'Palpite próprio não atualizado');
select pg_temp.expect_denied($q$insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92997002,auth.uid(),2,1)$q$);
select pg_temp.expect_denied($q$insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92997003,auth.uid(),2,1)$q$);
select pg_temp.expect_denied($q$insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92997004,current_setting('test.security_admin_id')::uuid,2,1)$q$);
select pg_temp.check_true((select count(*)=0 from public.palpites where id_jogo=92997004),'Palpite alheio aberto exposto');
update public.palpites set gols_casa=9 where id_jogo=92997004;
reset role;
select pg_temp.check_true((select gols_casa=1 from public.palpites where id_jogo=92997004),'Palpite alheio alterado');
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{}',true);
update public.jogos set inicio=now()-interval '1 day',status='encerrado',gols_casa=2,gols_fora=1 where id_jogo=92997001;
select set_config('test.security_historical_name',(select usuario from public.palpites where id_jogo=92997001),true);
select set_config('request.jwt.claim.sub','20279999-0000-0000-0000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"20279999-0000-0000-0000-000000000001","email":"security1@example.test","role":"authenticated"}',true);
set local role authenticated;
select pg_temp.expect_denied($q$update public.palpites set gols_casa=4 where id_jogo=92997001 and user_id=auth.uid()$q$);
select public.atualizar_meu_perfil_v2('Nome após encerramento',null);
select pg_temp.check_true((select usuario=current_setting('test.security_historical_name') from public.palpites where id_jogo=92997001),'Nome histórico regravado');
reset role;
rollback;
