import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { chooseActiveLeague } from '../js/league-context.js';
import { loadSeasonContext, leaguesForSeason, standardRequired, approvalLeagueIds } from '../js/season-context.js';

const context={temporada_id:'season-2027',ano:2027,standard_id:'standard-2027'};
const old={temporada_id:'season-2026',ano:2026,standard_id:'standard-2026'};
assert.deepEqual(await loadSeasonContext({rpc:async name=>{assert.equal(name,'obter_contexto_temporada');return {data:context};}}),context);
assert.deepEqual(leaguesForSeason([{temporada_id:'season-2026',temporada_ano:2026},{temporada_id:'season-2027',temporada_ano:2027}],context),[{temporada_id:'season-2027',temporada_ano:2027}]);
assert.deepEqual(leaguesForSeason([],context),[]);
assert.deepEqual(leaguesForSeason([{temporada_id:'season-2027',temporada_ano:2026}],context),[]);
assert.equal(standardRequired(context),true); assert.equal(standardRequired(old),false);
assert.deepEqual(approvalLeagueIds([],context),['standard-2027']);
assert.deepEqual(approvalLeagueIds(['private','standard-2027','private'],context),['private','standard-2027']);
assert.deepEqual(approvalLeagueIds([],old),[]);
for(const data of [null,{},[context,old], {...context,ano:NaN},{...context,standard_id:null},{...context,ano:2027.5}]) await assert.rejects(loadSeasonContext({rpc:async()=>({data})}));
await assert.rejects(loadSeasonContext({rpc:async()=>({error:new Error('unavailable')})}));
const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
assert.match(app,/\.eq\("temporada",context\.ano\)/);
assert.match(app,/\.eq\("temporada",state\.seasonContext\?\.ano\)/);
assert.match(app,/\.in\("id_jogo",gameIds\)/);
assert.match(app,/state\.leagues=leaguesForSeason\(leagues,context\)/);
assert.match(app,/configureSeasonApproval\("participantApproveWithoutLeague"\)/);
assert.match(app,/configureSeasonApproval\("newParticipantWithoutLeague"\)/);
const currentLeague={liga_id:'standard-2027',liga_tipo:'standard',temporada_id:'season-2027',temporada_ano:2027};
const previousLeague={liga_id:'standard-2026',liga_tipo:'standard',temporada_id:'season-2026',temporada_ano:2026};
let pickReads=0;
const runtime={state:{user:{id:'member'}},loadSeasonContext,leaguesForSeason,chooseActiveLeague,
  COMPETITIVE_READ_MODE:'leagues',GAME_GOAL_EVENTS_PREVIEW:false,
  currentRoundNumber:()=>1,legacyPendingRounds:()=>[],adminRoundGameIds:()=>[],Date,
  isAdminUser:()=>false,loadAdminPickProgress:async()=>({data:[],error:null}),
  loadAuthorizedParticipants:async()=>({data:[],error:null}),loadLeagueAssignments:async()=>({data:[],error:null}),
  loadAdminCommunicationStatus:async()=>null,showMatchDetailsStatus(){},renderSyncStatus(){},
  loadLeagueContext:async league=>{runtime.state.activeLeague=league;},
  localStorage:{getItem:()=>previousLeague.liga_id},browserStorage:()=>({getItem:()=>previousLeague.liga_id}),
  applySeasonPresentation(){},document:{},loadPickDrafts(){},console,
};
runtime.sb={rpc:async name=>({data:name==='obter_contexto_temporada'?context:name==='listar_minhas_ligas'?[previousLeague,currentLeague]:[],error:null}),
  from(table){if(table==='palpites'){pickReads++;throw Error('Não deve consultar palpites com lista vazia');}
    return {select(){return this;},eq(key,value){assert.equal(key,'temporada');assert.equal(value,2027);return this;},order(){return this;},then(resolve){return Promise.resolve({data:[],error:null}).then(resolve);}};
  }};
vm.createContext(runtime);
vm.runInContext(app.slice(app.indexOf('async function loadData('),app.indexOf('function renderSyncStatus(')),runtime);
assert.equal(await runtime.loadData({deferMatchDetails:true}),true);
assert.equal(runtime.state.activeLeague.liga_id,currentLeague.liga_id);
assert.equal(runtime.state.games.length,0);assert.equal(runtime.state.ownPicks.length,0);assert.equal(pickReads,0);
const originalRpc=runtime.sb.rpc;
runtime.sb.rpc=async name=>name==='obter_contexto_temporada'?{data:old,error:null}:originalRpc(name);
await assert.rejects(runtime.loadData({deferMatchDetails:true}),/A temporada mudou/);
assert.equal(runtime.state.seasonContext.ano,2027,'Não relabelar conteúdo existente após mudança remota de temporada.');
runtime.sb.rpc=originalRpc;
console.log('Contexto anual: origem remota, falha fechada, isolamento de ligas, Standard obrigatória e calendário vazio aprovados.');
