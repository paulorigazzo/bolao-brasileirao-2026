import { loadServerSeasonContext, assertCurrentServerSeason } from "./_season-context.mjs";
import { syncGames } from "./_sync-shared.mjs";
import { jsonResponse, requireAdmin, serviceClient, isMissingTableError, methodNotAllowed, errorResponse, safeErrorMessage } from "./_api-helpers.mjs";
import { MAX_API_CALLS_PER_SYNC } from "./_constants.mjs";
import { SPORTS_DATA_PROVIDER } from "./_sports-data-provider.mjs";

export default async (request) => {
  if (request.method !== "POST") {
    return methodNotAllowed("POST");
  }

  const admin = await requireAdmin(request);
  if (!admin.ok) return jsonResponse({ ok: false, error: admin.error }, admin.status, { "cache-control": "no-store" });

  let seasonContext;
  try {
    seasonContext = await loadServerSeasonContext(admin.supabase);
    const result = await syncGames({ trigger: `manual:${admin.email}`, maxApiCalls: MAX_API_CALLS_PER_SYNC, seasonContext, supabase: admin.supabase });
    return jsonResponse(result, result.ok ? 200 : 409, { "cache-control": "no-store" });
  } catch (error) {
    try {
      const supabase = serviceClient();
      await assertCurrentServerSeason(supabase, seasonContext);
      const { error: logError } = await supabase.from("api_sync_log").insert({
        origem: `manual:${admin.email}`,
        sucesso: false,
        erro: safeErrorMessage(error),
        detalhes: { provider: SPORTS_DATA_PROVIDER, season: seasonContext.year },
      });
      if (logError && !isMissingTableError(logError)) console.warn(logError.message);
    } catch (_) {}
    return errorResponse(error, error?.status === 429 ? 429 : 500);
  }
};
