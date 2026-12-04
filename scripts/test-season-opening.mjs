import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import standings from "../fixtures/api-football/standings-brasileirao.synthetic.json" with {type:"json"};
import {createSeasonTestDatabase} from "./season-service-fixture.mjs";
import {createClassificationHandler} from "../netlify/functions/classificacao-brasileirao.mjs";

const empty={get:"standings",results:0,errors:[],paging:{current:1,total:1},response:[]};
const raw=structuredClone(standings);raw.response[0].league.season=2027;
const clubs=raw.response[0].league.standings[0];
const games=clubs.map((row,i)=>({id_jogo:i+1,temporada:2027,time_casa:`Clube ${row.team.id}`,api_football_time_casa_id:row.team.id}));
async function query({rows=[],payload=empty,status=200,fail=false,cache=[]}={}){
  const db=createSeasonTestDatabase(2027,{jogos:rows,classificacao_cache:cache});let calls=0;
  const handler=createClassificationHandler({client:()=>db,fetchImpl:async()=>{
    calls++;if(fail)throw Error("offline");
    return {status,headers:new Headers(),json:async()=>payload};
  }});
  process.env.API_FOOTBALL_KEY="synthetic-only";
  try {const response=await handler(new Request("https://example.test/"));return {response,body:await response.json(),db,calls};}
  finally {delete process.env.API_FOOTBALL_KEY;}
}
for(const rows of [[],games.slice(0,3)]){
  const r=await query({rows});assert.equal(r.response.status,200);assert.equal(r.body.availability,"pending");
  assert.equal(r.body.reason,rows.length?"catalog_incomplete":"calendar_pending");
  assert.deepEqual(r.body.table,[]);assert.equal(r.calls,0);assert.equal(r.db.writes.length,0);
  assert.equal(r.response.headers.get("cache-control"),"no-store");
}
let r=await query({rows:games});assert.equal(r.body.reason,"classification_pending");assert.equal(r.db.writes.length,0);
for(const change of [p=>p.errors={quota:"exceeded"},p=>p.results=1,p=>p.paging.total=2,p=>delete p.errors]){
  const bad=structuredClone(empty);change(bad);r=await query({rows:games,payload:bad});assert.equal(r.response.status,500);assert.equal(r.body.availability,undefined);
}
for(const options of [{status:429},{fail:true}]){r=await query({rows:games,...options});assert.equal(r.response.status,500);}
const ready=await query({rows:games,payload:raw});assert.equal(ready.body.availability,"available");
const saved=ready.db.writes.find(([table])=>table==="classificacao_cache")[1];
for(const options of [{fail:true},{payload:empty}]){
  r=await query({rows:games,cache:[saved],...options});assert.equal(r.body.source,"cache");assert.equal(r.body.table.length,20);
}
r=await query({rows:games,cache:[{...saved,payload:{...saved.payload,season:"2026"}}]});
assert.equal(r.body.availability,"pending");assert.deepEqual(r.body.table,[]);

// Execute actual app consumers with minimal DOM and simulated transport.
const app=readFileSync(new URL("../js/app.js",import.meta.url),"utf8");
const fn=name=>{const match=app.match(new RegExp(`(?:async )?function ${name}\\([^]*?\\n\\}`));assert(match,name);return match[0];};
const elements=new Map(),visibility=new Map();let renders=0;
const $=id=>{if(!elements.has(id))elements.set(id,{textContent:"",innerHTML:"",disabled:false,classList:{contains:()=>true},setAttribute(){}});return elements.get(id);};
const state={seasonContext:{ano:2027},standings:null,registrationTeams:[],selectedRegistrationTeam:"Antigo"};
const context={state,$,show:(id,value)=>visibility.set(id,value),console:{warn(){}},Date,Number,Boolean,Array,
  renderStandings:()=>{renders++;},renderHomeV2(){},renderHomeFavoriteTeam(){},renderRegistrationTeamSelector(){},
  normalizeTeamKey:v=>String(v).toLowerCase(),teamDisplayName:v=>v,renderTeamOptions(){},persistRegistrationDraft(){},
  STANDINGS_REFRESH_INTERVAL:3600000,standingsLastAttemptAt:null,standingsLoadInFlight:false,
  fetch:async()=>({ok:true,json:async()=>({ok:true,provider:"api-football",season:"2027",availability:"pending",table:[]})})};
vm.createContext(context);vm.runInContext([fn('standingsMatchSeason'),fn('loadStandings'),fn('loadRegistrationTeams')].join('\n'),context);
await context.loadStandings(true);assert.equal(state.standings.availability,"pending");assert.equal(renders,1);
await context.loadRegistrationTeams();assert.equal(state.registrationTeamsPending,true);assert.equal(state.selectedRegistrationTeam,null);
assert.equal(state.registrationTeams.length,0);
// Old year is removed before a failed fetch, never described as retained.
state.standings={ok:true,provider:"api-football",season:"2026",table:[{team:"Antigo"}]};
context.fetch=async()=>{throw Error("offline");};await context.loadStandings(true);
assert.equal(state.standings,null);assert.equal(visibility.get("standingsTableWrap"),false);
assert(!$("standingsError").textContent.includes("mantida"));
state.standings={ok:true,provider:"api-football",season:"2027",table:[{team:"Atual"}]};
await context.loadStandings(true);assert.equal(state.standings.table[0].team,"Atual");assert($("standingsError").textContent.includes("mantida"));
context.fetch=async()=>({ok:true,json:async()=>({ok:true,provider:"api-football",season:"2026",table:[]})});
state.standings=null;await context.loadStandings(true);assert.equal(state.standings,null);
// Real pending renderer hides both tables and announces the year.
vm.runInContext(fn('renderStandings'),context);
state.standings={ok:true,provider:"api-football",season:"2027",availability:"pending",table:[]};
context.renderStandings();assert.equal(visibility.get("standingsPending"),true);assert.equal(visibility.get("standingsMobileList"),false);
assert($("standingsPending").textContent.includes("2027"));assert.equal($("standingsBody").innerHTML,"");
vm.runInContext(fn('renderRegistrationTeamSelector'),context);context.renderRegistrationTeamSelector();
assert($("registrationFavoriteTeamGrid").innerHTML.includes("continuar sem escolher"));
console.log("Abertura: calendário vazio/parcial, publicação pendente versus falha, cache anual, cadastro opcional e rejeição de tabela antiga aprovados.");
