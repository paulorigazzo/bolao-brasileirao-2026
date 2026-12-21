import { createHash } from 'node:crypto';
import { normalizeApiFootballFixturesEnvelope } from './api-football-adapter.mjs';
import { apiFootballLocalCrestUrl } from './api-football-local-crests.mjs';

const fail = message => { throw new Error(message); };
export function prepareInitialSeason2027(payload, catalog) {
  const normalized = normalizeApiFootballFixturesEnvelope(payload, { expectedCount: 380 });
  if (!normalized.observation.responseValid || payload.results !== 380 || payload.paging?.total !== 1) fail('invalid_fixture_response');
  if (catalog.length !== 20 || new Set(catalog.map(t => t.id)).size !== 20) fail('invalid_team_catalog');
  const teams = new Map(catalog.map(t => [t.id, t]));
  const rounds = new Map(), pairs = new Set(), appearances = new Map();
  const rows = normalized.games.map(g => {
    if (!g.kickoffAt.startsWith('2027-')) fail('kickoff_outside_season');
    if (g.season !== 2027 || g.competitionProviderId !== 71) fail('wrong_competition_or_season');
    if (g.status.rawCode !== 'NS' && g.status.rawCode !== 'TBD') fail('season_already_started');
    if (g.score.home !== null || g.score.away !== null) fail('unexpected_score');
    const h = teams.get(g.home.providerTeamId), a = teams.get(g.away.providerTeamId);
    if (!h || !a || h.id === a.id) fail('invalid_team');
    if (g.home.name !== h.providerName || g.away.name !== a.providerName) fail('team_name_mismatch');
    if (!Number.isInteger(g.roundNumber) || g.roundNumber < 1 || g.roundNumber > 38) fail('invalid_round');
    const pair = `${h.id}:${a.id}`;
    if (pairs.has(pair)) fail('duplicate_directed_pair');
    pairs.add(pair);
    const round = rounds.get(g.roundNumber) || new Set();
    if (round.has(h.id) || round.has(a.id)) fail('team_repeated_in_round');
    round.add(h.id); round.add(a.id); rounds.set(g.roundNumber, round);
    for (const id of [h.id,a.id]) appearances.set(id,(appearances.get(id)||0)+1);
    return { id_jogo:g.providerFixtureId, temporada:2027, rodada:g.roundNumber,
      time_casa:h.canonicalName, time_fora:a.canonicalName, inicio:g.kickoffAt,
      status:'agendado', gols_casa:null, gols_fora:null,
      api_football_id:g.providerFixtureId, api_football_time_casa_id:h.id, api_football_time_fora_id:a.id,
      time_casa_logo:apiFootballLocalCrestUrl(h.id), time_fora_logo:apiFootballLocalCrestUrl(a.id),
      local_partida:g.venueName, fonte:'api-football', situacao_agendamento:'provisorio',
      fonte_agendamento:'api-football', agendamento_confirmado_em:null, data_base:g.kickoffAt.slice(0,10) };
  }).sort((a,b)=>a.id_jogo-b.id_jogo);
  if (rounds.size !== 38 || [...rounds.values()].some(r=>r.size!==20) || appearances.size!==20 || [...appearances.values()].some(n=>n!==38)) fail('incomplete_schedule');
  return { rows, sha256:createHash('sha256').update(JSON.stringify(rows)).digest('hex'), games:380, rounds:38, clubs:20, provisional:380 };
}

// Produces a reviewable package only. This module has no database connection.
export function initialSeasonSql(plan) {
  if (plan.rows.length!==380 || createHash('sha256').update(JSON.stringify(plan.rows)).digest('hex')!==plan.sha256) fail('invalid_plan_hash');
  const json = JSON.stringify(plan.rows).replaceAll("'", "''");
  return `-- Initial 2027 package SHA-256: ${plan.sha256}
-- Execute only after operational approval and a fresh backup. No DELETE/UPDATE.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';
LOCK TABLE public.temporadas, public.ligas IN SHARE MODE;
LOCK TABLE public.jogos IN SHARE ROW EXCLUSIVE MODE;
CREATE TEMP TABLE initial_2027 ON COMMIT DROP AS
SELECT * FROM jsonb_populate_recordset(NULL::public.jogos, '${json}'::jsonb);
DO $load$
BEGIN
 IF (SELECT count(*) FROM public.temporadas WHERE status='ativa')<>1 OR
 NOT EXISTS(SELECT 1 FROM public.temporadas WHERE ano=2027 AND codigo='brasileirao-2027' AND status='ativa') THEN
 RAISE EXCEPTION 'active_season_mismatch'; END IF;
 IF (SELECT count(*) FROM public.ligas l JOIN public.temporadas t ON t.id=l.temporada_id
 WHERE t.ano=2027 AND t.status='ativa' AND l.tipo='standard' AND l.status='ativa')<>1 THEN
 RAISE EXCEPTION 'standard_unavailable'; END IF;
 IF EXISTS(SELECT 1 FROM public.jogos j JOIN initial_2027 s ON j.id_jogo=s.id_jogo OR j.api_football_id=s.api_football_id
 WHERE j.temporada IS DISTINCT FROM 2027) THEN RAISE EXCEPTION 'historical_identity_collision'; END IF;
 IF EXISTS(SELECT 1 FROM public.jogos WHERE temporada=2027) THEN
  IF (SELECT count(*) FROM public.jogos WHERE temporada=2027)<>380 OR EXISTS(
   SELECT 1 FROM initial_2027 s LEFT JOIN public.jogos j ON j.id_jogo=s.id_jogo AND j.temporada=2027
   WHERE j.id_jogo IS NULL OR j.rodada IS DISTINCT FROM s.rodada OR j.time_casa IS DISTINCT FROM s.time_casa
   OR j.time_fora IS DISTINCT FROM s.time_fora OR j.api_football_id IS DISTINCT FROM s.api_football_id
   OR j.api_football_time_casa_id IS DISTINCT FROM s.api_football_time_casa_id
   OR j.api_football_time_fora_id IS DISTINCT FROM s.api_football_time_fora_id) THEN
   RAISE EXCEPTION 'existing_season_conflict'; END IF;
  -- Exact identity match: preserve subsequent schedules, results and picks.
  RETURN;
 END IF;
 INSERT INTO public.jogos (id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,gols_casa,gols_fora,
 api_football_id,api_football_time_casa_id,api_football_time_fora_id,time_casa_logo,time_fora_logo,
 local_partida,fonte,situacao_agendamento,fonte_agendamento,agendamento_confirmado_em,data_base)
 SELECT id_jogo,temporada,rodada,time_casa,time_fora,inicio,status,gols_casa,gols_fora,
 api_football_id,api_football_time_casa_id,api_football_time_fora_id,time_casa_logo,time_fora_logo,
 local_partida,fonte,situacao_agendamento,fonte_agendamento,agendamento_confirmado_em,data_base FROM initial_2027;
END $load$;
COMMIT;
`;
}
