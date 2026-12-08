import assert from 'node:assert/strict';
import { createClient } from '@supabase/supabase-js';

export function administrativeRows(size) {
  const participants = Array.from({ length: size }, (_, i) => ({
    id: `00000000-0000-0000-0000-${String(i + 1).padStart(12, '0')}`,
    nome: `Ficticio ${String(i + 1).padStart(5, '0')}`, status: 'pending', ativo: false,
  }));
  return { participants, assignments: participants.map(p => ({ participante_autorizado_id: p.id,
    liga_id: null, liga_nome: null, estado: 'aplicada', sem_liga: true })) };
}

// Real SDK, entirely injected HTTP transport; never uses global fetch or secrets.
export function administrativeClient({ participants = [], assignments = [], alter = page => page } = {}) {
  const calls = [];
  const client = createClient('https://directory-fixture.invalid', 'synthetic-key', {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: async (input, init) => {
      const url = new URL(input);
      assert.equal(url.hostname, 'directory-fixture.invalid');
      const assignment = url.pathname === '/rest/v1/rpc/listar_designacoes_participantes';
      assert.ok(assignment || url.pathname === '/rest/v1/participantes_autorizados');
      assert.equal(init.method, assignment ? 'POST' : 'GET');
      const from = Number(url.searchParams.get('offset') || 0), limit = Number(url.searchParams.get('limit') || 1000);
      const rows = assignment ? assignments : participants;
      const call = { source: assignment ? 'assignments' : 'participants', from, limit,
        order: url.searchParams.get('order'), count: new Headers(init.headers).get('prefer') };
      calls.push(call);
      const page = alter({ data: rows.slice(from, from + Math.min(limit, 1000)), count: rows.length }, call);
      if (page.error) return new Response(JSON.stringify({ message: 'SYNTHETIC-PROVIDER-DETAIL' }), { status: 403, headers: { 'content-type': 'application/json' } });
      const headers = { 'content-type': 'application/json' };
      if (page.count !== null) headers['content-range'] = `${from}-${from + page.data.length - 1}/${page.count}`;
      return new Response(JSON.stringify(page.data), { status: 200, headers });
    } },
  });
  return { client, calls };
}
