import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {prepareInitialSeason2027,initialSeasonSql} from '../src/sports-data/initial-season-2027.mjs';
import {apiFootballSeasonTeamIds} from '../src/sports-data/api-football-local-crests.mjs';
import {probeApiFootballLocalCrests} from '../netlify/functions/_api-football-local-crests.mjs';
import {normalizeApiFootballFixturesEnvelope} from '../src/sports-data/api-football-adapter.mjs';
import {buildApiFootballSyncPlan} from '../netlify/functions/_api-football-official.mjs';
import {inspectApiFootballCrest} from '../src/sports-data/api-football-local-crests.mjs';
const teams=JSON.parse(readFileSync(new URL('../fixtures/api-football/teams-brasileirao-2027.json',import.meta.url)));
for(const t of teams) assert.ok(inspectApiFootballCrest(readFileSync(new URL(`../assets/clubs/api-football/${t.id}.png`,import.meta.url))).ok);
const fixture=(home,away,round,id)=>({fixture:{id,date:'2027-01-27T21:00:00Z',status:{short:'NS'},venue:{}},league:{id:71,season:2027,round:`Regular Season - ${round}`},teams:{home:{id:home.id,name:home.providerName},away:{id:away.id,name:away.providerName}},goals:{home:null,away:null}});
const response=[];let order=[...teams];
for(let r=1;r<=19;r++){for(let i=0;i<10;i++){const h=order[i],a=order[19-i];response.push(fixture(h,a,r,100000+response.length));response.push(fixture(a,h,r+19,100000+response.length));}order=[order[0],order[19],...order.slice(1,19)];}
const fixtureFile=process.argv.find(a=>a.startsWith('--fixtures='))?.slice(11);
const payload=fixtureFile?JSON.parse(readFileSync(fixtureFile,'utf8')):{results:380,paging:{current:1,total:1},errors:[],response};
const plan=prepareInitialSeason2027(payload,teams);assert.equal(plan.rows.length,380);assert.ok(plan.rows.every(r=>r.situacao_agendamento==='provisorio'));
for(const mutate of [p=>p.response.pop(),p=>p.response[0].fixture.date='2026-01-01T00:00:00Z',p=>p.response[0].league.season=2026,p=>p.response[0].league.id=72,p=>p.response[1].fixture.id=p.response[0].fixture.id,p=>p.response[0].teams.home.id=99999,p=>p.response[0].fixture.status.short='FT',p=>p.errors=['bad'],p=>p.response[0].league.round='Regular Season - 39',p=>p.response[1].teams=p.response[0].teams]){const bad=structuredClone(payload);mutate(bad);assert.throws(()=>prepareInitialSeason2027(bad,teams));}
assert.deepEqual([...apiFootballSeasonTeamIds(2027)].sort((a,b)=>a-b),teams.map(t=>t.id));
const probe=await probeApiFootballLocalCrests('https://local.invalid',async url=>new Response(readFileSync(new URL('../'+new URL(url).pathname.slice(1),import.meta.url)),{headers:{'content-type':'image/png'}}),apiFootballSeasonTeamIds(2027),2027);assert.equal(probe.ok,true);
assert.equal((await probeApiFootballLocalCrests('https://local.invalid',()=>{throw Error('must not fetch');},apiFootballSeasonTeamIds(2026),2027)).ok,false);
const sync=buildApiFootballSyncPlan({canonicalGames:plan.rows,providerGames:normalizeApiFootballFixturesEnvelope(payload).games});assert.equal(sync.mappedCount,380);assert.ok(sync.updates.every(r=>r.situacao_agendamento==='provisorio'));
console.log('PASS: calendar, input rejection, catalog 2027 coverage, legacy rejection and subsequent sync plan.');
if(!process.argv.includes('--sql')){console.log('SQL isolated test is separate: add --sql and set PUSH_SQL_TEST_MODULE to an existing PGlite runtime.');process.exit(0);}
const {PGlite}=await import(pathToFileURL(resolve(process.env.PUSH_SQL_TEST_MODULE||'.artifacts/push-sql-runtime/node_modules/@electric-sql/pglite/dist/index.js')));
globalThis.fetch=async()=>{throw Error('No network in isolated test');};
const db=new PGlite();
try{
 const rows=plan.rows;const numeric=new Set(['id_jogo','temporada','rodada','gols_casa','gols_fora','api_football_id','api_football_time_casa_id','api_football_time_fora_id']);
 await db.exec(`create table temporadas(id int primary key,ano int,codigo text,status text);create table ligas(temporada_id int,tipo text,status text);insert into temporadas values(1,2027,'brasileirao-2027','ativa');insert into ligas values(1,'standard','ativa');create table jogos(${Object.keys(rows[0]).map(k=>`${k} ${numeric.has(k)?'bigint':k==='inicio'?'timestamptz':'text'}${k==='id_jogo'?' primary key':''}`).join(',')});create table palpites(id_jogo bigint references jogos);`);
 const sql=initialSeasonSql(plan);await db.exec(sql);assert.equal((await db.query('select count(*)::int n from jogos')).rows[0].n,380);
 await db.exec(`insert into palpites values(${rows[0].id_jogo});update jogos set status='encerrado',gols_casa=2,gols_fora=1 where id_jogo=${rows[0].id_jogo}`);
 await db.exec(sql);assert.equal((await db.query(`select gols_casa from jogos where id_jogo=${rows[0].id_jogo}`)).rows[0].gols_casa,2);
 await db.exec('update temporadas set ano=2026');await assert.rejects(db.exec(sql),/active_season_mismatch/);await db.exec('rollback;update temporadas set ano=2027');
 await db.exec(`update jogos set rodada=99 where id_jogo=${rows[0].id_jogo}`);await assert.rejects(db.exec(sql),/existing_season_conflict/);await db.exec('rollback');
 await db.exec('delete from palpites;delete from jogos');await db.exec(`insert into jogos(id_jogo,temporada) values(${rows[0].id_jogo},2026)`);await assert.rejects(db.exec(sql),/historical_identity_collision/);await db.exec('rollback');assert.equal((await db.query('select count(*)::int n from jogos')).rows[0].n,1);
 await db.exec('delete from jogos');await db.exec(`alter table jogos add constraint reject_last check(id_jogo<>${rows.at(-1).id_jogo})`);await assert.rejects(db.exec(sql));await db.exec('rollback');assert.equal((await db.query('select count(*)::int n from jogos')).rows[0].n,0);
 console.log('PASS: 380 fixtures, 38 rounds, 20 clubs; negative inputs; isolated SQL restore, idempotence with picks/results, wrong active season, conflict and historical collision.');
}finally{await db.close();}
