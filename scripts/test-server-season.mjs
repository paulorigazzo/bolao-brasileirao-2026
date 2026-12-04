import {createSeasonTestDatabase as database} from "./season-service-fixture.mjs";
import assert from "node:assert/strict";
import fixture from "../fixtures/api-football/fixture-1492340.sanitized.json" with { type: "json" };
import standings from "../fixtures/api-football/standings-brasileirao.synthetic.json" with { type: "json" };
import { loadServerSeasonContext } from "../netlify/functions/_season-context.mjs";
import { syncApiFootballGames, apiFootballClassification } from "../netlify/functions/_api-football-official.mjs";
import { normalizeApiFootballFixtureEnvelope } from "../src/sports-data/api-football-adapter.mjs";
import { createClassificationHandler } from "../netlify/functions/classificacao-brasileirao.mjs";
import { createDiagnosticHandler } from "../netlify/functions/diagnostico-sistema.mjs";
import { runScheduledTasks, shouldSynchronize } from "../netlify/functions/sincronizar-jogos-agendado.mjs";
import { runAutomaticRoundPush } from "../netlify/functions/_automatic-round-push.mjs";
import { loadAdminNotifications } from "../netlify/functions/acompanhamento-notificacoes.mjs";
import { notificationFilters } from "../netlify/functions/_admin-notifications.mjs";


function payload(year, round = 1) {
  const p = structuredClone(fixture); p.response[0].league.season = year;
  p.response[0].league.round = `Regular Season - ${round}`; return p;
}
function canonical(year, id = 1) {
  const raw = fixture.response[0];
  return { temporada: year, id_jogo: id, rodada: 1, status: "em_andamento", inicio: "2027-04-01T21:00:00Z",
    api_football_id: raw.fixture.id, api_football_time_casa_id: raw.teams.home.id,
    api_football_time_fora_id: raw.teams.away.id, time_casa: "Casa", time_fora: "Fora" };
}
const response = p => ({ response: { status: 200, ok: true, headers: new Headers() }, payload: p });

for (const year of [2026,2027]) {
  const db = database(year, { jogos: [canonical(year),canonical(year === 2026 ? 2027 : 2026,2)] });
  const paths = [];
  const report = await syncApiFootballGames({ supabase: db, requestImpl: async path => { paths.push(path); return response(payload(year)); } });
  assert.equal(report.season,year); assert.equal(report.imported,1);
  assert(paths[0].includes(`season=${year}`));
  assert.equal(db.writes.find(([t])=>t==="jogos")[1][0].temporada,year);
  assert.equal(db.writes.find(([t])=>t==="api_sync_log")[1].detalhes.season,year);
  assert(db.calls.find(c=>c.table==="jogos").filters.some(([,k,v])=>k==="temporada"&&v===year));
  for (const round of [1,38]) assert.equal(normalizeApiFootballFixtureEnvelope(payload(year,round)).game.roundNumber,round);
}
for (const round of [0,39]) assert.equal(normalizeApiFootballFixtureEnvelope(payload(2027,round)).game.roundNumber,null);
const unknown = payload(2027); unknown.response[0].league.round="Final";
assert.equal(normalizeApiFootballFixtureEnvelope(unknown).game.roundNumber,null);
assert.equal(normalizeApiFootballFixtureEnvelope(payload(2028)).game.roundNumber,null);

for (const overrides of [{temporadas:[]},{temporadas:[{id:"x"},{id:"y"}]},{ligas:[]},
  {temporadas:[{id:"s",ano:2027,codigo:"outra-2027"}]},
  {ligas:[{id:"a",temporada_id:"s2027",tipo:"standard",status:"ativa"},{id:"b",temporada_id:"s2027",tipo:"standard",status:"ativa"}]}]) {
  const db = database(2027,overrides); let external=0,sent=0;
  await assert.rejects(syncApiFootballGames({supabase:db,requestImpl:async()=>{external++;}}),/season_/);
  await assert.rejects(runAutomaticRoundPush({client:db,now:Date.parse("2027-04-01T21:00:00Z"),
    env:()=>"true",deploymentContext:"production",send:async()=>{sent++;}}),/season_/);
  assert.equal(external,0);assert.equal(sent,0);assert.equal(db.writes.length,0);assert.equal(db.rpcCalls.length,0);
}
for (const mutate of [p=>p.response[0].league.season=2026,p=>p.response[0].league.id=999,
  p=>p.response[0].teams.home.id=999,p=>p.response[0].fixture.id=999]) {
  const db=database(2027,{jogos:[canonical(2027)]}),bad=payload(2027); mutate(bad);
  await assert.rejects(syncApiFootballGames({supabase:db,requestImpl:async()=>response(bad)}));
  assert.equal(db.writes.length,0,"resposta incompatível não escreve jogos ou projeções");
}
const empty=database(); let external=0;
assert.equal((await syncApiFootballGames({supabase:empty,requestImpl:async()=>{external++;}})).imported,0);
assert.equal(external,0);
const changed=database(2027,{jogos:[canonical(2027)]});
await assert.rejects(syncApiFootballGames({supabase:changed,requestImpl:async()=>{
  changed.rows.temporadas[0].status="encerrada"; return response(payload(2027));
}}),/season_/);assert.equal(changed.writes.length,0);

const cache={id:"BSA-2027:api-football",payload:{ok:true,season:"2026",provider:"api-football",table:[]}};
const cacheDb=database(2027,{classificacao_cache:[cache],jogos:Array.from({length:20},(_,i)=>({temporada:2027,time_casa:`Clube ${i+1}`,api_football_time_casa_id:i+1}))});
const handler=createClassificationHandler({client:()=>cacheDb,fetchImpl:async()=>{throw Error("unavailable");}});
assert.equal((await handler(new Request("https://example.test/"))).status,500);
assert.equal(cacheDb.writes.length,0);
const context=await loadServerSeasonContext(database());
for (const year of [2026,2027]) {
  const standing=structuredClone(standings); standing.response[0].league.season=year;
  const table=standing.response[0].league.standings[0];
  const games=table.map((row,index)=>({temporada:year,id_jogo:index+1,
    time_casa:`Clube ${row.team.id}`,api_football_time_casa_id:row.team.id}));
  const db=database(year,{jogos:games});
  process.env.API_FOOTBALL_KEY="synthetic-test-key";
  const live=createClassificationHandler({client:()=>db,fetchImpl:async url=>{
    assert(url.endsWith(`season=${year}`));
    return {status:200,headers:new Headers(),json:async()=>standing};
  }});
  const result=await live(new Request("https://example.test/"));
  assert.equal(result.status,200);
  const body=await result.json();assert.equal(body.season,String(year));
  assert.equal(body.table.length,20);assert.equal(body.table[0].team,`Clube ${table[0].team.id}`);
  const saved=db.writes.find(([t])=>t==="classificacao_cache")[1];
  assert.equal(saved.id,`BSA-${year}:api-football`);
  db.rows.classificacao_cache=[saved];
  const fallback=createClassificationHandler({client:()=>db,fetchImpl:async()=>{throw Error("offline");}});
  const cached=await fallback(new Request("https://example.test/"));
  assert.equal(cached.status,200);assert.equal((await cached.json()).source,"cache");
  db.rows.classificacao_cache=[{...saved,payload:{...saved.payload,competitionProviderId:999}}];
  assert.equal((await fallback(new Request("https://example.test/"))).status,500);
}
const badStanding=structuredClone(standings);badStanding.response[0].league.season=2026;
process.env.API_FOOTBALL_KEY="synthetic-test-key";
await assert.rejects(apiFootballClassification([],async()=>({status:200,headers:new Headers(),json:async()=>badStanding}),context),/provider_season_mismatch/);
delete process.env.API_FOOTBALL_KEY;
const mismatchPush=database();
await assert.rejects(runAutomaticRoundPush({client:mismatchPush,season:2026,
  now:Date.parse("2027-04-01T21:00:00Z"),env:()=>"true",deploymentContext:"production",send:async()=>{}}),/season_context_changed/);
assert.equal(mismatchPush.rpcCalls.length,0);

const logs=[{criado_em:new Date().toISOString(),sucesso:true,detalhes:{provider:"api-football",season:2026}}];
const schedulerDb=database(2027,{api_sync_log:logs});
const decision=await shouldSynchronize(schedulerDb,await loadServerSeasonContext(schedulerDb));
assert.equal(decision.run,true,"sucesso de 2026 não adia manutenção de 2027");
let actions=0;
await assert.rejects(runScheduledTasks({loadContext:async()=>{throw Error("season_context_unavailable");},
  synchronize:async()=>{actions++;},notify:async()=>{actions++;}}));assert.equal(actions,0);
const pushDb=database();
await runAutomaticRoundPush({client:pushDb,now:Date.parse("2027-04-01T21:00:00Z"),env:()=>"true",deploymentContext:"production",send:async()=>{throw Error("no send");}});
assert(pushDb.rpcCalls.filter(([,a])=>a.p_temporada!==undefined).every(([,a])=>a.p_temporada===2027));
const notificationDb=database();
await loadAdminNotifications(notificationDb,notificationFilters(new URLSearchParams()));
for(const table of ["push_automaticos","jogos"]) assert(notificationDb.calls.find(c=>c.table===table).filters.some(([,k,v])=>k==="temporada"&&v===2027));
const diagnosticDb=database(2027,{api_sync_log:logs,classificacao_cache:[{id:"BSA-2026:api-football",payload:cache.payload}]});
const diagnostic=createDiagnosticHandler({authorize:async()=>({ok:true,supabase:diagnosticDb}),probe:async()=>({ok:true,clubs:20,failures:[]})});
const diagnosticResult=await (await diagnostic(new Request("https://example.test/"))).json();
assert.equal(diagnosticResult.season,2027);assert.equal(diagnosticResult.services.apiFootball.status,"unknown");
assert.equal(diagnosticResult.cache.lookup,"not-found");
assert(diagnosticDb.calls.filter(c=>c.table==="classificacao_cache").every(c=>c.filters.some(([,k,v])=>k==="id"&&v==="BSA-2027:api-football")));
console.log("Servidor anual: 2026/2027, contexto inválido, isolamento de respostas/cache/logs, rodada inicial, calendário vazio, agendamento e push aprovados.");
