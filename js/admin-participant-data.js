const PAGE_SIZE = 500;
const PARTICIPANT_COLUMNS = 'id,nome,email,celular,time_favorito,ativo,administrador,status,solicitado_em,aprovado_em,criado_em,atualizado_em';

// Reject incomplete results rather than exposing the first page as a directory.
async function readCompletePages(makeQuery, identity) {
  const rows = [], seen = new Set();
  let total = null;
  try {
    for (let from = 0; ; from += PAGE_SIZE) {
      const page = await makeQuery().range(from, from + PAGE_SIZE - 1);
      if (page.error || !Array.isArray(page.data) || !Number.isSafeInteger(page.count) || page.count < 0)
        throw new Error('Invalid page');
      if (total === null) total = page.count;
      if (page.count !== total || page.data.length !== Math.min(PAGE_SIZE, Math.max(0, total - from)))
        throw new Error('Incomplete or changed directory');
      for (const row of page.data) {
        const key = identity(row);
        if (!key || seen.has(key)) throw new Error('Invalid or repeated entry');
        seen.add(key); rows.push(row);
      }
      if (rows.length === total) return { data: rows, error: null };
    }
  } catch (_) {
    // Never pass provider messages or participant information to UI/logs.
    return { data: null, error: new Error('Não foi possível carregar a lista completa de participantes e designações. Atualize os dados na ADM e tente novamente.') };
  }
}

export function loadAuthorizedParticipants({ supabase }) {
  return readCompletePages(() => supabase.from('participantes_autorizados')
    .select(PARTICIPANT_COLUMNS, { count: 'exact' })
    .order('nome', { ascending: true }).order('id', { ascending: true }),
  row => typeof row?.id === 'string' && row.id ? row.id : null);
}

export async function loadLeagueAssignments({ supabase, isAdmin = false }) {
  if (!isAdmin) return { data: [], error: null };
  return readCompletePages(() => supabase.rpc('listar_designacoes_participantes', {}, { count: 'exact' })
    .order('participante_autorizado_id', { ascending: true })
    .order('liga_id', { ascending: true, nullsFirst: true }), row => {
    if (typeof row?.participante_autorizado_id !== 'string' || !row.participante_autorizado_id
      || (row.liga_id !== null && (typeof row.liga_id !== 'string' || !row.liga_id))) return null;
    return JSON.stringify([row.participante_autorizado_id, row.liga_id]);
  });
}
