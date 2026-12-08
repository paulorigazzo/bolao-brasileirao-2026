import { seasonLabels } from '../js/season-presentation.js';
import {loadSeasonContext,leaguesForSeason} from "../js/season-context.js";
import assert from "node:assert/strict";
import vm from "node:vm";
import {createClient} from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { competitionRound } from "../js/round-context.js";
import { adminRoundGameIds, loadAdminPickProgress } from "../js/admin-pick-progress.js";

const games=Array.from({length:20},(_,index)=>({
  id_jogo:554970+index,
  rodada:index<10?24:25,
}));
const round25Ids=adminRoundGameIds(games,25);
assert.equal(round25Ids.length,10);
assert.deepEqual(round25Ids,[554980,554981,554982,554983,554984,554985,554986,554987,554988,554989]);

const history=Array.from({length:1051},(_,index)=>({user_id:`user-${index}`,usuario:`Participante ${index}`,id_jogo:index,atualizado_em:null}));
history.push(...round25Ids.map(id_jogo=>({user_id:"ana",usuario:"Ana Flávia",id_jogo,atualizado_em:"2026-08-29T16:38:00Z"})));
let requestedIds=null;
function database(data,alter=page=>page){
  const calls=[],selections=[];
  return {calls,selections,from(table){
    assert.equal(table,"progresso_palpites_adm");
    let ids=[],orders=[];
    const selected=()=>data.filter(row=>ids.includes(Number(row.id_jogo))).sort((a,b)=>Number(a.id_jogo)-Number(b.id_jogo)||String(a.user_id).localeCompare(String(b.user_id)));
    return {
      select(columns,options){assert.equal(columns,"user_id,usuario,id_jogo,atualizado_em");selections.push(options);return this;},
      in(column,values){assert.equal(column,"id_jogo");ids=values;requestedIds=values;return this;},
      order(column,options){orders.push([column,options]);return this;},
      async range(from,to){
        assert.deepEqual(orders,[["id_jogo",{ascending:true}],["user_id",{ascending:true}]]);
        calls.push([from,to]);
        const filtered=selected();
        return alter({data:filtered.slice(from,Math.min(to+1,from+1000)),count:filtered.length,error:null},calls.length);
      },
      then(resolve,reject){const filtered=selected();calls.push([0,999]);return Promise.resolve({data:filtered.slice(0,1000),count:filtered.length,error:null}).then(resolve,reject);}
    };
  }};
}
const supabase=database(history);
const result=await loadAdminPickProgress({supabase,isAdmin:true,gameIds:round25Ids});
assert.deepEqual(requestedIds,round25Ids);
assert.equal(result.data.length,10,"o histórico acima de mil linhas não pode ocultar a rodada atual");
assert.equal(result.data.every(row=>row.user_id==="ana"),true);
assert.deepEqual(await loadAdminPickProgress({supabase,isAdmin:false,gameIds:round25Ids}),{data:[],error:null});
assert.deepEqual(await loadAdminPickProgress({supabase,isAdmin:true,gameIds:[]}),{data:[],error:null});

const app=readFileSync(new URL("../js/app.js",import.meta.url),"utf8");
assert.match(app,/adminRoundGameIds\(games,mainRound\)/);
assert.match(app,/earlierRounds\.map\(round=>adminRoundGameIds\(games,round\)\)/);
assert.match(app,/loadAdminPickProgress\(\{supabase:sb,isAdmin:isAdminUser\(\),gameIds:adminGameIds\}\)/);
assert.doesNotMatch(app,/sb\.from\("progresso_palpites_adm"\)\.select/);



const roundNow=Date.parse("2026-10-07T22:00:00Z");
const roundGames=[
  {id_jogo:2901,rodada:29,status:"live",inicio:"2026-10-07T21:00:00Z"},
  {id_jogo:2902,rodada:29,status:"scheduled",inicio:"2026-10-08T21:00:00Z"},
  {id_jogo:3001,rodada:30,status:"scheduled",inicio:"2026-10-14T21:00:00Z"}
];
await loadAdminPickProgress({supabase,isAdmin:true,gameIds:adminRoundGameIds(roundGames,competitionRound(roundGames,roundNow))});
assert.deepEqual(requestedIds,[2901,2902],"ADM consulta a rodada 29 em andamento, sem antecipar a 30");
const completedRoundGames=roundGames.map(game=>game.rodada===29?{...game,status:"finished"}:game);
await loadAdminPickProgress({supabase,isAdmin:true,gameIds:adminRoundGameIds(completedRoundGames,competitionRound(completedRoundGames,roundNow))});
assert.deepEqual(requestedIds,[3001],"ADM consulta a rodada 30 após a conclusão da 29");

// A API limita cada resposta a mil linhas; 34 jogos com 30 participantes excedem esse limite.
const participants=Array.from({length:30},(_,i)=>({user_id:"member-"+String(i).padStart(2,"0"),usuario:"Pessoa "+i}));
const seasonGames=Array.from({length:380},(_,i)=>({id_jogo:10000+i,rodada:Math.floor(i/10)+1,status:"agendado"}));
const seasonRows=seasonGames.flatMap(game=>participants.map(p=>({...p,id_jogo:game.id_jogo,atualizado_em:null})));
const gameIds=seasonGames.map(game=>game.id_jogo);
const pending34=await loadAdminPickProgress({supabase:database(seasonRows),isAdmin:true,gameIds:gameIds.slice(0,34)});
assert.equal(pending34.error,null);
assert.equal(pending34.data.length,1020,"34 jogos completos não podem virar falsas pendências por truncamento");
for(const participant of participants)assert.equal(pending34.data.filter(row=>row.user_id===participant.user_id).length,34);

for(const size of [0,1,499,500,501,999,1000,1001,11400]){
  const rows=seasonRows.slice(0,size),db=database(rows);
  const loaded=await loadAdminPickProgress({supabase:db,isAdmin:true,gameIds});
  assert.equal(loaded.error,null);assert.deepEqual(loaded.data,rows);
  assert.equal(db.calls.length,Math.max(1,Math.ceil(size/500)));
  assert.ok(db.selections.every(options=>options?.count==="exact"));
  db.calls.forEach((range,i)=>assert.deepEqual(range,[i*500,i*500+499]));
}
const skipped=database(seasonRows);
assert.deepEqual(await loadAdminPickProgress({supabase:skipped,isAdmin:false,gameIds}),{data:[],error:null});
assert.deepEqual(await loadAdminPickProgress({supabase:skipped,isAdmin:true,gameIds:[]}),{data:[],error:null});
assert.equal(skipped.selections.length,0,"sem ADM ou sem jogos não consulta o banco");
const normalized=database(seasonRows.slice(0,30));
await loadAdminPickProgress({supabase:normalized,isAdmin:true,gameIds:[gameIds[0],String(gameIds[0]),"invalido"]});
assert.deepEqual(requestedIds,[gameIds[0]],"normaliza e remove identificadores repetidos antes de paginar");

const failureCases=[
  (page,n)=>n===2?{...page,error:Error("rede indisponível")}:page,
  (page,n)=>n===2?{...page,data:[]}:page,
  (page,n)=>n===2?{...page,count:page.count+1}:page,
  (page,n)=>n===2?{...page,count:0,data:[]}:page,
  (page,n)=>n===2?{...page,data:[seasonRows[0],...page.data.slice(1)]}:page,
  page=>({...page,count:null}),
  page=>({...page,count:-1}),
  page=>({...page,count:"11400"}),
  page=>({...page,data:null}),
  page=>({...page,data:page.data.slice(0,100)}),
  page=>({...page,data:[...page.data,seasonRows[600]]}),
  page=>({...page,data:[{...page.data[0],user_id:null},...page.data.slice(1)]}),
  page=>({...page,data:[{...page.data[0],id_jogo:9999999},...page.data.slice(1)]}),
  (page,n)=>{if(n===2)throw Error("requisição interrompida");return page;},
  page=>({...page,error:{code:"42501",message:"acesso negado"}}),
];
for(const alter of failureCases){
  const failed=await loadAdminPickProgress({supabase:database(seasonRows,alter),isAdmin:true,gameIds});
  assert.equal(failed.data,null,"nunca entrega uma amostra parcial");assert.ok(failed.error);
}
const thrown=await loadAdminPickProgress({supabase:{from(){throw Error("sem sessão");}},isAdmin:true,gameIds});
assert.equal(thrown.data,null);assert.ok(thrown.error);

// Confere a requisição real do SDK, usando transporte HTTP inteiramente sintético.
let httpPages=0;
const sdk=createClient("https://fixture.example.invalid","fixture-publishable-key",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:async(input,init)=>{
 const url=new URL(input);httpPages++;
 assert.equal(url.pathname,"/rest/v1/progresso_palpites_adm");
 assert.equal(url.searchParams.get("select"),"user_id,usuario,id_jogo,atualizado_em");
 assert.equal(url.searchParams.get("order"),"id_jogo.asc,user_id.asc");
 assert.equal(url.searchParams.get("id_jogo"),"in.("+gameIds.join(",")+")");
 assert.match(new Headers(init.headers).get("prefer"),/count=exact/);
 const from=Number(url.searchParams.get("offset")||0),limit=Number(url.searchParams.get("limit"));assert.equal(limit,500);
 const data=seasonRows.slice(from,from+limit);
 return new Response(JSON.stringify(data),{status:200,headers:{"Content-Type":"application/json","Content-Range":from+"-"+(from+data.length-1)+"/"+seasonRows.length}});
}}});
const sdkResult=await loadAdminPickProgress({supabase:sdk,isAdmin:true,gameIds});
assert.equal(sdkResult.error,null);assert.deepEqual(sdkResult.data,seasonRows);assert.equal(httpPages,23);
const deniedSdk=createClient("https://fixture.example.invalid","fixture-publishable-key",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:async()=>new Response(JSON.stringify({code:"42501",message:"acesso negado"}),{status:403,headers:{"Content-Type":"application/json"}})}});
const sdkDenied=await loadAdminPickProgress({supabase:deniedSdk,isAdmin:true,gameIds});assert.equal(sdkDenied.data,null);assert.equal(sdkDenied.error.code,"42501");

// Exercita o consumidor real e o bloqueio existente do lembrete de rodada anterior.
const loadSource=app.slice(app.indexOf("async function loadData("),app.indexOf("function renderSyncStatus("));
const reminderSource=app.slice(app.indexOf("async function sendEarlierRoundReminder("),app.indexOf("async function requestAdminPush("));
for(const fail of [false,true]){
 const db=database(seasonRows,(page,n)=>fail&&n===2?{...page,error:Error("falha intermediária")}:page);
 const notices=[];
 const context={state:{user:{id:"admin"},adminPickProgress:[{old:true}]},COMPETITIVE_READ_MODE:"leagues",GAME_GOAL_EVENTS_PREVIEW:false,
  adminRoundGameIds,loadAdminPickProgress,loadSeasonContext,leaguesForSeason,Date,console:{warn(){}},gameStatusDisplay:()=>({key:"scheduled"}),
  loadAuthorizedParticipants:async()=>({data:[],error:null}),loadLeagueAssignments:async()=>({data:[],error:null}),
  currentRoundNumber:()=>38,legacyPendingRounds:()=>Array.from({length:37},(_,i)=>i+1),
  isAdminUser:()=>true,loadAdminCommunicationStatus:async()=>[],showMatchDetailsStatus(){},chooseActiveLeague:()=>null,
  applySeasonPresentation(){},document:{},loadPickDrafts(){},browserStorage:()=>null,localStorage:{},locked:()=>false,message:(text,error)=>notices.push({text,error})};
 context.sb={rpc:async name=>({data:name==="obter_contexto_temporada"?{temporada_id:"season-2027",ano:2027,standard_id:"standard-2027"}:name==="sou_gestor_central_ligas"?false:name==="obter_limite_participantes_ativos"?30:[],error:null}),from(table){
  if(table==="progresso_palpites_adm")return db.from(table);
  if(table==="jogos")return {select(){return this;},eq(key,value){assert.equal(key,"temporada");assert.equal(value,2027);return this;},order(){return this;},then(resolve){return Promise.resolve({data:seasonGames,error:null}).then(resolve);}};
  return {select(){return this;},eq(){return this;},in(){return Promise.resolve({data:[],error:null});},order(){return Promise.resolve({data:[],error:null});}};
 }};
 context.seasonLabels=seasonLabels;vm.createContext(context);vm.runInContext(loadSource+reminderSource,context);
 await context.loadData({deferMatchDetails:true});
 assert.equal(context.state.adminProgressAvailable,!fail);
 assert.equal(context.state.adminPickProgress.length,fail?0:11400);
 if(fail){await context.sendEarlierRoundReminder(1);assert.equal(notices.length,1);assert.equal(notices[0].error,true);assert.match(notices[0].text,/indisponível/);}
}
// Confere os indicadores reais na sequência sucesso -> falha -> recuperação.
function functionSource(name){
 const start=app.search(new RegExp("^(?:async )?function "+name+"\\(","m"));
 if(start<0)throw Error("Função ausente: "+name);
 const tail=app.slice(start+1),next=tail.search(/\n(?:async )?function \w+\(/);
 return next<0?app.slice(start):app.slice(start,start+1+next);
}
const elements=new Map();
function element(id){if(!elements.has(id)){
 const classes=new Set();const strong={textContent:""};
 elements.set(id,{textContent:"",innerHTML:"",className:"",dataset:{},classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:(...xs)=>xs.forEach(x=>classes.delete(x)),toggle(x,on){if(on)classes.add(x);else classes.delete(x);}},querySelector:()=>strong});
}return elements.get(id);}
const uiState={participants:participants.map((p,i)=>({...p,nome:p.usuario,email:"p"+i+"@example.invalid"})),authorizedParticipants:[],games:seasonGames,ownPicks:[],publicPicks:[],adminPickProgress:seasonRows,ranking:[],pickCounts:[]};
const ui={state:uiState,$:element,CONFIG:{lockMinutesBefore:30},Date,adminPendingFilter:"all",adminPendingSort:"name",
 adminCurrentRound:()=>({round:38,games:seasonGames.slice(-10)}),participantDirectory:()=>({}),pickTimestamp:()=>0,locked:()=>false,isFinished:()=>false,isAdminUser:()=>true,adminGamePhase:()=>"upcoming",
 formatRemaining:()=>"24h",formatDate:()=>"amanhã",activeLeagueName:()=>"Liga fictícia",escapeHtml:x=>String(x??""),
 resolveAttentionWhatsAppParticipant:()=>null,normalizeParticipantEmail:x=>String(x||"").toLowerCase(),adminWhatsAppButton:()=>"",
 setAdminContent:(el,html)=>el.innerHTML=html,setAnimatedText:(id,text)=>element(id).textContent=String(text),show:(id,on)=>element(id).hidden=!on,
 renderAdminQuickActions(){},renderAdminParticipants(){},roundLifecycleSummary:()=>({concluded:0,total:10,completion:0,isProvisional:false}),roundLifecyclePresentation:()=>({tone:"neutral",label:"Em aberto"}),
 document:{querySelectorAll:()=>[]}};
ui.seasonLabels=seasonLabels;vm.createContext(ui);
vm.runInContext(["buildAdminSnapshot","adminState","sortAdminPendingParticipants","renderAdminControlCenter","renderAdminAttention","renderAdminExecutiveDashboard","updateAdminExperience"].map(functionSource).join("\n"),ui);
for(const available of [true,false,true]){
 uiState.adminProgressAvailable=available;uiState.adminPickProgress=available?seasonRows:[];
 ui.renderAdminAttention();
 if(available){assert.equal(element("adminControlPicks").textContent,"30/30 em dia");assert.equal(element("adminFilterPendingCount").textContent,"0");assert.match(element("adminAttentionContent").innerHTML,/30<small>\/30/);}
 else{
  assert.equal(uiState.adminSnapshot.progressAvailable,false);
  assert.equal(element("adminControlPicks").textContent,"Indisponível");assert.equal(element("adminControlPicksHint").textContent,"Atualize a ADM");
  assert.equal(element("adminFilterPendingCount").textContent,"—");assert.equal(element("adminFilterCompleteCount").textContent,"—");
  assert.equal(element("adminNavAttentionBadge").textContent,"—");
  assert.match(element("adminAttentionContent").innerHTML,/Não foi possível confirmar/);assert.doesNotMatch(element("adminAttentionContent").innerHTML,/admin-pending-person|admin-participant-summary/);
  assert.match(element("adminExecutiveContent").innerHTML,/Progresso indisponível/);assert.doesNotMatch(element("adminExecutiveContent").innerHTML,/0\/30 em dia|30 participantes ainda/);
  assert.equal(element("adminAttentionAction").dataset.action,"refresh");assert.equal(element("adminPushReminderAction").hidden,true);
 }
}
let transports=0;
const reminderNotices=[];
const reminderContext={state:{adminProgressAvailable:false,adminSnapshot:{round:38,actionablePending:[{name:"Pessoa fictícia"}],closeAt:null}},message:(text,error)=>reminderNotices.push({text,error}),navigator:{share:async()=>{transports++;}},configuredPoolUrl:()=>"https://fixture.example.invalid",appendPoolLinkToWhatsAppMessage:text=>text,sessionToken:async()=>{transports++;throw Error("não deve iniciar sessão");}};
reminderContext.seasonLabels=seasonLabels;vm.createContext(reminderContext);vm.runInContext(functionSource("sendAdminReminder")+functionSource("requestAdminPush"),reminderContext);
await reminderContext.sendAdminReminder();assert.equal(reminderNotices.length,1);assert.equal(reminderNotices[0].error,true);
for(const mode of ["preview","send"])await assert.rejects(reminderContext.requestAdminPush(mode),/progresso.*indisponível/);
assert.equal(transports,0,"falha bloqueia compartilhamento e requisições antes de iniciar transporte");
reminderContext.state.adminProgressAvailable=true;await reminderContext.sendAdminReminder();assert.equal(transports,1,"consulta recuperada permite novamente a ação autorizada");

console.log("Progresso ADM: 34 jogos × 30 participantes, 11.400 registros, fronteiras, páginas completas, falhas, acesso negado, indicadores de indisponibilidade, bloqueio de lembretes e recuperação aprovados.");
