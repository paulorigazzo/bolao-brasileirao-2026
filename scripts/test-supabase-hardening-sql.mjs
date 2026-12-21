// Opt-in. Executa somente em cópia descartável de um laboratório sem rede/portas.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync,readdirSync} from 'node:fs';

const docker=process.env.SECURITY_TEST_DOCKER||'docker';
const container=process.env.SECURITY_TEST_CONTAINER||'bolao_security_2027_verify_20261221';
const source=process.env.SECURITY_TEST_SOURCE||'bolao_security_source';
const database=`bolao_security_test_${process.pid}`;
assert.match(source,/^bolao_security_[a-z0-9_]+$/);
const run=args=>execFileSync(docker,args,{encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe']});
const inspection=JSON.parse(run(['inspect',container]))[0];
assert.equal(inspection.HostConfig.NetworkMode,'none');
assert.ok(!Object.keys(inspection.HostConfig.PortBindings||{}).length);
assert.ok(!Object.values(inspection.NetworkSettings.Ports||{}).some(x=>x?.length));
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const sql=(query,db=database)=>{
  try{return execFileSync(docker,['exec','-i',container,'psql','-h','/tmp','-U','supabase_admin','-d',db,'-X','-qAt','-v','ON_ERROR_STOP=1'],{input:query,encoding:'utf8',maxBuffer:32*1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe']}).trim();}
  catch(e){throw Error(String(e.stderr||'').split('\n').find(s=>s.startsWith('ERROR:'))||'Falha no SQL isolado; dados privados omitidos.');}
};
const migrationFile=readdirSync(new URL('../supabase/migrations/',import.meta.url)).find(x=>/^\d{14}_harden_supabase_2027.sql$/.test(x));
assert.ok(migrationFile);
const migration=read('supabase/migrations/'+migrationFile);
const rollback=read('supabase/rollback/rollback_harden_supabase_2027.sql');
const tables=JSON.parse(sql("select json_agg(format('%I.%I',schemaname,tablename) order by schemaname,tablename) from pg_tables where schemaname in ('public','private','auth','storage','supabase_migrations');",source));
const fingerprint='select jsonb_object_agg(object,jsonb_build_array(n,hash)) from ('+tables.map(t=>`select '${t}' as object,count(*) as n,md5(coalesce(string_agg(md5(to_jsonb(x)::text),'' order by md5(to_jsonb(x)::text)),'')) as hash from ${t} x`).join(' union all ')+') s;';
const structure=`select jsonb_build_object(
 'functions',(select jsonb_agg(jsonb_build_object('name',p.oid::regprocedure::text,'def',replace(pg_get_functiondef(p.oid),chr(13)||chr(10),chr(10)),'owner',pg_get_userbyid(p.proowner),'acl',(select jsonb_agg(x order by x) from unnest(p.proacl::text[]) x)) order by p.oid::regprocedure::text) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname in ('public','private') and p.prokind='f'),
 'policies',(select jsonb_agg(s order by schemaname,tablename,policyname) from pg_policies s where schemaname in ('public','private')),
 'indexes',(select jsonb_agg(s order by schemaname,tablename,indexname) from pg_indexes s where schemaname in ('public','private')),
 'rls',(select jsonb_agg(jsonb_build_array(n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity) order by n.nspname,c.relname) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname in ('public','private') and c.relkind='r'));`;
let created=false;
try{
 sql(`create database ${database} template ${source};`,'postgres');created=true;
 const before=sql(fingerprint),definitions=sql(structure);
 const scoreCases="select jsonb_agg(jsonb_build_array(ph,pa,gh,ga,y,public.calcular_pontos(ph,pa,gh,ga),public.calcular_pontos_temporada(ph,pa,gh,ga,y)) order by ph,pa,gh,ga,y) from generate_series(0,5) ph cross join generate_series(0,5) pa cross join generate_series(0,5) gh cross join generate_series(0,5) ga cross join unnest(array[2026,2027,2028,null]::int[]) y;";
 const scores=sql(scoreCases);
 sql(migration);
 assert.equal(sql(fingerprint),before,'Migração alterou conteúdo de tabelas');
 assert.equal(sql(scoreCases),scores,'Cálculo de pontos alterado');
 console.log(`CA03/04: ${tables.length} tabelas preservadas; 5.184 combinações de pontuação equivalentes.`);
 sql(read('supabase/tests/supabase-hardening-2027.sql'));
 assert.equal(sql(fingerprint),before,'Fixtures não foram revertidas');
 console.log('CA01/02: autorização, perfis, cadastro, reativação, RLS, favorito, palpites e prazo aprovados.');
 sql(rollback);
 assert.equal(sql(fingerprint),before,'Rollback alterou dados');
 assert.equal(sql(structure),definitions,'Rollback não restaurou definições, ACLs, políticas ou índices');
 console.log('Rollback: dados, funções, owners, ACLs, políticas, índices e RLS restaurados.');
 // Rejeitar drift antes de qualquer mudança e comprovar atomicidade.
 sql("alter function public.atualizar_meu_perfil_v2(text,text) set search_path='pg_catalog';");
 const drift=sql(structure);
 assert.throws(()=>sql(migration),/Definição divergente/);
 assert.equal(sql(structure),drift);
 assert.equal(sql(fingerprint),before);
 console.log('Preflight: alteração externa rejeitada sem aplicação parcial.');
}finally{if(created)sql(`drop database ${database};`,'postgres');}
