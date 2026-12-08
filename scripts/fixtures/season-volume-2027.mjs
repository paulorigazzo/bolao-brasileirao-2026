// Only synthetic identities and results. Expected scores are a fixed oracle,
// independent from the app's implementation of scoring.
const scenarios = [
  { result: [2, 1], predictions: [[2, 1, 10], [3, 2, 5], [4, 0, 3], [1, 2, 1], [0, 3, 0], [0, 0, 0]] },
  { result: [1, 2], predictions: [[1, 2, 10], [2, 3, 5], [0, 4, 3], [2, 1, 1], [3, 0, 0], [0, 0, 0]] },
  { result: [1, 1], predictions: [[1, 1, 10], [0, 0, 5], [2, 1, 0], [1, 2, 0], [2, 2, 5], [1, 1, 10]] },
];

export function seasonVolumeFixture(season = 2027) {
  const participants = Array.from({ length: 30 }, (_, i) => ({
    user_id: `00000000-0000-0000-0000-${String(i + 1).padStart(12, '0')}`,
    nome: `Ficticio ${String(i + 1).padStart(2, '0')}`, ativo: true,
  }));
  const games = Array.from({ length: 380 }, (_, i) => ({
    id_jogo: i + 1, rodada: 1 + Math.floor(i / 10), temporada: season,
    status: 'encerrado', inicio: new Date(Date.UTC(season, 0, 1 + Math.floor(i / 10), 20)).toISOString(),
    time_casa: `Clube ficticio ${i % 20}`, time_fora: `Clube ficticio ${(i + 1) % 20}`,
    gols_casa: scenarios[i % 3].result[0], gols_fora: scenarios[i % 3].result[1],
  }));
  const picks = [], oracle = [];
  for (const [g, game] of games.entries()) for (const [p, participant] of participants.entries()) {
    const scenario = scenarios[g % 3];
    const [home, away, expected] = scenario.predictions[(p * 7 + g * 3 + Math.floor(g / 10) + Math.floor(p / 6)) % 6];
    const pick = { id: picks.length + 1, id_jogo: game.id_jogo, user_id: participant.user_id,
      usuario: participant.nome, gols_casa: home, gols_fora: away };
    picks.push(pick);
    oracle.push({ id: pick.id, user_id: pick.user_id, round: game.rodada,
      points: season === 2026 && expected === 1 ? 0 : expected });
  }
  const expectedRounds = participants.map(participant => ({ ...participant,
    rounds: Array.from({ length: 38 }, (_, r) => {
      const entries = oracle.filter(x => x.user_id === participant.user_id && x.round === r + 1);
      return { round: r + 1, games: entries.length, points: entries.reduce((n, x) => n + x.points, 0),
        exact: entries.filter(x => x.points === 10).length, hits: entries.filter(x => x.points > 0).length,
        five: entries.filter(x => x.points === 5).length, three: entries.filter(x => x.points === 3).length };
    }) }));
  return { participants, games, picks, oracle, expectedRounds };
}

// Simulates the API's per-response cap, including silent truncation if a
// consumer forgets to request ranges. Never makes network requests.
export function pagedFixture(rows, { alter = page => page, callLog = [] } = {}) {
  return {
    rpc(name, args, options) { return query(name, args, options); },
    from(name) { return query(name); },
  };
  function query(name, args, options) {
    let ids = null;
    const q = {
      select(columns, opts) { options = opts; return q; },
      in(column, values) { ids = new Set(values); return q; },
      order() { return q; },
      async range(from, to) {
        const selected = ids ? rows.filter(x => ids.has(x.id_jogo)) : rows;
        callLog.push({ name, args, options, from, to });
        return alter({ data: selected.slice(from, Math.min(to + 1, from + 1000)), count: selected.length, error: null }, callLog.length);
      },
      then(resolve, reject) { return q.range(0, 999).then(resolve, reject); },
    };
    return q;
  }
}
