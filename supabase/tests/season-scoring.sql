-- Executado apenas na cópia local isolada pelo runner. Todas as fixtures são revertidas.
begin;
do $$
declare
  v_user uuid; v_other uuid; v_email text; v_season uuid := '20270000-0000-0000-0000-000000000001';
  v_league uuid := '20270000-0000-0000-0000-000000000002';
  v_sub uuid := '20270000-0000-0000-0000-000000000003';
  v_worker uuid := '20270000-0000-0000-0000-000000000004';
  v_job uuid := '20270000-0000-0000-0000-000000000005';
  v_content jsonb; v_points integer; v_live integer; v_bad boolean;
begin
  select p.user_id, p.email into strict v_user,v_email
    from public.participantes p join public.participantes_autorizados a on lower(a.email)=lower(p.email)
    where a.administrador is true and a.ativo is true and p.ativo is true limit 1;
  select user_id into strict v_other from public.participantes where ativo is true and user_id<>v_user limit 1;
  insert into public.temporadas(id,codigo,nome,ano,status) values(v_season,'teste-2027','Teste isolado 2027',2027,'ativa');
  insert into public.ligas(id,temporada_id,codigo,nome,tipo,status) values(v_league,v_season,'standard','Standard teste','standard','ativa');
  insert into public.liga_membros(liga_id,user_id,papel,status) values(v_league,v_user,'membro','ativo');
  insert into public.liga_membros(liga_id,user_id,papel,status) values(v_league,v_other,'membro','ativo');
  insert into public.jogos(id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,fonte)
    select 92700000+n,2027,case when n<=10 then 1 else 2 end,'Casa teste','Fora teste',now()+interval '2 days','agendado','api_football' from generate_series(1,20) n;
  insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora)
    select 92700000+n,v_user,1,2 from generate_series(1,20) n;
  insert into public.palpites(id_jogo,user_id,gols_casa,gols_fora)
    select 92700000+n,v_other,3,0 from generate_series(1,20) n;
  -- Os palpites foram registrados antes do fechamento. As atualizações preservam os triggers reais.
  update public.jogos set status='encerrado',inicio=now()-interval '1 day',gols_casa=2,gols_fora=1 where id_jogo between 92700001 and 92700010;
  update public.jogos set status='ao vivo',inicio=now()-interval '1 hour',gols_casa=2,gols_fora=1 where id_jogo=92700011;
  update public.jogos set status='adiado',gols_casa=2,gols_fora=1 where id_jogo=92700012;
  update public.jogos set status='cancelado',gols_casa=2,gols_fora=1 where id_jogo=92700013;
  perform set_config('request.jwt.claim.sub',v_user::text,true);
  perform set_config('request.jwt.claim.email',v_email,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',v_user,'email',v_email,'role','authenticated')::text,true);
  select pontos into strict v_points from public.obter_ranking_liga(v_league) where user_id=v_user;
  if v_points<>10 then raise exception 'Ranking oficial não aplicou dez inversões'; end if;
  select pontos_oficiais,pontos_provisorios into strict v_points,v_live from public.obter_ranking_provisorio_liga(v_league,2) where user_id=v_user;
  if v_points<>10 or v_live<>1 then raise exception 'Ranking provisório divergente'; end if;
  v_content:=private.obter_destaques_rodada_liga(v_league,2);
  if not exists(select 1 from jsonb_array_elements(v_content->'ranking') x where x->>'user_id'=v_user::text and (x->>'provisional')::integer=1) then raise exception 'Destaques provisórios divergentes'; end if;
  select sum(pontos) into v_points from public.pontuacoes_detalhadas where user_id=v_user and id_jogo between 92700001 and 92700010;
  if v_points<>10 then raise exception 'Visão detalhada divergente'; end if;
  perform * from public.obter_movimentacao_ranking_liga(v_league);
  insert into public.push_subscriptions(id,user_id,ativo,endpoint,p256dh,auth,autorizado_em)
    values(v_sub,v_user,true,'https://push.example.test/scoring-2027',repeat('s',24),'synthetic',now()-interval '3 days');
  insert into public.push_automaticos(id,temporada,rodada,tipo,subscription_id,estado,worker_id,reserva_ate)
    values(v_job,2027,1,'summary',v_sub,'processing',v_worker,now()+interval '5 minutes');
  v_content:=public.obter_conteudo_push_automatico(v_job,v_worker);
  if (v_content->>'points')::integer is distinct from 10 or (v_content->>'exact')::integer is distinct from 0 then
    raise exception 'Resumo push divergente';
  end if;
  -- Correção oficial 2x1 -> 1x2: passa de invertido (1) para exato (10); o outro participante perde 3.
  update public.jogos set gols_casa=1,gols_fora=2 where id_jogo=92700001;
  select pontos into strict v_points from public.obter_ranking_liga(v_league) where user_id=v_user;
  if v_points<>19 then raise exception 'Correção de resultado não refletida no ranking'; end if;
  select exists(select 1 from private.ocorrencias_protecao_recuperacao() x where x.id_jogo=92700001 and x.palpites_afetados=2) into v_bad;
  if not v_bad then raise exception 'Conferência de recuperação não detectou mudança de pontos'; end if;
  -- A rodada 2 altera a liderança; a posição anterior deve continuar usando só a rodada 1.
  update public.jogos set status='encerrado',inicio=now()-interval '1 hour',gols_casa=1,gols_fora=2 where id_jogo between 92700014 and 92700020;
  select variacao into strict v_points from public.obter_movimentacao_ranking_liga(v_league) where user_id=v_user;
  if v_points<>1 then raise exception 'Movimentação do ranking divergente'; end if;
  -- Mesmo membro e temporada: os consumidores continuam a exigir autenticação.
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{}',true);
  v_bad:=false;
  begin perform * from public.obter_ranking_liga(v_league); exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'Ranking permitiu chamada sem sessão'; end if;
  perform set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000099',true);
  v_bad:=false;
  begin perform * from public.obter_ranking_liga(v_league); exception when insufficient_privilege then v_bad:=true; end;
  if not v_bad then raise exception 'Ranking permitiu chamada sem associação'; end if;
end;
$$;
rollback;
