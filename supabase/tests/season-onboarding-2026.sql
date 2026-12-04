begin;
do $$
declare v_user uuid; v_email text; v_context jsonb; v_rejected boolean:=false;
begin
  select p.user_id,p.email into strict v_user,v_email from public.participantes p join public.participantes_autorizados a on lower(a.email)=lower(p.email) where a.administrador and a.ativo limit 1;
  perform set_config('request.jwt.claim.sub',v_user::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_user,'email',v_email,'role','authenticated')::text,true);
  v_context:=public.obter_contexto_temporada();
  if (v_context->>'ano')::integer<>2026 or public.obter_limite_participantes_ativos()<>25 or not private.usuario_gestor_central_ligas() then raise exception 'Contexto de 2026 foi alterado'; end if;
  begin perform private.inicializar_temporada_2027(v_user,v_email,'Administrador teste'); exception when sqlstate '55000' then v_rejected:=true; end;
  if not v_rejected then raise exception 'Inicialização deveria recusar dados de 2026'; end if;
  -- A gestão e as ligas existentes continuam consultáveis.
  if (select count(*) from public.listar_ligas_administracao())<>5 then raise exception 'Administração de 2026 divergente'; end if;
end $$;
rollback;
