begin;
do $$
declare v_bad boolean:=false; v_pending uuid;
begin
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  select id into strict v_pending from public.participantes_autorizados where status='pending';
  begin perform * from public.aprovar_participante_com_ligas(v_pending,array[]::uuid[],false); exception when raise_exception then v_bad:=true; end;
  if not v_bad then raise exception '31º participante aprovado'; end if;
  insert into public.participantes_autorizados(nome,email,ativo,administrador,status) values('Reativação teste','reactivate@example.test',false,false,'inactive');
  v_bad:=false;
  begin update public.participantes_autorizados set ativo=true,status='approved' where email='reactivate@example.test'; exception when raise_exception then v_bad:=true; end;
  if not v_bad then raise exception 'Reativação ultrapassou o limite'; end if;
  if (select count(*) from public.participantes_autorizados where ativo and status='approved')<>30 then raise exception 'Capacidade final divergente'; end if;
  if (select count(*) from public.participantes_autorizados where ativo and administrador and status='approved')<>1 then raise exception 'Administração final divergente'; end if;
end $$;
rollback;
