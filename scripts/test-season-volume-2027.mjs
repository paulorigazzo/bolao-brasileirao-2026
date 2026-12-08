import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { performance } from 'node:perf_hooks';
import { createClient } from '@supabase/supabase-js';
import { seasonVolumeFixture, pagedFixture } from './fixtures/season-volume-2027.mjs';
import { loadLeaguePublicPicks } from '../js/league-public-picks.js';
import { loadAdminPickProgress } from '../js/admin-pick-progress.js';
import { loadAuthorizedParticipants, loadLeagueAssignments } from '../js/admin-participant-data.js';
import { administrativeRows, administrativeClient } from './fixtures/admin-participant-data.mjs';
import { createLeagueRequestGate } from '../js/league-context.js';
import { analyzeRankingHistory, classifyStatisticsGames, analyzeRoundPerformance, analyzeAdvancedStatistics } from '../js/statistics-engine.js';
import { buildFriendlyRankingsModel } from '../js/friendly-rankings-engine.js';
import { buildParticipantDuelModel } from '../js/participant-duel-engine.js';
import { readNotificationPages, buildAdminNotifications } from '../netlify/functions/_admin-notifications.mjs';
import { runAdminConsolidations } from '../netlify/functions/_admin-push-consolidation.mjs';
import { runAutomaticRoundPush, pushFailureResult } from '../netlify/functions/_automatic-round-push.mjs';
import { loadAdminNotifications } from '../netlify/functions/acompanhamento-notificacoes.mjs';
import { createSeasonTestDatabase } from './season-service-fixture.mjs';

// No external endpoint, credential, clock-dependent fixture or real transport.
globalThis.fetch = async () => { throw new Error('Network forbidden in volume validation'); };
const source = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8');
const f = seasonVolumeFixture();
const scoring = vm.createContext({ normalizeTeamKey: x => String(x || '').toLowerCase() });
vm.runInContext(source.slice(source.indexOf('function isFinished('), source.indexOf('function gameStatusDisplay('))
  + source.slice(source.indexOf('function calculatePredictionPoints('), source.indexOf('function resultPanel(')), scoring);
const isScorableGame = game => scoring.isScorableGame(game);
const pointsForPick = (pick, game) => scoring.points(pick, game);
const status = game => ({ key: isScorableGame(game) ? 'finished' : 'future' });
const results = [];
const selectedCase = process.argv.find(x=>x.startsWith('--case='))?.slice(7);
if(selectedCase&&!/^V0[1-9]$/.test(selectedCase))throw Error('Invalid case selector');
async function check(id, task) {
  if(selectedCase&&!id.startsWith(selectedCase))return;
  const start = performance.now();
  try { await task(); results.push({ id, result: 'PASS', ms: Math.round(performance.now() - start) }); }
  catch (error) { results.push({ id, result: 'FAIL', ms: Math.round(performance.now() - start), reason: error.message }); }
  console.log(`${results.at(-1).result}: ${id} (${results.at(-1).ms} ms)`);
}
let loaded;
await check('V01 oracle, 30/380/11400 and 23 complete pages', async () => {
  assert.equal(f.picks.length, 11400);
  assert.deepEqual([...new Set(f.oracle.map(x => x.points))].sort((a,b) => a-b), [0,1,3,5,10]);
  const calls = [];
  loaded = await loadLeaguePublicPicks({ supabase: pagedFixture(f.picks, { callLog: calls }), leagueId: 'synthetic-standard' });
  assert.equal(loaded.error, null); assert.deepEqual(loaded.data, f.picks); assert.equal(calls.length, 23);
  for (const [i, pick] of loaded.data.entries()) assert.equal(pointsForPick(pick, f.games[pick.id_jogo - 1]), f.oracle[i].points);
  let requests=0;
  const sdk=createClient('https://synthetic.invalid','synthetic-key',{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:async(input,init)=>{
    const url=new URL(input);assert.equal(url.hostname,'synthetic.invalid');
    const from=Number(url.searchParams.get('offset')||0),limit=Number(url.searchParams.get('limit')||1000);
    assert.equal(limit,500);assert.match(new Headers(init.headers).get('prefer'),/count=exact/);
    requests++;
    return new Response(JSON.stringify(f.picks.slice(from,from+limit)),{status:200,headers:{'content-type':'application/json','content-range':`${from}-${Math.min(from+limit,11400)-1}/11400`}});
  }}});
  const sdkResult=await loadLeaguePublicPicks({supabase:sdk,leagueId:'synthetic-standard'});
  assert.equal(sdkResult.error,null);assert.deepEqual(sdkResult.data,f.picks);assert.equal(requests,23);
});
await check('V02 rankings at all 38 rounds and every participant statistics', () => {
  const history = analyzeRankingHistory({ games: f.games, picks: loaded.data, participantNames: f.participants.map(x => x.nome),
    selectedParticipant: f.participants[0].nome, isScorableGame, pointsForPick });
  assert.equal(history.rounds.length, 38);
  for (let r = 1; r <= 38; r++) {
    const expected = f.expectedRounds.map(p => ({ name: p.nome,
      total: p.rounds.slice(0, r).reduce((n,x) => n+x.points,0), exact: p.rounds.slice(0,r).reduce((n,x)=>n+x.exact,0), scored: r*10 }))
      .sort((a,b)=>b.total-a.total || b.exact-a.exact || a.name.localeCompare(b.name));
    assert.deepEqual(history.rounds[r-1].ranking, expected.map((x,i)=>({...x,position:i+1})));
  }
  for (const p of f.expectedRounds) {
    const picks = loaded.data.filter(x=>x.user_id===p.user_id);
    const classified = classifyStatisticsGames({ games:f.games,picks,isScorableGame,isLocked:()=>true,gameStatusDisplay:status });
    assert.equal(classified.metrics.completedWithPick,380); assert.equal(classified.metrics.participationRate,100);
    const rounds = analyzeRoundPerformance({ entries: classified.groups.completedWithPick, pointsForEntry: e=>pointsForPick(e.pick,e.game) });
    assert.deepEqual(rounds.rounds.map(x=>[x.round,x.points,x.exact,x.hits]),p.rounds.map(x=>[x.round,x.points,x.exact,x.hits]));
    const advanced = analyzeAdvancedStatistics({ entries:classified.groups.completedWithPick,rounds:rounds.rounds,
      ranking:history.rounds.at(-1).ranking,selectedParticipant:p.nome,pointsForEntry:e=>pointsForPick(e.pick,e.game) });
    assert.deepEqual(advanced.totals,{ total:p.rounds.reduce((n,x)=>n+x.points,0),exact:p.rounds.reduce((n,x)=>n+x.exact,0),
      hits:p.rounds.reduce((n,x)=>n+x.hits,0),evaluated:380 });
  }
  const truncated = analyzeRankingHistory({ games:f.games,picks:loaded.data.slice(0,1000),isScorableGame,pointsForPick });
  assert.notDeepEqual(truncated.rounds.at(-1).ranking,history.rounds.at(-1).ranking,'oracle must detect the old truncation');
});
await check('V03 parallel rankings and 29 duels covering all 30 members', () => {
  const friendly=buildFriendlyRankingsModel({ ...f,picks:loaded.data,currentParticipant:f.participants[0],isScorableGame,pointsForPick });
  assert.equal(friendly.efficiency.ranking.length,30); assert.equal(friendly.records.ranking.length,30);
  for (const p of f.expectedRounds) {
    const efficiency=friendly.efficiency.ranking.find(x=>x.id===p.user_id), hot=friendly.hot.ranking.find(x=>x.id===p.user_id);
    assert.equal(efficiency.evaluated,380); assert.equal(efficiency.points,p.rounds.reduce((n,x)=>n+x.points,0));
    assert.deepEqual(hot.rounds,[36,37,38]); assert.equal(hot.points,p.rounds.slice(-3).reduce((n,x)=>n+x.points,0));
    const best=[...p.rounds].sort((a,b)=>b.points-a.points||b.exact-a.exact||b.five-a.five||b.three-a.three||b.round-a.round)[0];
    const record=friendly.records.ranking.find(x=>x.id===p.user_id);
    assert.equal(record.points,best.points);assert.equal(record.round,best.round);assert.equal(record.exact,best.exact);
  }
  for(let i=1;i<30;i++){
    const duel=buildParticipantDuelModel({games:f.games,picks:loaded.data,currentParticipant:f.participants[0],opponent:f.participants[i],
      isScorableGame,gameStatusDisplay:status,pointsForPick});
    assert.equal(duel.comparableRounds,38);
    assert.deepEqual(duel.rounds.map(x=>[x.current,x.opponent,x.currentExact,x.opponentExact]),
      f.expectedRounds[0].rounds.map((x,r)=>[x.points,f.expectedRounds[i].rounds[r].points,x.exact,f.expectedRounds[i].rounds[r].exact]));
  }
});
await check('V04 boundaries, incomplete/error/duplicate/count change pages, league cancellation', async()=>{
  for(const size of [0,1,499,500,501,999,1000,1001,11400]){
    const rows=f.picks.slice(0,size);
    const value=await loadLeaguePublicPicks({supabase:pagedFixture(rows),leagueId:'synthetic'});
    assert.equal(value.error,null);assert.deepEqual(value.data,rows);
  }
  for(const change of [p=>({...p,error:Error('simulated')}),p=>({...p,data:[]}),p=>({...p,count:p.count+1}),
    p=>({...p,data:[f.picks[0],...p.data.slice(1)]}),p=>({...p,data:p.data.slice(0,20)})]){
    const value=await loadLeaguePublicPicks({supabase:pagedFixture(f.picks,{alter:(p,n)=>n===12?change(p):p}),leagueId:'synthetic'});
    assert.equal(value.data,null);assert.ok(value.error);
  }
  const gate=createLeagueRequestGate();gate.issue();const isCurrent=gate.capture();
  const value=await loadLeaguePublicPicks({supabase:pagedFixture(f.picks,{alter:(p,n)=>{if(n===12)gate.issue();return p;}}),leagueId:'synthetic',isCurrent});
  assert.equal(value.cancelled,true);assert.equal(value.data,null);
});
await check('V05 full administrative progress and 34-game backlog', async()=>{
  for(const count of [34,380]){
    const value=await loadAdminPickProgress({supabase:pagedFixture(f.picks),isAdmin:true,gameIds:f.games.slice(0,count).map(x=>x.id_jogo)});
    assert.equal(value.error,null);assert.equal(value.data.length,count*30);
    for(const p of f.participants)assert.equal(value.data.filter(x=>x.user_id===p.user_id).length,count);
  }
});
await check('V06 designation/registration completeness at 999/1000/1001/1140 (real loadData)', async()=>{
  const start=source.indexOf('async function loadData('),end=source.indexOf('function renderSyncStatus(',start);
  assert.ok(start>0&&end>start);
  const incomplete=[];
  for(const count of [999,1000,1001,1140]){
    const fixture=administrativeClient(administrativeRows(count)),warnings=[];
    const sb={from(name){if(name==='participantes_autorizados')return fixture.client.from(name);
      return {select(){return this;},eq(){return this;},order(){return this;},then(resolve){return Promise.resolve({data:[],error:null}).then(resolve);}};},
      rpc(name,...args){if(name==='listar_designacoes_participantes')return fixture.client.rpc(name,...args);
        return Promise.resolve({data:name==='obter_limite_participantes_ativos'?30:[],error:null});}};
    const ctx=vm.createContext({sb,state:{user:{id:'synthetic-admin'}},document:{},loadSeasonContext:async()=>({ano:2027,temporada_id:'synthetic'}),
      applySeasonPresentation(){},loadPickDrafts(){},currentRoundNumber:()=>1,legacyPendingRounds:()=>[],adminRoundGameIds:()=>[],isAdminUser:()=>true,
      loadAdminPickProgress:async()=>({data:[],error:null}),loadAuthorizedParticipants,loadLeagueAssignments,
      loadAdminCommunicationStatus:async()=>({}),showMatchDetailsStatus(){},leaguesForSeason:x=>x,
      GAME_GOAL_EVENTS_PREVIEW:false,chooseActiveLeague:()=>({liga_id:'synthetic-standard'}),COMPETITIVE_READ_MODE:'league',
      loadLeagueContext:async()=>true,renderSyncStatus(){},browserStorage:()=>({}),console:{warn:(...x)=>warnings.push(x)},startupMatchDetails:null});
    assert.equal(await vm.runInContext(source.slice(start,end)+';loadData({deferMatchDetails:true})',ctx),true);
    assert.equal(fixture.calls.filter(x=>x.source==='assignments').length,Math.ceil(count/500));
    assert.equal(ctx.state.adminParticipantDataAvailable,true);
    if(ctx.state.leagueAssignments.length!==count||ctx.state.authorizedParticipants.length!==count)
      incomplete.push({expected:count,designations:ctx.state.leagueAssignments.length,registrations:ctx.state.authorizedParticipants.length,warnings:warnings.length});
  }
  assert.equal(incomplete.length,0,`Silent administrative truncation: ${JSON.stringify(incomplete)}`);
});

await check('V07 both notification histories: 6840 jobs, 3420 groups, filters and all display pages',async()=>{
  const rows=[];
  for(let round=1;round<=38;round++)for(const type of ['12h','2h','summary'])for(const p of f.participants)for(let device=0;device<2;device++){
    rows.push({id:`synthetic-${rows.length}`,rodada:round,tipo:type,estado:device?'failed':'sent',tentativas:1,
      subscription_id:`synthetic-device-${p.user_id}-${device}`,subscription:{user_id:p.user_id},
      atualizado_em:'2027-12-01T20:00:00Z',criado_em:'2027-01-01T00:00:00Z'});
  }
  let calls=0;const records=await readNotificationPages(()=>({range:async(start,end)=>{calls++;return {data:rows.slice(start,end+1),error:null};}}));
  assert.equal(records.length,6840);assert.equal(calls,14);
  for(const audience of ['participants','admins']){
    const filters={audience,round:'all',type:'all',status:'all',page:1};
    const make=extra=>buildAdminNotifications({records,profiles:f.participants,games:f.games,filters:{...filters,...extra},season:2027,now:Date.UTC(2027,11,1)});
    let model=make({});assert.equal(model.total,3420);assert.deepEqual(model.summary,{accepted:3420,waiting:0,failed:3420});
    const table=audience==='admins'?'push_consolidados_adm':'push_automaticos';
    const db=createSeasonTestDatabase(2027,{[table]:records.map(x=>({...x,temporada:2027})),jogos:f.games,participantes:f.participants});
    const server=await loadAdminNotifications(db,filters,Date.UTC(2027,11,1));
    assert.equal(server.total,3420);assert.deepEqual(server.summary,model.summary);assert.deepEqual(server.rows,model.rows);
    const all=[];for(let page=1;page<=model.pages;page++)all.push(...make({page}).rows);
    assert.equal(all.length,3420);assert.equal(new Set(all.map(x=>`${x.participant}:${x.round}:${x.type}`)).size,3420);
    assert.ok(all.every(x=>x.deviceCount===2&&x.counts.sent===1&&x.counts.failed===1));
    assert.equal(make({round:'38',type:'summary',status:'failed'}).total,30);
    assert.equal(make({round:'1',type:'12h',status:'pending'}).total,0);
  }
  await assert.rejects(readNotificationPages(()=>({range:async(start,end)=>start===3000?{error:Error('simulated')}:{data:rows.slice(start,end+1)}})),/indisponível/);
});

await check('V08 all simulated participant and ADM batches drain without repeats',async()=>{
  const queue=f.participants.flatMap(p=>Array.from({length:38},(_,r)=>['12h','2h','summary'].flatMap(tipo=>[0,1].map(d=>({
    id:`job-${p.user_id}-${r}-${tipo}-${d}`,rodada:r+1,tipo})))).flat());
  const adminQueue=Array.from({length:38},(_,r)=>['12h','2h','summary'].flatMap(tipo=>[0,1].map(d=>({id:`admin-${r}-${tipo}-${d}`,rodada:r+1,tipo})))).flat();
  const sent=new Set(),finished=new Set(),adminFinished=new Set();let batches=0;
  // Season reads use the same table contract as the existing tests.
  const {withSeasonTables}=await import('./season-service-fixture.mjs');
  const client=withSeasonTables({async rpc(name,args){
    if(name==='reservar_push_automaticos')return {data:queue.filter(x=>!finished.has(x.id)).slice(0,args.p_limite),error:null};
    if(name==='reservar_consolidados_push_adm')return {data:[],error:null};
    if(name==='obter_conteudo_push_automatico')return {data:{endpoint:`https://push.invalid/${args.p_id}`,p256dh:'synthetic',auth:'synthetic',ttl:600,
      points:45,exact:2,name:'Ficticio',pendingOpenPicks:3,nextCloseAt:'2027-01-01T20:00:00Z'},error:null};
    if(name==='concluir_push_automatico_com_adm'){assert.ok(!finished.has(args.p_id));finished.add(args.p_id);}
    return {data:true,error:null};
  }},2027);
  const send=async subscription=>{assert.ok(!sent.has(subscription.endpoint));sent.add(subscription.endpoint);};
  while(finished.size<queue.length){
    const result=await runAutomaticRoundPush({client,send,worker:'synthetic',season:2027,now:Date.UTC(2027,0,1,20),deploymentContext:'production',env:()=> 'true'});
    assert.equal(result.deferred,0);assert.ok(result.processed>0&&result.processed<=100);batches++;
    assert.ok(batches<=69);
  }
  assert.equal(finished.size,6840);assert.equal(sent.size,6840);assert.equal(batches,69);
  const rpc=async(name,args)=>{
    if(name==='reservar_consolidados_push_adm')return adminQueue.filter(x=>!adminFinished.has(x.id)).slice(0,args.p_limite);
    if(name==='obter_conteudo_consolidado_adm')return {endpoint:`https://push.invalid/${args.p_id}`,p256dh:'synthetic',auth:'synthetic',ttl:600,participants:30,accepted:60,failed:0,attempted:60};
    if(name==='concluir_consolidado_push_adm'){assert.ok(!adminFinished.has(args.p_id));adminFinished.add(args.p_id);return true;}
    throw Error('Unexpected RPC');
  };
  let adminBatches=0;
  while(adminFinished.size<adminQueue.length){const result=await runAdminConsolidations({rpc,send,worker:'synthetic',season:2027,classifyFailure:pushFailureResult});
    assert.equal(result.deferred,0);assert.ok(result.processed>0);adminBatches++;assert.ok(adminBatches<=3);}
  assert.equal(adminFinished.size,228);assert.equal(adminBatches,3);assert.equal(sent.size,7068);
});
await check('V09 actual league entry and automatic refresh: 11400, failure and context switch',async()=>{
  const a=source.indexOf('async function loadLeagueContext('),b=source.indexOf('async function loadLegacyCompetitiveContext(',a);
  const c=source.indexOf('async function refreshLiveScoresSilently()'),d=source.indexOf('function startLiveScoreRefresh()',c);
  assert.ok(a>0&&b>a&&c>0&&d>c);
  for(const refresh of [false,true])for(const mode of ['complete','failure','switch']){
    const gate=createLeagueRequestGate(),previous=[{previous:true}],other=[{otherLeague:true}];let renders=0;
    const state={user:{id:'synthetic'},activeLeague:{liga_id:'synthetic-standard',temporada_id:'season-2027',temporada_ano:2027},
      seasonContext:{temporada_id:'season-2027',ano:2027},leagueContextStatus:'ready',games:f.games,publicPicks:previous,participants:[]};
    const pages=pagedFixture(f.picks,{alter:(p,n)=>{
      if(n===12&&mode==='switch'){gate.issue();state.activeLeague={liga_id:'other'};state.publicPicks=other;}
      return n===12&&mode==='failure'?{...p,error:Error('simulated')}:p;
    }});
    const sb={rpc(name,...args){return name==='obter_palpites_encerrados_liga'?pages.rpc(name,...args):Promise.resolve({data:[],error:null});},
      from(table){return {select(){return this;},eq(){return this;},order(){return this;},then(resolve){return Promise.resolve({data:table==='jogos'?f.games:f.participants,error:null}).then(resolve);}};}};
    const ctx=vm.createContext({state,sb,document:{hidden:false},leagueRequestGate:gate,loadLeaguePublicPicks,resetRoundHighlightsContext(){},
      filterProfilesByMembers:x=>x,persistActiveLeague(){},browserStorage:()=>({}),applyCanonicalParticipantNames(){},renderLeagueContext(){},
      publicPicksRefreshPending:false,liveScoreRefreshInFlight:false,shouldRefreshGamesFromSupabase:()=>true,shouldRefreshGameDetails:()=>false,
      hasNewlyRevealablePublicPicks:()=>true,console:{warn(){}},$:()=>({classList:{contains:()=>true}}),
      renderSyncStatus(){renders++;}});
    vm.runInContext(source.slice(a,b)+source.slice(c,d),ctx);
    if(refresh)await ctx.refreshLiveScoresSilently();
    else if(mode==='failure')await assert.rejects(ctx.loadLeagueContext(state.activeLeague));
    else await ctx.loadLeagueContext(state.activeLeague);
    if(mode==='complete')assert.deepEqual(state.publicPicks,f.picks);
    if(mode==='failure'){assert.deepEqual(state.publicPicks,previous);if(refresh)assert.equal(ctx.publicPicksRefreshPending,true);}
    if(mode==='switch'){assert.deepEqual(state.publicPicks,other);assert.equal(renders,0);}
    if(refresh)assert.equal(ctx.liveScoreRefreshInFlight,false);
  }
});
console.log(JSON.stringify({suite:'season-volume-2027',counts:{participants:30,games:380,picks:11400},results},null,2));
if(results.some(x=>x.result==='FAIL'))process.exitCode=1;
