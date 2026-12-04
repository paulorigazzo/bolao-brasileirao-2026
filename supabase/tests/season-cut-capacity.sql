-- Complementa a cópia pós-corte: administrador + membro 2 já aprovados.
begin;
do $$
declare n integer; v_auth uuid;
begin
  if current_database() !~ '^bolao_cut_rehearsal_[0-9]+$' then raise exception 'CUT_LAB_ONLY'; end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  for n in 3..31 loop
    insert into auth.users(id,email,email_confirmed_at)
      values(('20270000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,'member'||n||'@example.test',now());
    insert into public.participantes_autorizados(nome,email,ativo,administrador,status)
      values('Membro teste '||n,'member'||n||'@example.test',false,false,'pending') returning id into v_auth;
    if n<30 then perform * from public.aprovar_participante_com_ligas(v_auth,array[]::uuid[],false); end if;
  end loop;
  if (select count(*) from public.participantes_autorizados where ativo and status='approved')<>29 then
    raise exception 'CUT_CAPACITY_FIXTURE';
  end if;
end $$;
commit;
