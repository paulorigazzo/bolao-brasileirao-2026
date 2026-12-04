// Runtime PostgreSQL de teste já disponível localmente; não é dependência do app.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const { PGlite } = await import(pathToFileURL(resolve(process.env.PUSH_SQL_TEST_MODULE || ".artifacts/push-sql-runtime/node_modules/@electric-sql/pglite/dist/index.js")));
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const migration = read("supabase/migrations/20261204003040_add_season_scoring_2027.sql");
const scoring = migration.slice(migration.indexOf("create function public.calcular_pontos_temporada("), migration.indexOf("comment on function"));
const start = migration.indexOf("CREATE OR REPLACE FUNCTION private.criar_checkpoint_competitivo(");
const checkpoint = migration.slice(start, migration.indexOf("$function$;", migration.indexOf("AS $function$", start)) + 11);
for (const season of [2026, 2027]) {
  const db = new PGlite();
  try {
    await db.exec(`create schema private; create role anon; create role authenticated; create role service_role;
      create table public.participantes(user_id uuid,nome text);
      create table public.jogos(id_jogo bigint,rodada integer,temporada integer,status text,gols_casa integer,gols_fora integer);
      create table public.palpites(id bigint,id_jogo bigint,user_id uuid,gols_casa integer,gols_fora integer);
      create table private.checkpoints_competitivos(id bigserial primary key,tipo text,rodada integer,jogos_encerrados integer,palpites_avaliados integer,participantes integer);
      create table private.ranking_checkpoints(checkpoint_id bigint,user_id uuid,usuario text,pontos integer,exatos integer,posicao integer);`);
    await db.exec(read("supabase/tests/fixtures/scoring-2026.sql"));
    await db.exec(scoring + checkpoint);
    await db.exec(`insert into public.participantes select ('00000000-0000-0000-0000-'||lpad(n::text,12,'0'))::uuid,'Teste '||lpad(n::text,2,'0') from generate_series(1,30) n;
      insert into public.jogos select n,1+(n-1)/10,${season},'encerrado',2,1 from generate_series(1,380) n;
      insert into public.palpites select row_number() over(),j.id_jogo,p.user_id,1,2 from public.jogos j cross join public.participantes p;
      select private.criar_checkpoint_competitivo('baseline_v6_15_0',null);`);
    const result = (await db.query("select count(*)::integer as participants,min(pontos)::integer as minimum,max(pontos)::integer as maximum,sum(exatos)::integer as exact from private.ranking_checkpoints")).rows[0];
    assert.deepEqual(result, { participants: 30, minimum: season === 2027 ? 380 : 0, maximum: season === 2027 ? 380 : 0, exact: 0 });
    const totals = (await db.query("select jogos_encerrados,palpites_avaliados,participantes from private.checkpoints_competitivos")).rows[0];
    assert.deepEqual(totals, { jogos_encerrados: 380, palpites_avaliados: 11400, participantes: 30 });
  } finally { await db.close(); }
}
console.log("Checkpoints SQL: 30 participantes, 380 jogos e 11.400 palpites; invertidos 2026=0 e 2027=380 por participante, sem exatos artificiais.");
