// In-memory PostgreSQL only. No connection string, production schema or network.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { performance } from 'node:perf_hooks';
import { seasonVolumeFixture } from './fixtures/season-volume-2027.mjs';
const { PGlite } = await import(pathToFileURL(resolve(process.env.PUSH_SQL_TEST_MODULE || '.artifacts/push-sql-runtime/node_modules/@electric-sql/pglite/dist/index.js')));
globalThis.fetch = async () => { throw Error('Network forbidden in SQL volume validation'); };
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const migration = read('supabase/migrations/20261204003040_add_season_scoring_2027.sql');
const scoring = migration.slice(migration.indexOf('create function public.calcular_pontos_temporada('), migration.indexOf('comment on function'));
const start = migration.indexOf('CREATE OR REPLACE FUNCTION private.criar_checkpoint_competitivo(');
const checkpoint = migration.slice(start, migration.indexOf('$function$;', migration.indexOf('AS $function$', start)) + 11);
const timings = [];
for (const season of [2026, 2027]) {
  const began = performance.now(), db = new PGlite(), f = seasonVolumeFixture(season);
  try {
    await db.exec(`create schema private; create role anon; create role authenticated; create role service_role;
      create table public.participantes(user_id uuid primary key,nome text,ativo boolean default true);
      create table public.jogos(id_jogo bigint primary key,rodada integer,temporada integer,status text,gols_casa integer,gols_fora integer);
      create table public.palpites(id bigint primary key,id_jogo bigint references jogos,user_id uuid references participantes,gols_casa integer,gols_fora integer);
      create table private.checkpoints_competitivos(id bigserial primary key,tipo text,rodada integer,jogos_encerrados integer,palpites_avaliados integer,participantes integer);
      create table private.ranking_checkpoints(checkpoint_id bigint,user_id uuid,usuario text,pontos integer,exatos integer,posicao integer);`);
    await db.exec(read('supabase/tests/fixtures/scoring-2026.sql'));
    await db.exec(scoring + checkpoint);
    await db.exec(`insert into participantes(user_id,nome) values ${f.participants.map(p=>`('${p.user_id}','${p.nome}')`).join(',')};
      insert into jogos values ${f.games.map(g=>`(${g.id_jogo},${g.rodada},${season},'encerrado',${g.gols_casa},${g.gols_fora})`).join(',')};
      insert into palpites values ${f.picks.map(p=>`(${p.id},${p.id_jogo},'${p.user_id}',${p.gols_casa},${p.gols_fora})`).join(',')};`);
    const evaluated = (await db.query(`select p.id::integer,calcular_pontos_temporada(p.gols_casa,p.gols_fora,j.gols_casa,j.gols_fora,j.temporada) as points
      from palpites p join jogos j using(id_jogo) order by p.id`)).rows;
    assert.deepEqual(evaluated, f.oracle.map(x=>({id:x.id,points:x.points})));
    await db.exec("select private.criar_checkpoint_competitivo('baseline_v6_15_0',null)");
    const totals = (await db.query('select jogos_encerrados,palpites_avaliados,participantes from private.checkpoints_competitivos')).rows;
    assert.deepEqual(totals,[{jogos_encerrados:380,palpites_avaliados:11400,participantes:30}]);
    const expected = f.expectedRounds.map(p=>({user_id:p.user_id,usuario:p.nome,pontos:p.rounds.reduce((n,r)=>n+r.points,0),exatos:p.rounds.reduce((n,r)=>n+r.exact,0)}))
      .sort((a,b)=>b.pontos-a.pontos||b.exatos-a.exatos||a.usuario.localeCompare(b.usuario));
    const ranking = (await db.query('select user_id::text,usuario,pontos,exatos,posicao from private.ranking_checkpoints order by posicao')).rows;
    assert.deepEqual(ranking,expected.map((p,i)=>({...p,posicao:i+1})));
    // The production SQL function is exercised against a >1000 synthetic history;
    // API row limits are exercised separately in the real client consumer.
    const assignmentMigration=read('supabase/migrations/20260905014033_add_pending_league_assignments.sql');
    const a=assignmentMigration.indexOf('create or replace function public.listar_designacoes_participantes()');
    const b=assignmentMigration.indexOf('end $$;',a)+8;
    assert.ok(a>=0&&b>a);
    await db.exec(`create table public.temporadas(id uuid,ano integer);
      create table public.ligas(id uuid,nome text,temporada_id uuid);
      create table public.liga_membros(liga_id uuid,user_id uuid,status text);
      create function private.usuario_membro_ativo(uuid) returns boolean language sql as 'select true';
      insert into temporadas values ('10000000-0000-0000-0000-000000000001',${season});
      insert into ligas values ('20000000-0000-0000-0000-000000000001','Standard ficticia','10000000-0000-0000-0000-000000000001');
      insert into liga_membros select '20000000-0000-0000-0000-000000000001',user_id,'ativo' from participantes;
      create table private.participante_liga_designacoes(id bigint,participante_autorizado_id uuid,liga_id uuid,estado text,criado_em timestamptz);
      create function private.usuario_gestor_central_ligas() returns boolean language sql as 'select true';
      insert into private.participante_liga_designacoes select n,('00000000-0000-0000-0000-'||lpad((1+(n%30))::text,12,'0'))::uuid,null,'aplicada','2027-01-01' from generate_series(1,1140) n;`);
    await db.exec(assignmentMigration.slice(a,b));
    assert.equal((await db.query('select * from listar_designacoes_participantes()')).rows.length,1140);
    await db.exec("create or replace function private.usuario_gestor_central_ligas() returns boolean language sql as 'select false'");
    await assert.rejects(db.query('select * from listar_designacoes_participantes()'), /restrito/);
    const rankStart=migration.indexOf('CREATE OR REPLACE FUNCTION public.obter_ranking_liga(');
    const rankEnd=migration.indexOf('$function$;',migration.indexOf('AS $function$',rankStart))+11;
    assert.ok(rankStart>0&&rankEnd>rankStart);
    await db.exec(migration.slice(rankStart,rankEnd));
    const official=(await db.query("select * from obter_ranking_liga('20000000-0000-0000-0000-000000000001')")).rows;
    assert.deepEqual(official.map(x=>({user_id:x.user_id,usuario:x.nome,pontos:x.pontos,exatos:x.exatos,posicao:Number(x.posicao)})),ranking);
    assert.ok(official.every(x=>x.palpites===380&&x.avaliados===380));
    await db.exec("create or replace function private.usuario_membro_ativo(uuid) returns boolean language sql as 'select false'");
    await assert.rejects(db.query("select * from obter_ranking_liga('20000000-0000-0000-0000-000000000001')"), /obrigatória/);
    timings.push({season,ms:Math.round(performance.now()-began),predictions:evaluated.length,ranking:ranking.length,designations:1140});
  } finally { await db.close(); }
}
console.log(JSON.stringify({suite:'season-volume-2027-sql',result:'PASS',timings},null,2));
