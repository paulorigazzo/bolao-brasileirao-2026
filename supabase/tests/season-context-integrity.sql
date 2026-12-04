begin;
do $$
declare v_bad boolean; v_private uuid; v_standard uuid:=private.standard_temporada_operacional();
begin
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);
  if (select count(*) from public.jogos)<>0 or (public.obter_contexto_temporada()->>'ano')::integer<>2027 then raise exception 'Contexto não funciona sem jogos'; end if;
  update public.temporadas set status='preparacao' where ano=2027;
  v_bad:=false; begin perform public.obter_contexto_temporada(); exception when sqlstate '55000' then v_bad:=true; end;
  if not v_bad then raise exception 'Contexto vazio não bloqueado'; end if;
  update public.temporadas set status='ativa' where ano=2027;
  insert into public.temporadas(codigo,nome,ano,status) values('teste-2028','Teste 2028',2028,'ativa');
  v_bad:=false; begin perform public.obter_contexto_temporada(); exception when sqlstate '55000' then v_bad:=true; end;
  if not v_bad then raise exception 'Contexto ambíguo não bloqueado'; end if;
  update public.temporadas set status='preparacao' where ano=2028;
  update public.ligas set status='inativa' where id=v_standard;
  v_bad:=false; begin perform public.obter_contexto_temporada(); exception when sqlstate '55000' then v_bad:=true; end;
  if not v_bad then raise exception 'Standard ausente não bloqueada'; end if;
  update public.ligas set status='ativa' where id=v_standard;
  v_private:=public.criar_liga('Liga futura teste');
  if not exists(select 1 from public.ligas where id=v_private and temporada_id=(private.temporada_operacional()).id and tipo='privada') then raise exception 'Liga futura vinculada ao ano errado'; end if;
  if (select count(*) from public.listar_ligas_administracao())<>2 then raise exception 'Gestão anual de ligas divergente'; end if;
  perform public.alterar_status_liga(v_private,false);
  perform public.preparar_exclusao_liga(v_private);
  -- Somente preparação de exclusão: nenhum registro é excluído no teste.
  set local role authenticated;
  perform public.obter_contexto_temporada();
  v_bad:=false;
  begin perform private.inicializar_temporada_2027('20270000-0000-0000-0000-000000000001','admin@example.test','Teste'); exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'Inicializador executado por authenticated'; end if;
  reset role;
  insert into public.jogos(id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,fonte)
    values(92799901,2026,1,'Casa teste','Fora teste',now()+interval '2 days','agendado','api_football'),
      (92799902,2027,1,'Casa teste','Fora teste',now()+interval '2 days','agendado','api_football');
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000002',true);
  perform set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000002","email":"member2@example.test","role":"authenticated"}',true);
  v_bad:=false;
  begin insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92799901,'20270000-0000-0000-0000-000000000002',1,2); exception when sqlstate '22023' then v_bad:=true; end;
  if not v_bad then raise exception 'Palpite em outro ano permitido'; end if;
  insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora) values(92799902,'20270000-0000-0000-0000-000000000002',1,2);
  update public.jogos set inicio=now()+interval '30 minutes' where id_jogo=92799902;
  v_bad:=false;
  begin update public.palpites set gols_casa=2 where id_jogo=92799902; exception when raise_exception then v_bad:=true; end;
  if not v_bad then raise exception 'Fechamento de 30 minutos alterado'; end if;
end $$;
rollback;
