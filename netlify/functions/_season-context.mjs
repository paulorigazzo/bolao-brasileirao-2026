import { API_FOOTBALL_LEAGUE_ID, COMPETITION_CODE } from "./_constants.mjs";

// Server-side only: use the existing service client, never the participant RPC.
export async function loadServerSeasonContext(supabase) {
  const { data, error } = await supabase.from("temporadas").select("id,ano,codigo,status")
    .eq("status", "ativa").limit(2).abortSignal(AbortSignal.timeout(1500));
  if (error || !Array.isArray(data) || data.length !== 1) throw new Error("season_context_unavailable");
  const season = data[0];
  if (!season.id || !Number.isInteger(season.ano) || ![2026, 2027].includes(season.ano)
      || season.codigo !== `brasileirao-${season.ano}`) throw new Error("season_context_invalid");
  const standard = await supabase.from("ligas").select("id").eq("temporada_id", season.id)
    .eq("tipo", "standard").eq("status", "ativa").limit(2).abortSignal(AbortSignal.timeout(1500));
  if (standard.error || !Array.isArray(standard.data) || standard.data.length !== 1 || !standard.data[0].id) {
    throw new Error("season_standard_unavailable");
  }
  return Object.freeze({ id: season.id, year: season.ano, leagueId: API_FOOTBALL_LEAGUE_ID,
    standardId: standard.data[0].id, snapshotId: `${COMPETITION_CODE}-${season.ano}` });
}

export async function assertCurrentServerSeason(supabase, context) {
  if (!context) throw new Error("season_context_unavailable");
  const current = await loadServerSeasonContext(supabase);
  if (current.id !== context.id || current.year !== context.year || current.standardId !== context.standardId) {
    throw new Error("season_context_changed");
  }
}

export function assertProviderSeason(observations, context) {
  if (observations.some(item => Number(item?.season) !== context.year
      || Number(item?.competitionProviderId) !== context.leagueId)) throw new Error("provider_season_mismatch");
}

export function validSeasonSnapshot(snapshot, context) {
  return Number(snapshot?.season) === context.year && snapshot?.provider === "api-football"
    && (Number(snapshot?.competitionProviderId) === context.leagueId
      || (snapshot?.competitionProviderId == null && context.year === 2026));
}

export function pendingClassification(context, reason) {
  return { ok: true, availability: "pending", reason, season: String(context.year),
    provider: "api-football", competitionProviderId: context.leagueId, table: [], currentMatchday: null,
    updatedAt: null };
}
