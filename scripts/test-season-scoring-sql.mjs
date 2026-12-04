// Opt-in: cópia descartável do laboratório já restaurado, sem portas nem rede externa.
// Nunca conecta ao projeto remoto nem altera o banco-base do backup.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const docker = process.env.SCORING_TEST_DOCKER || "docker";
const container = "supabase_db_bolao-2027-restore";
const database = `bolao_scoring_test_${process.pid}`;
assert.match(database, /^bolao_scoring_test_\d+$/);
const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const run = args => execFileSync(docker, args, { encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"] });
const inspected = JSON.parse(run(["inspect", container]))[0];
assert.deepEqual(Object.keys(inspected.NetworkSettings.Networks), ["bolao-2027-restore-only"]);
assert.ok(!Object.values(inspected.NetworkSettings.Ports || {}).some(bindings => bindings?.length));
assert.equal(JSON.parse(run(["network", "inspect", "bolao-2027-restore-only"]))[0].Internal, true);
const sql = (query, db = database) => {
  try {
    return execFileSync(docker, ["exec", "-i", container, "psql", "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-U", "supabase_admin", "-d", db], {
      input: query, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, stdio: ["pipe", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    // Não imprimir consultas, linhas restauradas, nomes ou credenciais presentes em DETAIL/CONTEXT.
    const message = String(error.stderr || "").split("\n").find(line => line.startsWith("ERROR:")) || "Falha no teste SQL local";
    throw new Error(message);
  }
};
const migration = read("supabase/migrations/20261204003040_add_season_scoring_2027.sql");
const rollback = read("supabase/rollback/rollback_add_season_scoring_2027.sql");
const fingerprint = `
create function pg_temp.scoring_fingerprint() returns jsonb language plpgsql as $$
declare r record; h text; n bigint; result jsonb:='{}';
begin
  for r in select schemaname,tablename from pg_tables where schemaname in ('public','private','auth','storage','supabase_migrations') order by 1,2 loop
    execute format('select count(*), md5(coalesce(string_agg(md5(to_jsonb(t)::text), '''' order by md5(to_jsonb(t)::text)),'''')) from %I.%I t',r.schemaname,r.tablename) into n,h;
    result:=result||jsonb_build_object(r.schemaname||'.'||r.tablename,jsonb_build_array(n,h));
  end loop;
  return result;
end $$;
select pg_temp.scoring_fingerprint();`;
const access = `select md5(string_agg(n.nspname||'.'||p.proname||':'||p.proowner||':'||coalesce(p.proacl::text,'')||':'||p.prosecdef::text,',' order by p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private') and p.proname<>'calcular_pontos_temporada';`;
const views = `select md5(string_agg(c.relname||':'||c.relowner||':'||coalesce(c.relacl::text,'')||':'||coalesce(c.reloptions::text,''),',' order by c.relname)) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='v';`;
const definitions = `select md5(string_agg(pg_get_functiondef(p.oid),',' order by p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private');`;
let created = false;
try {
  sql(`create database ${database} template bolao_2026_restore_20261203;`, "postgres");
  created = true;
  const before = sql(fingerprint), beforeAccess = sql(access), beforeViews = sql(views), beforeDefs = sql(definitions);
  const legacy = sql(`select md5(pg_get_functiondef('public.calcular_pontos(integer,integer,integer,integer)'::regprocedure));`);
  // Comparar os rankings das cinco ligas, sem retornar nomes ou posições individuais.
  const rankings = `select set_config('request.jwt.claim.sub',(select user_id::text from public.liga_membros where papel='administrador' limit 1),false);
    select md5(coalesce(string_agg(row_to_json(r)::text,',' order by l.id,r.posicao),'')) from public.ligas l cross join lateral public.obter_ranking_liga(l.id) r;`;
  const beforeRanking = sql(rankings).split("\n").at(-1);
  sql(migration);
  assert.ok(sql(fingerprint) === before, "Conteúdo de tabelas alterado pela migração");
  assert.equal(sql(access), beforeAccess, "Permissões de funções existentes alteradas");
  assert.equal(sql(views), beforeViews, "Permissões/opções das views alteradas");
  assert.equal(sql(`select md5(pg_get_functiondef('public.calcular_pontos(integer,integer,integer,integer)'::regprocedure));`), legacy);
  assert.equal(sql(rankings).split("\n").at(-1), beforeRanking, "Ranking 2026 alterado");
  console.log(`SQL: ${Object.keys(JSON.parse(before)).length} tabelas, cinco rankings, função legada e permissões preservados.`);
  const app = read("js/app.js"), context = vm.createContext({ normalizeTeamKey: v => String(v || "").toLowerCase() });
  vm.runInContext(app.slice(app.indexOf("function isFinished("), app.indexOf("function gameStatusDisplay("))
    + app.slice(app.indexOf("function calculatePredictionPoints("), app.indexOf("function predictionResultLabel(")), context);
  const cases = JSON.parse(sql(`select json_agg(x) from (select ph,pa,gh,ga,y,public.calcular_pontos_temporada(ph,pa,gh,ga,y) as points,
    public.calcular_pontos(ph,pa,gh,ga) as legacy from generate_series(0,5) ph cross join generate_series(0,5) pa cross join generate_series(0,5) gh cross join generate_series(0,5) ga cross join unnest(array[2026,2027,2028,null]::integer[]) y) x;`));
  for (const c of cases) {
    const value = context.points({ gols_casa: c.ph, gols_fora: c.pa }, { gols_casa: c.gh, gols_fora: c.ga, temporada: c.y, status: "encerrado" });
    assert.equal(value, c.points, "Cliente e SQL divergentes");
    if (c.y !== 2027) assert.equal(c.points, c.legacy);
  }
  console.log(`SQL: ${cases.length} casos equivalentes ao cliente; temporadas ausente, 2026 e 2028 preservadas.`);
  assert.equal(sql(`select public.calcular_pontos_temporada(null,2,2,1,2027)=0
    and public.calcular_pontos_temporada(1,null,2,1,2027)=0
    and public.calcular_pontos_temporada(1,2,null,1,2027)=0
    and public.calcular_pontos_temporada(1,2,2,null,2027)=0;`), "t");
  sql(read("supabase/tests/season-scoring.sql"));
  assert.ok(sql(fingerprint) === before, "Fixtures não revertidas integralmente");
  console.log("SQL: rankings, destaques ao vivo, visão, movimento, correção, recuperação, push sem transporte e acesso negado aprovados.");
  sql(rollback);
  assert.equal(sql(definitions), beforeDefs, "Rollback não restaurou definições");
  assert.ok(sql(fingerprint) === before, "Rollback alterou conteúdo");
  console.log("SQL: rollback restaura as definições e preserva todos os dados.");
} finally {
  if (created) sql(`drop database ${database};`, "postgres");
}
