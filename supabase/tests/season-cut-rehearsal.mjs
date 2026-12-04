// Opt-in, sem endpoint remoto, sem porta publicada e sem saída da rede interna.
// Evidências privadas fora do repositório; nunca imprimir contas, JWTs ou senhas.
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createHmac, randomBytes, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, realpathSync, unlinkSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const container = 'supabase_db_bolao-2027-restore';
const network = 'bolao-2027-restore-only';
const reference = 'bolao_2026_final_restore_20261204';
const database = `bolao_cut_rehearsal_${process.pid}`;
const recovery = `${database}_recovery`;
const preserved2027 = `${database}_newdata`;
const authName = `bolao-cut-auth-${process.pid}`;
const restName = `bolao-cut-rest-${process.pid}`;
const read = name => readFileSync(path.join(root, name), 'utf8');
const quote = x => `'${String(x).replaceAll("'", "''")}'`;
const ident = x => `"${x.replaceAll('"', '""')}"`;
const output = process.env.BOLAO_CUT_EVIDENCE_DIR;
const backup = process.env.BOLAO_CUT_BACKUP_DIR;
assert.ok(process.argv.includes('--execute-isolated-lab'), 'Ensaio exige opt-in explícito.');
assert.ok(output && path.isAbsolute(output), 'Informe destino privado absoluto para evidências.');
assert.ok(backup && path.isAbsolute(backup), 'Informe o pacote final validado.');
const privateRoot = realpathSync(output);
assert.ok(!privateRoot.toLowerCase().startsWith(realpathSync(root).toLowerCase()), 'Evidências fora do Git.');
for(let directory=privateRoot;;directory=path.dirname(directory)) {
  assert.ok(!existsSync(path.join(directory,'.git')), 'Destino de evidências não pode estar em repositório Git.');
  if(path.dirname(directory)===directory) break;
}
const evidence = path.join(privateRoot, `ensaio-${new Date().toISOString().replace(/[:.]/g, '-')}`);
mkdirSync(evidence);
let stage = 'preflight';
const results = [];
const report = (name, details = {}) => {
  results.push({ name, ...details });
  writeFileSync(path.join(evidence, 'resultado.json'), JSON.stringify({
    started, updated: new Date().toISOString(), database, recovery,
    network, results, status: 'EM_ANDAMENTO', productionWrites: false,
  }, null, 2));
  console.log(`OK: ${name}`);
};
const started = new Date().toISOString();
const docker = (args, options = {}) => execFileSync('docker', args, {
  encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, windowsHide: true,
  stdio: ['pipe', 'pipe', 'pipe'], timeout: 120000, ...options,
});
const sql = (query, db = database) => docker([
  'exec', '-i', container, 'psql', '-X', '-qAt', '-v', 'ON_ERROR_STOP=1',
  '-U', 'supabase_admin', '-d', db,
], { input: query }).trim();
const inspect = name => JSON.parse(docker(['inspect', name]))[0];
const assertIsolation = name => {
  const d = inspect(name);
  assert.deepEqual(Object.keys(d.NetworkSettings.Networks), [network]);
  assert.ok(!Object.values(d.NetworkSettings.Ports || {}).some(p => p?.length));
  assert.ok(Object.values(d.NetworkSettings.Networks).every(n => !n.Gateway && !n.IPv6Gateway));
};
const snapshotSql = tables => `set timezone='UTC'; select json_agg(x order by schemaname,tablename) from (` +
  tables.map(t => `select ${quote(t.schemaname)} as schemaname,${quote(t.tablename)} as tablename,
    count(*)::text as count,md5(coalesce(string_agg(md5(to_jsonb(t)::text),'' order by md5(to_jsonb(t)::text)),'')) as digest
    from ${ident(t.schemaname)}.${ident(t.tablename)} t`).join(' union all ') + ') x;';
const structure = db => docker(['exec', container, 'pg_dump', '-U', 'supabase_admin', '-d', db,
  '--schema-only', '--schema=public', '--schema=private']).replace(/^\\(?:un)?restrict .+\r?\n/gm, '');
const digest = x => createHash('sha256').update(x).digest('hex');
const snapshot = (db = database) => JSON.parse(sql(snapshotSql(tables), db));
const check = (name, action) => { stage = name; action(); report(name); };
const expectFailure = (query, marker, db = database) => {
  let error;
  try { sql(query, db); } catch (caught) { error = caught; }
  assert.ok(error && String(error.stderr).includes(marker), 'Falha esperada não comprovada.');
};
let tables, expected, beforeReference, schemaBefore;
let authStarted = false, restStarted = false;
const localSecret = randomBytes(48).toString('base64url');
const jwt = claims => {
  const head = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify({ iat: Math.floor(Date.now()/1000), exp: Math.floor(Date.now()/1000)+3600, ...claims })).toString('base64url');
  return `${head}.${body}.${createHmac('sha256', localSecret).update(`${head}.${body}`).digest('base64url')}`;
};
const serviceJwt = jwt({ role: 'service_role', iss: 'supabase', ref: 'isolated-cut-lab' });
// curl dentro do container: tokens apenas em stdin, não em argumentos ou logs.
const request = (service, route, method = 'GET', body, token = serviceJwt) => {
  assert.ok(['/health','/settings','/admin/users','/token','/logout','/user','/rpc/obter_contexto_temporada','/rpc/definir_limite_participantes_ativos'].some(p => route.split('?')[0] === p || route.startsWith('/admin/users/')));
  const port = service === authName ? 9999 : 3000;
  const conf = [
    `url = ${JSON.stringify(`http://${service}:${port}${route}`)}`,
    `request = ${JSON.stringify(method)}`, 'silent', 'show-error', 'max-time = 15',
    `header = ${JSON.stringify(`Authorization: Bearer ${token}`)}`,
    'header = "Content-Type: application/json"',
    'write-out = "\\n%{http_code}"',
    ...(body === undefined ? [] : [`data = ${JSON.stringify(JSON.stringify(body))}`]),
  ].join('\n');
  const raw = docker(['exec','-i',container,'curl','--config','-'], { input: conf });
  const pos = raw.lastIndexOf('\n');
  const text = raw.slice(0,pos);
  return { status: Number(raw.slice(pos+1)), data: text ? JSON.parse(text) : null };
};
const waitHealthy = async () => {
  for (let n=0;n<20;n++) {
    try { if (request(authName, '/health').status === 200) return; } catch { /* inicialização */ }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error('LOCAL_AUTH_NOT_READY');
};
const startServices = async () => {
  // Somente uma URL local conhecida, nunca ambiente/segredos de produção.
  assertIsolation('supabase_auth_bolao-2027-restore');
  assertIsolation('supabase_rest_bolao-2027-restore');
  const original = inspect('supabase_auth_bolao-2027-restore');
  assert.equal(original.Config.Image,'public.ecr.aws/supabase/gotrue:v2.197.0');
  const entry = original.Config.Env.find(e => e.startsWith('GOTRUE_DB_DATABASE_URL='));
  const dbUrl = new URL(entry.slice('GOTRUE_DB_DATABASE_URL='.length));
  assert.equal(dbUrl.hostname, container);
  assert.equal(dbUrl.username, 'supabase_auth_admin');
  dbUrl.pathname = `/${database}`;
  // Arquivo efêmero local fora do OneDrive: não sincronizar credenciais do laboratório.
  const envFile = path.join(process.env.LOCALAPPDATA,'Bolao2027','connection-tool',`cut-env-${process.pid}.tmp`);
  const env = {
    GOTRUE_API_HOST:'0.0.0.0', GOTRUE_API_PORT:'9999',
    GOTRUE_DB_DRIVER:'postgres', GOTRUE_DB_DATABASE_URL:dbUrl.toString(),
    API_EXTERNAL_URL:`http://${authName}:9999`, GOTRUE_SITE_URL:'http://isolated.invalid',
    GOTRUE_JWT_SECRET:localSecret, GOTRUE_JWT_ADMIN_ROLES:'service_role',
    GOTRUE_JWT_AUD:'authenticated', GOTRUE_JWT_DEFAULT_GROUP_NAME:'authenticated',
    GOTRUE_JWT_EXP:'3600', GOTRUE_DISABLE_SIGNUP:'true',
    GOTRUE_EXTERNAL_EMAIL_ENABLED:'true', GOTRUE_MAILER_AUTOCONFIRM:'true',
    GOTRUE_EXTERNAL_PHONE_ENABLED:'false', GOTRUE_EXTERNAL_ANONYMOUS_USERS_ENABLED:'false',
    GOTRUE_SECURITY_REFRESH_TOKEN_ROTATION_ENABLED:'true',
  };
  writeFileSync(envFile, Object.entries(env).map(([k,v]) => `${k}=${v}`).join('\n'), { mode: 0o600 });
  try {
    docker(['run','-d','--pull=never','--name',authName,'--network',network,'--env-file',envFile,original.Config.Image]);
    authStarted = true;
  } finally { unlinkSync(envFile); }
  assertIsolation(authName);
  await waitHealthy();
  const originalRest = inspect('supabase_rest_bolao-2027-restore');
  assert.equal(originalRest.Config.Image,'public.ecr.aws/supabase/postgrest:v16.5');
  const uri = new URL(originalRest.Config.Env.find(e => e.startsWith('PGRST_DB_URI=')).slice('PGRST_DB_URI='.length));
  assert.equal(uri.hostname, container);
  uri.pathname = `/${database}`;
  writeFileSync(envFile, `PGRST_DB_URI=${uri}\nPGRST_JWT_SECRET=${localSecret}\nPGRST_DB_SCHEMAS=public\nPGRST_DB_EXTRA_SEARCH_PATH=extensions\nPGRST_DB_ANON_ROLE=anon\nPGRST_DB_MAX_ROWS=1000\n`, { mode:0o600 });
  try {
    docker(['run','-d','--pull=never','--name',restName,'--network',network,'--env-file',envFile,originalRest.Config.Image]);
    restStarted = true;
  } finally { unlinkSync(envFile); }
  assertIsolation(restName);
};

try {
  assertIsolation(container);
  assert.equal(JSON.parse(docker(['network','inspect',network]))[0].Internal, true);
  assert.match(database, /^bolao_cut_rehearsal_\d+$/);
  stage = 'fotografia de referência';
  tables = JSON.parse(sql("select json_agg(x order by schemaname,tablename) from (select schemaname,tablename from pg_tables where schemaname in ('public','private','auth','storage','supabase_migrations')) x;",reference));
  beforeReference = snapshot(reference);
  const sourceCatalog = JSON.parse(readFileSync(path.join(backup,'catalogo-e-contagens.json'),'utf8').replace(/^\uFEFF/,''));
  const validation = JSON.parse(readFileSync(path.join(backup,'VALIDACAO.json'),'utf8').replace(/^\uFEFF/,''));
  assert.equal(validation.status,'BACKUP_FINAL_RESTAURADO_E_VALIDADO');
  assert.equal(sourceCatalog.project_ref,'hfrygykchiqhxcgabedm');
  const hashes = readFileSync(path.join(backup,'SHA256SUMS.txt'),'utf8').replace(/^\uFEFF/,'').split(/\r?\n/);
  for(const name of ['banco.dump','catalogo-e-contagens.json','VALIDACAO.json']) {
    const entry=hashes.find(line=>line.endsWith(`  ${name}`));
    assert.ok(entry);
    assert.equal(digest(readFileSync(path.join(backup,name))),entry.slice(0,64));
  }
  const sourceCounts = [...sourceCatalog.counts].sort((a,b)=>(a.schemaname+'.'+a.tablename).localeCompare(b.schemaname+'.'+b.tablename,'en',{caseFirst:'upper'}));
  // Comparação por chave, sem depender da collation do cluster ou do Windows.
  assert.equal(beforeReference.length,sourceCounts.length);
  for(const t of sourceCounts) assert.deepEqual(beforeReference.find(r=>r.schemaname===t.schemaname&&r.tablename===t.tablename),t);
  assert.equal(tables.length,71);
  assert.equal(beforeReference.find(t=>t.schemaname==='public'&&t.tablename==='jogos').count,'380');
  assert.equal(beforeReference.find(t=>t.schemaname==='public'&&t.tablename==='palpites').count,'3374');
  sql(`create database ${database} template ${reference};`,'postgres');
  assert.deepEqual(snapshot(),beforeReference);
  expected = beforeReference.filter(t=>['public','private'].includes(t.schemaname));
  const manifest = values => `create temp table cut_expected(schemaname text,tablename text,expected_count text,expected_digest text,primary key(schemaname,tablename)); insert into cut_expected values ${values.map(t=>`(${[t.schemaname,t.tablename,t.count,t.digest].map(quote).join(',')})`).join(',')};`;
  const operation = read('supabase/operations/limpar-2026-ensaio.sql');
  const cut = operationText => manifest(expected) + operationText;
  schemaBefore = digest(structure(database));
  const sequencesSql="select json_agg(x order by schemaname,sequencename) from (select schemaname,sequencename,last_value from pg_sequences where schemaname in ('public','private')) x;";
  const sequencesBefore=sql(sequencesSql);
  report('Cópia do backup final e isolamento', { tables:71 });

  check('Recusa de outro banco',()=>expectFailure(manifest(expected)+operation,'CUT_LAB_ONLY','postgres'));

  check('Recusa de catálogo inesperado',()=>{
    sql('create table public.cut_unexpected_test(id integer);');
    try { expectFailure(cut(operation),'CUT_CATALOG_CHANGED'); }
    finally { sql('drop table public.cut_unexpected_test;'); }
    assert.deepEqual(snapshot(),beforeReference);
  });
  check('Recusa de conteúdo divergente',()=>{
    const bad = expected.map((t,i)=>i===0 ? {...t,count:'999999'} : t);
    expectFailure(manifest(bad)+operation,'CUT_CONTENT_CHANGED');
    assert.deepEqual(snapshot(),beforeReference);
  });
  check('Recusa de papel não administrativo',()=>{
    expectFailure(manifest(expected)+operation.replace('begin;','begin; set local role authenticated;'),'CUT_LAB_ONLY');
    assert.deepEqual(snapshot(),beforeReference);
  });
  for (const checkpoint of ['PROTECTIONS','CHILDREN','COMMIT']) check(`Rollback em ${checkpoint}`,()=>{
    expectFailure(cut(operation.replace(`-- TEST_CHECKPOINT_${checkpoint}`,"do $$ begin raise exception 'CUT_INJECTED_FAILURE'; end $$;")),'CUT_INJECTED_FAILURE');
    assert.deepEqual(snapshot(),beforeReference);
    assert.equal(digest(structure(database)),schemaBefore);
    assert.equal(sql(sequencesSql),sequencesBefore);
  });
  const t0=Date.now();
  check('Limpeza transacional de 2026',()=>{
    sql(cut(operation));
    assert.ok(snapshot().filter(t=>['public','private'].includes(t.schemaname)).every(t=>t.count==='0'));
    assert.equal(digest(structure(database)),schemaBefore);
    assert.deepEqual(snapshot().filter(t=>t.schemaname==='auth'),beforeReference.filter(t=>t.schemaname==='auth'));
    assert.equal(sql(sequencesSql),sequencesBefore);
  });
  report('Duração da limpeza', {seconds:(Date.now()-t0)/1000});
  check('Repetição da limpeza recusada',()=>expectFailure(cut(operation),'CUT_CONTENT_CHANGED'));

  stage='API local de autenticação';
  await startServices();
  report('Auth e REST locais sem portas, OAuth ou SMTP externo');
  const users = JSON.parse(sql('select json_agg(id order by id) from auth.users;'));
  const accountsBefore = users.length;
  assert.equal(accountsBefore,Number(beforeReference.find(t=>t.schemaname==='auth'&&t.tablename==='users').count));
  // Não ler tokens/senhas reais. deleteUser é testado apenas na cópia privada.
  const deleteAccount = id => assert.equal(request(authName,`/admin/users/${id}`,'DELETE',{should_soft_delete:false}).status,200,'Falha na exclusão pela API oficial.');
  let injected=false;
  try {
    for(let i=0;i<users.length;i++) { deleteAccount(users[i]); if(i===4) throw new Error('CUT_AUTH_INJECTED_FAILURE'); }
  } catch(error) {
    if(error.message!=='CUT_AUTH_INJECTED_FAILURE') throw error;
    injected=true;
  }
  assert.ok(injected);
  const remaining=JSON.parse(sql('select json_agg(id order by id) from auth.users;'));
  assert.equal(remaining.length,accountsBefore-5);
  assert.ok(remaining.every(id=>users.includes(id)),'Inventário Auth divergente após a falha.');
  report('Falha parcial Auth injetada; inventário reconferido antes de retomar', {remaining:remaining.length});
  for(const id of remaining) deleteAccount(id);
  assert.equal(sql('select count(*) from auth.users;'),'0');
  assert.equal(sql('select count(*) from auth.sessions;'),'0');
  assert.equal(sql('select count(*) from auth.refresh_tokens;'),'0');
  report('Contas e sessões removidas pela API oficial', {deleted:accountsBefore});

  // Tokens e identidade NOVOS e fictícios; não se autentica nenhum participante.
  const adminId='20270000-0000-0000-0000-000000000001';
  const password=randomBytes(24).toString('base64url');
  const created=request(authName,'/admin/users','POST',{id:adminId,email:'admin@example.test',password,email_confirm:true});
  assert.equal(created.status,200);
  assert.equal(created.data.id,adminId);
  const login=request(authName,'/token?grant_type=password','POST',{email:'admin@example.test',password});
  assert.equal(login.status,200);
  const session=login.data;
  assert.equal(request(authName,'/logout?scope=global','POST',undefined,session.access_token).status,204);
  assert.ok(request(authName,'/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token}).status>=400);
  assert.equal(sql(`select count(*) from auth.sessions where user_id=${quote(adminId)}::uuid;`),'0');
  report('Logout global e recusa de renovação de sessão fictícia');
  // Prazo obrigatório de manutenção: prova da barreira, sem reduzir TTL de produção.
  const reopeningDeadline=Date.now()+2100;
  const assertDeadline=()=>assert.ok(Date.now()>=reopeningDeadline,'CUT_OLD_JWT_NOT_EXPIRED');
  assert.throws(assertDeadline,/CUT_OLD_JWT_NOT_EXPIRED/);
  await new Promise(resolve=>setTimeout(resolve,2200));
  assertDeadline();
  report('Barreira de prazo impede abertura antecipada', {synthetic:true,productionTtlVerified:false});

  check('Inicialização de 2027 e repetição',()=>{
    const init=`select private.inicializar_temporada_2027(${quote(adminId)},'admin@example.test','Administrador teste');`;
    const first=JSON.parse(sql(init)),second=JSON.parse(sql(init));
    assert.equal(first.standard_id,second.standard_id);
    assert.equal(second.repetida,true);
    assert.equal(sql('select count(*) from public.ligas;'),'1');
    assert.equal(sql('select count(*) from public.participantes_autorizados where administrador and ativo;'),'1');
    assert.equal(sql('select public.obter_limite_participantes_ativos();'),'30');
  });
  stage='token expirado e REST';
  const expired=jwt({role:'authenticated',aud:'authenticated',sub:adminId,email:'admin@example.test',exp:Math.floor(Date.now()/1000)-120});
  const expiredResult=request(restName,'/rpc/obter_contexto_temporada','POST',{},expired);
  assert.equal(expiredResult.status,401);
  // Ainda válido após logout: risco conhecido, não tratar logout como invalidação JWT.
  const activeAfterLogout=request(restName,'/rpc/obter_contexto_temporada','POST',{},session.access_token);
  assert.equal(activeAfterLogout.status,200);
  report('REST rejeita JWT expirado; JWT válido após logout exige manutenção', {expiredStatus:401,validAfterLogoutStatus:200});

  check('Proteções restauradas, acesso e recuperação do administrador',()=>{
    sql(read('supabase/tests/season-cut-2027.sql'));
    assert.equal(digest(structure(database)),schemaBefore);
  });

  stage='capacidade e concorrência';
  sql(read('supabase/tests/season-cut-capacity.sql'));
  const race = n => new Promise((resolve,reject)=>{
    const child=spawn('docker',['exec','-i',container,'psql','-X','-qAt','-v','ON_ERROR_STOP=1','-U','supabase_admin','-d',database],{windowsHide:true,stdio:['pipe','pipe','pipe']});
    let stderr='';child.stdout.resume();child.stderr.on('data',chunk=>{stderr+=chunk;});child.on('error',reject);child.on('close',code=>resolve({code,stderr}));
    child.stdin.end(`begin; select set_config('request.jwt.claim.sub','20270000-0000-0000-0000-000000000001',true); select set_config('request.jwt.claims','{"sub":"20270000-0000-0000-0000-000000000001","email":"admin@example.test","role":"authenticated"}',true); select * from public.aprovar_participante_com_ligas((select id from public.participantes_autorizados where email='member${n}@example.test'),array[]::uuid[],false); select pg_sleep(0.5); commit;`);
  });
  const raced=await Promise.all([race(30),race(31)]);
  assert.equal(raced.filter(r=>r.code===0).length,1);
  assert.match(raced.find(r=>r.code!==0).stderr,/limite configurado de 30/);
  assert.equal(sql("select count(*) from public.participantes_autorizados where ativo and status='approved';"),'30');
  sql(read('supabase/tests/season-onboarding-capacity.sql'));
  report('Limite 30, rejeição do 31º e concorrência pela última vaga');

  // Recuperação separada: NÃO sobrescrever os novos registros de 2027.
  stage='preservação pré-recuperação';
  const state2027=snapshot();
  const recoveryExport=path.join(evidence,'estado-2027-antes-da-recuperacao.dump');
  const bytes=docker(['exec',container,'pg_dump','-U','supabase_admin','-d',database,'--format=custom',
    '--schema=public','--schema=private','--schema=auth','--schema=storage','--schema=supabase_migrations'],{encoding:null});
  writeFileSync(recoveryExport,bytes);
  writeFileSync(path.join(evidence,'estado-2027.sha256'),digest(bytes));
  const tRecovery=Date.now();
  sql(`create database ${recovery} template template0;`,'postgres');
  sql('drop schema public; create schema extensions; create extension pgcrypto with schema extensions; create extension "uuid-ossp" with schema extensions; create extension pg_stat_statements with schema extensions;',recovery);
  const containerDump=`/tmp/bolao-cut-recovery-${process.pid}.dump`;
  docker(['cp',path.join(backup,'banco.dump'),`${container}:${containerDump}`]);
  docker(['exec',container,'pg_restore','-U','supabase_admin','-d',recovery,'--exit-on-error','--single-transaction',containerDump]);
  assert.deepEqual(snapshot(recovery),beforeReference);
  assert.deepEqual(snapshot(),state2027);
  report('Recuperação de 2026 em outro banco preserva os novos dados de 2027', {tables:71,seconds:(Date.now()-tRecovery)/1000});
  stage='restauração do pacote com novos dados de 2027';
  sql(`create database ${preserved2027} template template0;`,'postgres');
  sql('drop schema public; create schema extensions; create extension pgcrypto with schema extensions; create extension "uuid-ossp" with schema extensions; create extension pg_stat_statements with schema extensions;',preserved2027);
  const newdataDump=`/tmp/bolao-cut-newdata-${process.pid}.dump`;
  docker(['cp',recoveryExport,`${container}:${newdataDump}`]);
  docker(['exec',container,'pg_restore','-U','supabase_admin','-d',preserved2027,'--exit-on-error','--single-transaction',newdataDump]);
  assert.deepEqual(snapshot(preserved2027),state2027);
  report('Pacote de preservação de 2027 também restaurado e conferido', {tables:71});
  assert.deepEqual(snapshot(reference),beforeReference);
  report('Banco de referência final preservado');
  writeFileSync(path.join(evidence,'resultado.json'),JSON.stringify({started,finished:new Date().toISOString(),
    database,recovery,preserved2027,network,results,status:'ENSAIO_BANCO_E_AUTH_VALIDADO_COM_LIMITES',productionWrites:false,
    limitations:['Não é homologação integral do app ou autorização de corte.','TTL máximo e configuração Auth de produção devem ser conferidos antes de autorizar abertura.','REST permaneceu acessível apenas dentro da rede isolada para provar comportamento JWT; produção permanece com Data API desativada.','Auth local v2.197.0; OAuth real, aparelhos, reativação/envio push e produção não exercitados.','Contas de 2027 do ensaio são fictícias; identidade real exige conferência privada.','Recuperação recria 2026 em banco separado: não concilia automaticamente dados novos.'],
  },null,2));
  console.log('Ensaio concluído. Evidências privadas gravadas; produção preservada.');
} catch(error) {
  writeFileSync(path.join(evidence,'falha.json'),JSON.stringify({stage,failed:new Date().toISOString(),type:error.name,
    actual:typeof error.actual==='number'?error.actual:undefined,expected:typeof error.expected==='number'?error.expected:undefined,productionWrites:false},null,2));
  console.error(`Ensaio interrompido na etapa: ${stage}. Sem impressão de dados privados.`);
  process.exitCode=1;
} finally {
  for (const [name,created] of [[restName,restStarted],[authName,authStarted]]) if(created) {
    try { docker(['rm','-f',name]); } catch { console.error('Serviço de ensaio requer conferência local.');process.exitCode=1; }
  }
  // Bancos de trabalho preservados para revisão; não apagar automaticamente.
}
