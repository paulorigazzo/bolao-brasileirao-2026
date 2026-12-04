import { jsonResponse, serviceClient, isMissingTableError, methodNotAllowed, errorResponse } from "./_api-helpers.mjs";
import { loadServerSeasonContext, assertCurrentServerSeason, validSeasonSnapshot, pendingClassification } from "./_season-context.mjs";
import { providerClassificationSnapshotId } from "./_sports-data-provider.mjs";
import { apiFootballClassification } from "./_api-football-official.mjs";
import { canonicalizeApiFootballClassificationResult, buildApiFootballCanonicalTeamCatalog } from "../../src/sports-data/api-football-team-catalog.mjs";

async function readSnapshot(supabase, snapshotId) {
  const { data, error } = await supabase.from("classificacao_cache").select("payload,atualizado_em").eq("id", snapshotId).maybeSingle();
  if (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
  return data?.payload ? { ...data.payload, source: "cache", cachedAt: data.atualizado_em } : null;
}

export function createClassificationHandler({ client = serviceClient, fetchImpl = fetch } = {}) {
return async (request) => {
  if (request.method !== "GET") return methodNotAllowed("GET");
  const supabase = client();
  let seasonContext;
  let snapshotId;
  let canonicalGames = null;
  try {
    seasonContext = await loadServerSeasonContext(supabase);
    snapshotId = providerClassificationSnapshotId(seasonContext.snapshotId);
    const { data, error: canonicalError } = await supabase.from("jogos").select("time_casa,time_fora,api_football_time_casa_id,api_football_time_fora_id").eq("temporada", seasonContext.year);
    if (canonicalError) throw canonicalError;
    canonicalGames = data || [];
    if (seasonContext.year === 2027) {
      const clubs = buildApiFootballCanonicalTeamCatalog(canonicalGames).size;
      if (clubs < 20) {
        await assertCurrentServerSeason(supabase, seasonContext);
        return jsonResponse(pendingClassification(seasonContext, canonicalGames.length ? "catalog_incomplete" : "calendar_pending"),
          200, { "cache-control": "no-store" });
      }
    }
    const classification = await apiFootballClassification(canonicalGames, fetchImpl, seasonContext);
    await assertCurrentServerSeason(supabase, seasonContext);
    const { error: cacheError } = await supabase.from("classificacao_cache").upsert({
      id: classification.id, payload: classification.result, atualizado_em: classification.result.updatedAt,
    }, { onConflict: "id" });
    if (cacheError && !isMissingTableError(cacheError)) console.warn("Falha ao salvar cache da classificação:", cacheError.message);
    return jsonResponse({ ...classification.result, availability: "available" }, 200, { "cache-control": "public, max-age=300, s-maxage=300" });
  } catch (error) {
    try {
      if (!seasonContext) throw error;
      const snapshot = await readSnapshot(supabase, snapshotId);
      if (snapshot && validSeasonSnapshot(snapshot, seasonContext)) {
        await assertCurrentServerSeason(supabase, seasonContext);
        const safeSnapshot = canonicalizeApiFootballClassificationResult(snapshot, canonicalGames || []);
        return jsonResponse({ ...safeSnapshot, ok: true, availability: "available", warning: "API indisponível; exibindo a última classificação salva." }, 200, {
          "cache-control": "public, max-age=60, s-maxage=60", "x-bolao-fallback": "classification-cache",
        });
      }
    } catch (cacheError) {
      console.warn("Falha ao ler cache da classificação:", cacheError);
    }
    if (seasonContext && error.code === "classification_pending") {
      try {
        await assertCurrentServerSeason(supabase, seasonContext);
        return jsonResponse(pendingClassification(seasonContext, "classification_pending"), 200, { "cache-control": "no-store" });
      } catch (contextError) { return errorResponse(contextError, 503); }
    }
    return errorResponse(error, 500);
  }
};

}
export default createClassificationHandler();
