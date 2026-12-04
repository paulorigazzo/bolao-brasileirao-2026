// Opt-in: cópia descartável do laboratório já restaurado, sem portas nem rede externa.
// Nunca conecta ao projeto remoto nem altera o banco-base do backup.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";


const docker = process.env.SEASON_TEST_DOCKER || "docker";
const container = "supabase_db_bolao-2027-restore";
const database = `bolao_season_test_${process.pid}`;
assert.match(database, /^bolao_season_test_\d+$/);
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
const fresh=database+'_fresh';
const migration=read('supabase/migrations/20261204120224_prepare_season_onboarding_2027.sql');
const rollback=read('supabase/rollback/rollback_prepare_season_onboarding_2027.sql');
const fingerprint=`select md5(string_agg(object||':'||n||':'||hash,',' order by object)) from (
`+['public.jogos','public.palpites','public.participantes','public.participantes_autorizados','public.temporadas','public.ligas','public.liga_membros','public.configuracoes_bolao','private.jogos_encerrados_snapshot','private.palpites_encerrados_snapshot','private.checkpoints_competitivos','private.ranking_checkpoints'].map(t=>`select '${t}' as object,count(*) as n,md5(coalesce(string_agg(md5(to_jsonb(x)::text),'' order by md5(to_jsonb(x)::text)),'')) as hash from ${t} x`).join(' union all ')+') s;';
let cloned=false,clean=false;
try{
 sql('create database '+database+' template bolao_2026_restore_20261203;','postgres');cloned=true;
 const before=sql(fingerprint);
 const definitionFingerprint="select md5(string_agg(replace(pg_get_functiondef(p.oid),chr(13)||chr(10),chr(10))||':'||p.proowner||':'||coalesce(p.proacl::text,''),',' order by p.oid)) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private');";
 const definitionsBefore=sql(definitionFingerprint);
 sql(migration);
 assert.equal(sql(fingerprint),before,'Migração mudou dados de 2026');
 console.log('Migração compilada: tabelas competitivas de 2026 preservadas.');
 sql(read('supabase/tests/season-onboarding-2026.sql'));
 assert.equal(sql(fingerprint),before,'Teste 2026 não revertido');
 sql(rollback);
 assert.equal(sql(fingerprint),before,'Rollback mudou dados');
 assert.equal(sql(definitionFingerprint),definitionsBefore,'Rollback mudou definições, owners ou permissões');
 console.log('2026 e rollback preservados.');
 const schema=run(['exec',container,'pg_dump','-U','supabase_admin','-d','bolao_2026_restore_20261203','--schema-only','--no-owner']);
 sql('create database '+fresh+' template template0;','postgres');clean=true;
 sql(schema,fresh);sql(migration,fresh);
 console.log('Schema vazio de teste preparado, sem limpar ou modificar o backup-base.');
 sql(read('supabase/tests/season-onboarding-2027.sql'),fresh);
 const race=n=>new Promise((resolve,reject)=>{
  const child=spawn(docker,['exec','-i',container,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','supabase_admin','-d',fresh],{stdio:['pipe','pipe','pipe']});
  let error='';child.stdout.resume();child.stderr.on('data',chunk=>{error+=chunk.toString();});child.on('error',reject);child.on('close',code=>resolve({code,error}));
  child.stdin.end(`begin;select set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true);select set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true);select * from public.aprovar_participante_com_ligas((select id from public.participantes_autorizados where email='member${n}@example.test'),array[]::uuid[],false);select pg_sleep(0.5);commit;`);
 });
 const results=await Promise.all([race(30),race(31)]);
 assert.equal(results.filter(x=>x.code===0).length,1,'Concorrência deve aprovar apenas a última vaga');
 assert.match(results.find(x=>x.code!==0).error,/limite configurado de 30/);
 assert.equal(sql("select count(*) from public.participantes_autorizados where ativo and status='approved';",fresh),'30');
 sql(read('supabase/tests/season-onboarding-capacity.sql'),fresh);
 sql(read('supabase/tests/season-context-integrity.sql'),fresh);
 console.log('2027: inicialização, repetição, recuperação, Standard, limite 30, concorrência e autorização aprovados.');
}finally{if(clean)sql('drop database '+fresh+';','postgres');if(cloned)sql('drop database '+database+';','postgres');}
