// A temporada vem do banco; nunca do relógio, hostname ou preferência local.
export async function loadSeasonContext(supabase) {
  const { data, error } = await supabase.rpc("obter_contexto_temporada");
  if (error) throw new Error("Não foi possível confirmar a temporada operacional.", { cause: error });
  if (Array.isArray(data) && data.length !== 1) throw new Error("Contexto da temporada operacional ambíguo.");
  const context = Array.isArray(data) ? data[0] : data;
  if (!context?.temporada_id || !context?.standard_id || !Number.isInteger(Number(context.ano))
      || Number(context.ano) < 2000 || Number(context.ano) > 2100) {
    throw new Error("Contexto da temporada operacional inválido.");
  }
  return { ...context, ano: Number(context.ano) };
}

export function leaguesForSeason(leagues, context) {
  if (!context?.temporada_id) return [];
  return (leagues || []).filter(league => String(league.temporada_id) === String(context.temporada_id)
    && Number(league.temporada_ano) === context.ano);
}

export function standardRequired(context) { return Number(context?.ano) === 2027; }

export function approvalLeagueIds(selected, context) {
  const ids = [...new Set((selected || []).map(String))];
  if (standardRequired(context)) {
    if (!context.standard_id) throw new Error("Liga Standard indisponível.");
    return [...new Set([...ids, String(context.standard_id)])];
  }
  return ids;
}
