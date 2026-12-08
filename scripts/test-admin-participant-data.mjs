import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { loadAuthorizedParticipants, loadLeagueAssignments } from '../js/admin-participant-data.js';
import { administrativeRows, administrativeClient } from './fixtures/admin-participant-data.mjs';

for (const size of [0, 1, 499, 500, 501, 999, 1000, 1001, 1140, 11400]) {
  const rows = administrativeRows(size), { client, calls } = administrativeClient(rows);
  const authorized = await loadAuthorizedParticipants({ supabase: client });
  const assigned = await loadLeagueAssignments({ supabase: client, isAdmin: true });
  assert.equal(authorized.error, null); assert.deepEqual(authorized.data, rows.participants);
  assert.equal(assigned.error, null); assert.deepEqual(assigned.data, rows.assignments);
  for (const source of ['participants', 'assignments']) {
    const pages = calls.filter(x => x.source === source);
    assert.equal(pages.length, Math.max(1, Math.ceil(size / 500)));
    pages.forEach((call, i) => {
      assert.equal(call.from, i * 500); assert.equal(call.limit, 500); assert.match(call.count, /count=exact/);
      assert.equal(call.order, source === 'participants' ? 'nome.asc,id.asc' : 'participante_autorizado_id.asc,liga_id.asc.nullsfirst');
    });
  }
}

const rows = administrativeRows(1140);
const sameName = administrativeRows(501).participants.map(p => ({ ...p, nome: 'Mesmo nome ficticio' }));
assert.deepEqual((await loadAuthorizedParticipants({ supabase: administrativeClient({ participants: sameName }).client })).data, sameName);
assert.equal((await loadAuthorizedParticipants({ supabase: { from() { throw Error('SYNTHETIC-PROVIDER-DETAIL'); } } })).data, null);
const changes = [
  p => ({ ...p, error: true }), p => ({ ...p, data: [] }),
  p => ({ ...p, data: p.data.slice(0, 100) }), p => ({ ...p, count: p.count + 1 }),
  p => ({ ...p, count: null }),
  (p, call) => ({ ...p, data: [rows[call.source === 'participants' ? 'participants' : 'assignments'][0], ...p.data.slice(1)] }),
  (p, call) => ({ ...p, data: [{ ...p.data[0], [call.source === 'participants' ? 'id' : 'participante_autorizado_id']: null }, ...p.data.slice(1)] }),
];
for (const source of ['participants', 'assignments']) for (const change of changes) {
  const { client } = administrativeClient({ ...rows, alter: (page, call) => call.source === source && call.from === 500 ? change(page, call) : page });
  const value = source === 'participants' ? await loadAuthorizedParticipants({ supabase: client }) : await loadLeagueAssignments({ supabase: client, isAdmin: true });
  assert.equal(value.data, null); assert.ok(value.error);
  assert.doesNotMatch(value.error.message, /SYNTHETIC|Ficticio|00000000/);
}
const denied = administrativeClient({ alter: p => ({ ...p, error: true }) });
assert.equal((await loadAuthorizedParticipants({ supabase: denied.client })).data, null);
assert.equal((await loadLeagueAssignments({ supabase: denied.client, isAdmin: true })).data, null);
const unprivileged = administrativeClient(rows);
assert.deepEqual(await loadLeagueAssignments({ supabase: unprivileged.client, isAdmin: false }), { data: [], error: null });
assert.equal(unprivileged.calls.length, 0);

// Null league is a valid key. Multiple distinct leagues for one participant
// are not duplicates; the schema enforces uniqueness on this composite key.
const assignments = [rows.assignments[0], ...['league-a', 'league-b'].map(liga_id => ({ ...rows.assignments[0], liga_id, sem_liga: false }))];
assert.deepEqual((await loadLeagueAssignments({ supabase: administrativeClient({ assignments }).client, isAdmin: true })).data, assignments);

const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const dataSource = app.slice(app.indexOf('async function loadData('), app.indexOf('function renderSyncStatus('));
const nodes = new Map();
const node = id => {
  if (!nodes.has(id)) nodes.set(id, { innerHTML: '', textContent: '', dataset: {}, value: '', classList: { toggle() {} } });
  return nodes.get(id);
};
const state = { user: { id: 'synthetic' }, participantLimit: 30, authorizedParticipants: [], leagueAssignments: [] };
const context = vm.createContext({ state, document: {}, $: node, isAdminUser: () => true,
  show(id, visible) { node(id).hidden = !visible; }, setAdminContent(n, html) { n.innerHTML = html; },
  standardRequired: () => true, normalizeBrazilPhone: () => '',
  loadAuthorizedParticipants, loadLeagueAssignments, loadSeasonContext: async () => ({ ano: 2027, temporada_id: 'synthetic' }),
  applySeasonPresentation() {}, loadPickDrafts() {}, currentRoundNumber: () => 1, legacyPendingRounds: () => [], adminRoundGameIds: () => [],
  loadAdminPickProgress: async () => ({ data: [], error: null }), loadAdminCommunicationStatus: async () => ({}),
  showMatchDetailsStatus() {}, leaguesForSeason: x => x, GAME_GOAL_EVENTS_PREVIEW: false,
  chooseActiveLeague: () => null, browserStorage: () => ({}), console: { warn() {} },
});
vm.runInContext(dataSource + app.slice(app.indexOf('function renderAdminParticipants('), app.indexOf('function renderParticipantLeagueApproval(')), context);
for (const failSource of [null, 'participants', 'assignments', null]) {
  const fixture = administrativeClient({ ...rows, alter: (page, call) => call.source === failSource && call.from === 500 ? { ...page, error: true } : page });
  context.sb = { rpc(name, ...args) { return name === 'listar_designacoes_participantes' ? fixture.client.rpc(name, ...args)
    : Promise.resolve({ data: name === 'obter_limite_participantes_ativos' ? 30 : [], error: null }); },
    from(name) { if (name === 'participantes_autorizados') return fixture.client.from(name);
      return { select() { return this; }, eq() { return this; }, order() { return this; }, then(resolve) { return Promise.resolve({ data: [], error: null }).then(resolve); } }; } };
  await context.loadData({ deferMatchDetails: true });
  assert.equal(state.adminParticipantDataAvailable, !failSource);
  if (failSource) {
    assert.equal(failSource === 'participants' ? state.authorizedParticipants.length : state.leagueAssignments.length, 0);
    context.renderAdminParticipants();
    assert.match(node('adminParticipantsList').innerHTML, /lista completa/);
    assert.doesNotMatch(node('adminParticipantsList').innerHTML, /data-participant-|Ficticio|Nenhum participante/);
    assert.equal(node('adminParticipantsCount').textContent, 'Participantes indisponíveis');
    assert.equal(node('adminPendingRequestsBadge').hidden, true);
  } else { assert.equal(state.authorizedParticipants.length, 1140); assert.equal(state.leagueAssignments.length, 1140); }
}
// Valid empty directory after recovery differs from an unavailable directory.
state.authorizedParticipants = []; state.leagueAssignments = [];
context.renderAdminParticipants();
assert.match(node('adminParticipantsList').innerHTML, /Nenhum participante cadastrado/);
assert.doesNotMatch(node('adminParticipantsCount').textContent, /indispon/i);
console.log('Listagens ADM: SDK real, 11.400 registros, paginação, fronteiras, negativas, perfis, indisponibilidade e recuperação aprovados.');
