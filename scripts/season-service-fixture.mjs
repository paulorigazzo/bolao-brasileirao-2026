// Synthetic context for existing regression clients; no network or credentials.
export function withSeasonTables(client, year = 2026) {
  return { ...client, from(table) {
    if (table !== "temporadas" && table !== "ligas") return client.from(table);
    const data = table === "temporadas"
      ? [{ id: `season-${year}`, ano: year, codigo: `brasileirao-${year}`, status: "ativa" }]
      : [{ id: `standard-${year}` }];
    const q = { select() { return q; }, eq() { return q; }, limit() { return q; },
      abortSignal() { return Promise.resolve({ data, error: null }); } };
    return q;
  } };
}

export function createSeasonTestDatabase(year = 2027, overrides = {}) {
  const rows = { temporadas: [{ id: `s${year}`, ano: year, codigo: `brasileirao-${year}`, status: "ativa" }],
    ligas: [{ id: `l${year}`, temporada_id: `s${year}`, tipo: "standard", status: "ativa" }],
    jogos: [], api_sync_log: [], classificacao_cache: [], push_automaticos: [], participantes: [],
    participantes_autorizados: [], ...overrides };
  const calls = [], writes = [], rpcCalls = [];
  const db = { rows, calls, writes, rpcCalls, async rpc(name, args) {
    rpcCalls.push([name, args]);
    return { data: name === "reservar_push_automaticos" || name === "reservar_consolidados_push_adm" ? [] : null };
  }, from(table) {
    const filters = []; let cap = Infinity, single = false, countOnly = false, ordering;
    const call = { table, filters }; calls.push(call);
    const value = (row, field) => field.includes("->>") ? row[field.split("->>")[0]]?.[field.split("->>")[1]] : row[field];
    function result() {
      let data = (rows[table] || []).filter(row => filters.every(([op, key, expected]) => {
        const actual = value(row, key);
        if (op === "eq") return String(actual) === String(expected);
        if (op === "in") return expected.includes(actual);
        return op === "gte" ? actual >= expected : actual <= expected;
      }));
      if (ordering) data = [...data].sort((a,b) => String(b[ordering]).localeCompare(String(a[ordering])));
      const count = data.length; data = data.slice(0, cap);
      return { data: single ? data[0] || null : countOnly ? null : data, count, error: null };
    }
    const q = { select(_fields, options) { countOnly = options?.head === true; return q; },
      eq(k,v) { filters.push(["eq",k,v]); return q; }, in(k,v) { filters.push(["in",k,v]); return q; },
      gte(k,v) { filters.push(["gte",k,v]); return q; }, lte(k,v) { filters.push(["lte",k,v]); return q; },
      limit(n) { cap = n; return q; }, order(key) { ordering = key; return q; },
      abortSignal() { return q; }, maybeSingle() { single = true; return q; },
      async range(start,end) { const r = result(); return { ...r, data: r.data.slice(start,end+1) }; },
      async upsert(data) { writes.push([table,data]); return { error: null }; },
      async insert(data) { writes.push([table,data]); return { error: null }; },
      then(resolve,reject) { return Promise.resolve(result()).then(resolve,reject); } };
    return q;
  } };
  return db;
}
