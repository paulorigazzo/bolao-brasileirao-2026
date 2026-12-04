-- SOMENTE laboratório. Não é migração nem comando aprovado para produção.
-- Executar por meio de supabase/tests/season-cut-rehearsal.mjs.
-- O executor fornece pg_temp.cut_expected com o catálogo privado do backup.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '120s';
set local timezone = 'UTC';

do $cut$
declare
  v record; v_count text; v_digest text;
  v_tables text[] := array[
    'private.checkpoints_competitivos','private.conferencias_recuperacao',
    'private.historico_resultados','private.jogos_encerrados_snapshot',
    'private.liga_exclusao_contexto','private.liga_membros_auditoria',
    'private.ligas_auditoria','private.palpites_encerrados_snapshot',
    'private.participante_liga_designacoes','private.ranking_checkpoints',
    'public.Palpites','public.api_sync_log','public.classificacao_cache',
    'public.configuracoes_bolao','public.detalhes_partida_cache',
    'public.eventos_partida_cache','public.jogos','public.jogos_agendamento_observacoes',
    'public.liga_membros','public.ligas','public.palpites','public.participantes',
    'public.participantes_autorizados','public.push_automaticos',
    'public.push_consolidados_adm','public.push_subscriptions','public.sincronizacoes',
    'public.temporadas','public.transicao_api_classificacoes','public.transicao_api_eventos',
    'public.transicao_api_eventos_lotes','public.transicao_api_execucoes','public.transicao_api_jogos'
  ];
begin
  if current_database() !~ '^bolao_cut_rehearsal_[0-9]+(_recovery)?$'
    or current_user <> 'supabase_admin' then
    raise exception 'CUT_LAB_ONLY' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('bolao:ensaio-corte-2027',0));
  if (select array_agg(schemaname||'.'||tablename order by schemaname,tablename)
      from pg_tables where schemaname in ('public','private')) is distinct from v_tables then
    raise exception 'CUT_CATALOG_CHANGED';
  end if;
  -- Ordem fixa; todos os locks antecedem a primeira exclusão. FKs continuam ativas.
  for v in select schemaname,tablename from pg_tables
    where schemaname in ('public','private') order by schemaname,tablename loop
    execute format('lock table %I.%I in access exclusive mode',v.schemaname,v.tablename);
  end loop;
  lock table auth.users in share mode;
  if (select count(*) from pg_temp.cut_expected) <> 33 then
    raise exception 'CUT_MANIFEST_INVALID';
  end if;
  for v in select * from pg_temp.cut_expected order by schemaname,tablename loop
    if not (v.schemaname||'.'||v.tablename = any(v_tables)) then
      raise exception 'CUT_MANIFEST_INVALID';
    end if;
    execute format('select count(*)::text,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'''' order by md5(to_jsonb(t)::text)),'''')) from %I.%I t',v.schemaname,v.tablename)
      into v_count,v_digest;
    if v_count is distinct from v.expected_count or v_digest is distinct from v.expected_digest then
      raise exception 'CUT_CONTENT_CHANGED';
    end if;
  end loop;
  if (select count(*) from public.temporadas)<>1
    or not exists(select 1 from public.temporadas where ano=2026 and status='ativa')
    or exists(select 1 from public.jogos where temporada<>2026 or status<>'encerrado')
    or exists(select 1 from private.liga_exclusao_contexto)
    or exists(select 1 from public."Palpites") or exists(select 1 from public.sincronizacoes)
    or exists(select 1 from storage.objects) then
    raise exception 'CUT_PRECONDITION_FAILED';
  end if;
  if exists(select 1 from public.push_automaticos where estado in ('pending','processing') or worker_id is not null or reserva_ate is not null)
    or exists(select 1 from public.push_consolidados_adm where estado in ('pending','processing') or worker_id is not null or reserva_ate is not null) then
    raise exception 'CUT_PUSH_BUSY';
  end if;
  -- Sete exceções nominais; falha ou rollback também desfaz ALTER TABLE.
  if (select count(*) from pg_trigger t join pg_class c on c.oid=t.tgrelid
      join pg_namespace n on n.oid=c.relnamespace
      where n.nspname='private' and t.tgname in (
        'impedir_mutacao_palpites_snapshot','impedir_mutacao_jogos_snapshot',
        'impedir_mutacao_historico_resultados','impedir_mutacao_checkpoints',
        'impedir_mutacao_ranking_checkpoints','impedir_mutacao_liga_membros_auditoria',
        'impedir_mutacao_ligas_auditoria') and t.tgenabled='O')<>7 then
    raise exception 'CUT_PROTECTIONS_CHANGED';
  end if;
end $cut$;

alter table private.palpites_encerrados_snapshot disable trigger impedir_mutacao_palpites_snapshot;
alter table private.jogos_encerrados_snapshot disable trigger impedir_mutacao_jogos_snapshot;
alter table private.historico_resultados disable trigger impedir_mutacao_historico_resultados;
alter table private.ranking_checkpoints disable trigger impedir_mutacao_ranking_checkpoints;
alter table private.checkpoints_competitivos disable trigger impedir_mutacao_checkpoints;
alter table private.liga_membros_auditoria disable trigger impedir_mutacao_liga_membros_auditoria;
alter table private.ligas_auditoria disable trigger impedir_mutacao_ligas_auditoria;
-- TEST_CHECKPOINT_PROTECTIONS

delete from public.push_consolidados_adm where subscription_id is not null;
delete from public.push_consolidados_adm;
delete from public.push_automaticos;
delete from public.push_subscriptions;
delete from public.transicao_api_eventos;
delete from public.transicao_api_eventos_lotes;
delete from public.transicao_api_classificacoes;
delete from public.transicao_api_jogos;
delete from public.transicao_api_execucoes;
delete from public.jogos_agendamento_observacoes;
delete from public.detalhes_partida_cache;
delete from public.eventos_partida_cache;
delete from public.palpites;
delete from private.palpites_encerrados_snapshot;
delete from private.jogos_encerrados_snapshot;
delete from private.ranking_checkpoints;
delete from private.checkpoints_competitivos;
delete from private.historico_resultados;
delete from private.conferencias_recuperacao;
-- TEST_CHECKPOINT_CHILDREN
delete from public.jogos;
delete from public.classificacao_cache;
delete from public.api_sync_log;
delete from private.liga_membros_auditoria;
delete from private.ligas_auditoria;
delete from private.participante_liga_designacoes;
delete from public.liga_membros;
delete from public.ligas;
delete from public.temporadas;
delete from public.participantes;
delete from public.participantes_autorizados;
delete from public.configuracoes_bolao;

alter table private.palpites_encerrados_snapshot enable trigger impedir_mutacao_palpites_snapshot;
alter table private.jogos_encerrados_snapshot enable trigger impedir_mutacao_jogos_snapshot;
alter table private.historico_resultados enable trigger impedir_mutacao_historico_resultados;
alter table private.ranking_checkpoints enable trigger impedir_mutacao_ranking_checkpoints;
alter table private.checkpoints_competitivos enable trigger impedir_mutacao_checkpoints;
alter table private.liga_membros_auditoria enable trigger impedir_mutacao_liga_membros_auditoria;
alter table private.ligas_auditoria enable trigger impedir_mutacao_ligas_auditoria;

do $verify$
declare v record; v_has_data boolean;
begin
  for v in select schemaname,tablename from pg_temp.cut_expected loop
    execute format('select exists(select 1 from %I.%I)',v.schemaname,v.tablename) into v_has_data;
    if v_has_data then raise exception 'CUT_RESIDUE'; end if;
  end loop;
  if exists(select 1 from pg_trigger t join pg_class c on c.oid=t.tgrelid
    join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private')
    and not t.tgisinternal and t.tgenabled<>'O') then
    raise exception 'CUT_PROTECTION_NOT_RESTORED';
  end if;
end $verify$;
-- TEST_CHECKPOINT_COMMIT
commit;
