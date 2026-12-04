import { loadServerSeasonContext, assertCurrentServerSeason } from "./_season-context.mjs";
import { syncGames } from "./_sync-shared.mjs";
import { serviceClient, isMissingTableError, safeErrorMessage } from "./_api-helpers.mjs";
import { MAX_API_CALLS_PER_SYNC, MAINTENANCE_INTERVAL_MS } from "./_constants.mjs";
import { SPORTS_DATA_PROVIDER } from "./_sports-data-provider.mjs";
import { runAutomaticRoundPush } from "./_automatic-round-push.mjs";

const TERMINAL_STATUSES = new Set(["encerrado", "adiado", "cancelado"]);

export function selectNearbyMatchIds(games = []) {
  return [...new Set((Array.isArray(games) ? games : [])
    .filter((game) => !TERMINAL_STATUSES.has(String(game?.status || "").toLowerCase()))
    .map((game) => Number(game?.id_jogo))
    .filter((id) => Number.isInteger(id) && id > 0))];
}

export async function shouldSynchronize(supabase, seasonContext) {
  const now = Date.now();
  const windowStart = new Date(now - 4 * 60 * 60 * 1000).toISOString();
  const windowEnd = new Date(now + 90 * 60 * 1000).toISOString();

  const { data: nearby, error: gamesError } = await supabase
    .from("jogos")
    .select("id_jogo,status,inicio").eq("temporada", seasonContext.year)
    .gte("inicio", windowStart)
    .lte("inicio", windowEnd);
  if (gamesError) throw gamesError;
  const matchIds = selectNearbyMatchIds(nearby);
  if (matchIds.length) return { run: true, reason: "janela_de_jogo", mode: "live", matchIds };

  const { data: logs, error: logError } = await supabase
    .from("api_sync_log")
    .select("criado_em")
    .eq("sucesso", true).eq("detalhes->>season", String(seasonContext.year)).eq("detalhes->>provider", SPORTS_DATA_PROVIDER)
    .order("criado_em", { ascending: false })
    .limit(1);

  if (logError) {
    if (isMissingTableError(logError)) return { run: true, reason: "log_ainda_nao_configurado" };
    throw logError;
  }
  const last = logs?.[0]?.criado_em ? new Date(logs[0].criado_em).getTime() : 0;
  return { run: !last || now - last >= MAINTENANCE_INTERVAL_MS, reason: "manutencao_6h", mode: "full", matchIds: [] };
}

async function runSynchronization({seasonContext} = {}) {
  try {
    const decision = await shouldSynchronize(serviceClient(), seasonContext);
    if (!decision.run) {
      console.log("Sincronização ignorada: fora da janela de jogos e manutenção ainda recente.");
      return;
    }
    const result = await syncGames({
      trigger: `agendado:${decision.reason}`,
      seasonContext,
      maxApiCalls: MAX_API_CALLS_PER_SYNC,
      matchIds: decision.matchIds,
    });
    console.log("Sincronização concluída:", result);
  } catch (error) {
    console.error("Falha na sincronização:", error);
    try {
      const supabase = serviceClient();
      await assertCurrentServerSeason(supabase, seasonContext);
      const { error: logError } = await supabase.from("api_sync_log").insert({
        origem: "agendado",
        sucesso: false,
        erro: safeErrorMessage(error),
        detalhes: { provider: SPORTS_DATA_PROVIDER, season: seasonContext.year },
      });
      if (logError && !isMissingTableError(logError)) console.warn(logError.message);
    } catch (_) {}
    throw error;
  }
}

// A verificação de push independe do retorno antecipado e de falhas da API esportiva.
export async function runScheduledTasks({synchronize=runSynchronization,notify=runAutomaticRoundPush,clock=Date.now,deploymentContext,loadContext=()=>loadServerSeasonContext(serviceClient())}={}){
  const now=clock();
  const seasonContext=await loadContext();
  try{
    await synchronize({seasonContext});
  }finally{
    try{
      // Reserva tempo para o lote de push dentro dos 30s da função agendada.
      const result=clock()-now<18000?await notify({now,deploymentContext,seasonContext}):null;
      if(result?.enabled) console.log("Notificações automáticas:",result);
    }catch(_){
      console.warn("Notificações automáticas não processadas; nova verificação na próxima janela.");
    }
  }
}

export default async (_request,context) => runScheduledTasks({deploymentContext:context?.deploy?.context});
