import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { participantSeasonKey, publicSeasonKey, readStoredValue, writeStoredValue, browserStorage } from '../js/season-storage.js';
import { chooseActiveLeague, persistActiveLeague } from '../js/league-context.js';
import { currentPushSubscription, createPushSubscription, subscriptionRow } from '../js/web-push.js';

const year2027={ano:2027,temporada_id:'season-2027'},year2026={ano:2026,temporada_id:'season-2026'};
const store=new Map();
const storage={getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,value),removeItem:key=>store.delete(key)};
const environment={sessionStorage:storage,localStorage:storage};
assert.notEqual(publicSeasonKey('registration-draft',2026),publicSeasonKey('registration-draft',2027));
assert.equal(publicSeasonKey('registration-draft',NaN),null);
assert.equal(participantSeasonKey('pick-drafts',null,year2027),null);
assert.equal(participantSeasonKey('pick-drafts','a',null),null);
assert.equal(participantSeasonKey('pick-drafts','a',{...year2027,temporada_id:'  '}),null);
assert.equal(participantSeasonKey('pick-drafts','a',{...year2027,temporada_id:{}}),null);
assert.notEqual(participantSeasonKey('push-activation-prompt','a',year2027),participantSeasonKey('push-activation-prompt','a',year2026));
const key=(user,context=year2027)=>participantSeasonKey('pick-drafts',user,context);
assert.notEqual(key('a'),key('b'));
assert.notEqual(key('a'),key('a',year2026));
assert.notEqual(key('a'),key('a',{...year2027,temporada_id:'another-season'}));
for(const method of ['getItem','setItem','removeItem']) {
  const blocked={sessionStorage:{...storage,[method](){throw Error('blocked');}}};
  assert.doesNotThrow(()=>readStoredValue('sessionStorage','key',null,blocked));
  assert.doesNotThrow(()=>writeStoredValue('sessionStorage','key','value',blocked));
  assert.doesNotThrow(()=>writeStoredValue('sessionStorage','key',null,blocked));
}
const denied=Object.defineProperty({},'sessionStorage',{get(){throw Error('blocked');}});
assert.equal(browserStorage('sessionStorage',denied),null);
assert.equal(readStoredValue('sessionStorage','key','fallback',denied),'fallback');
assert.equal(writeStoredValue('sessionStorage','key','value',denied),false);

const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const runtime={state:{user:{id:'a'},seasonContext:year2027,pickDrafts:{}},participantSeasonKey,
  readStoredValue:(kind,k,fallback)=>readStoredValue(kind,k,fallback,environment),
  writeStoredValue:(kind,k,value)=>writeStoredValue(kind,k,value,environment),console};
vm.createContext(runtime);
vm.runInContext('let pickDraftScope=null;'+app.slice(app.indexOf('function pickDraftStorageKey('),app.indexOf('function pickDraft(gameId)')),runtime);
store.set('bolao-pick-drafts',JSON.stringify({77:{gols_casa:'9',gols_fora:'9'}}));
store.set(key('a',year2026),JSON.stringify({77:{gols_casa:'8',gols_fora:'8'}}));
runtime.loadPickDrafts();
assert.equal(Object.keys(runtime.state.pickDrafts).length,0);
runtime.state.pickDrafts={77:{gols_casa:'1',gols_fora:'2'}};
runtime.persistPickDrafts();
assert.equal(JSON.parse(store.get(key('a')))[77].gols_casa,'1');
runtime.state.user={id:'b'};runtime.loadPickDrafts();
assert.equal(Object.keys(runtime.state.pickDrafts).length,0);
runtime.state.user={id:'a'};runtime.loadPickDrafts();
assert.equal(runtime.state.pickDrafts[77].gols_fora,'2');
runtime.state.seasonContext={ano:2028,temporada_id:'season-2028'};runtime.loadPickDrafts();
assert.equal(Object.keys(runtime.state.pickDrafts).length,0);
runtime.state.seasonContext=null;runtime.loadPickDrafts();runtime.persistPickDrafts();
assert.equal(Object.keys(runtime.state.pickDrafts).length,0);
assert.equal(store.get('bolao-pick-drafts'),JSON.stringify({77:{gols_casa:'9',gols_fora:'9'}}));
runtime.state.seasonContext=year2027;runtime.state.user={id:'blocked'};
runtime.readStoredValue=(kind,k,fallback)=>readStoredValue(kind,k,fallback,denied);
runtime.writeStoredValue=(kind,k,value)=>writeStoredValue(kind,k,value,denied);
runtime.loadPickDrafts();runtime.state.pickDrafts={77:{gols_casa:'2',gols_fora:'0'}};runtime.persistPickDrafts();runtime.loadPickDrafts();
assert.equal(runtime.state.pickDrafts[77].gols_casa,'2','Sem armazenamento, preservar memória da mesma sessão.');

const leagues=[{liga_id:'standard',liga_tipo:'standard'},{liga_id:'private',liga_tipo:'privada'}];
store.set('bolao-active-league:a','private');
assert.equal(chooseActiveLeague(leagues,{userId:'a',seasonContext:year2027,storage}).liga_id,'standard');
persistActiveLeague(leagues[1],{userId:'a',seasonContext:year2027,storage});
assert.equal(chooseActiveLeague(leagues,{userId:'a',seasonContext:year2027,storage}).liga_id,'private');
assert.equal(chooseActiveLeague(leagues,{userId:'b',seasonContext:year2027,storage}).liga_id,'standard');
assert.equal(chooseActiveLeague(leagues,{userId:'a',seasonContext:year2026,storage}).liga_id,'standard');

let removed=0,subscribed=0,writes=0;
const fresh={endpoint:'https://push.invalid/new',toJSON:()=>({endpoint:'https://push.invalid/new',keys:{p256dh:'synthetic-public-key',auth:'synthetic-auth'}})};
const old={endpoint:'https://push.invalid/old',unsubscribe:async()=>{removed++;}};
const registration={pushManager:{getSubscription:async()=>old,subscribe:async options=>{assert.equal(options.userVisibleOnly,true);subscribed++;return fresh;}}};
const nodes={enablePushBtn:{},pushPreferenceStatus:{}};
const push={state:{user:{id:'new-user'},seasonContext:year2027,pushSubscription:null},APP_VERSION:'test',
  window:{},supportsWebPush:()=>true,navigator:{serviceWorker:{register:async()=>registration}},
  currentPushSubscription,createPushSubscription,subscriptionRow,participantSeasonKey,
  Notification:{permission:'granted'},sessionToken:async()=>'synthetic-local-session',
  fetch:async()=>({ok:true,json:async()=>({publicKey:'AQID'})}),$ :id=>nodes[id],
  renderPushPreferences(){},schedulePushActivationPrompt(){},console,
  sb:{from:()=>({select(){return this;},eq(){return this;},then:resolve=>Promise.resolve({data:[],error:null}).then(resolve),upsert:async row=>{assert.equal(row.user_id,'new-user');assert.equal(row.endpoint,fresh.endpoint);writes++;return {error:null};}})}};
vm.createContext(push);
vm.runInContext(app.slice(app.indexOf('async function initializePushPreferences('),app.indexOf('async function sessionToken('))+
  app.slice(app.indexOf('async function enablePushNotifications('),app.indexOf('async function disablePushNotifications(')),push);
await push.initializePushPreferences();
assert.equal(push.state.pushSubscription,null);
assert.equal(writes,0);assert.equal(removed,0);assert.equal(subscribed,0);
await push.enablePushNotifications();
assert.equal(removed,1);assert.equal(subscribed,1);assert.equal(writes,1);
assert.equal(push.state.pushSubscription,fresh);
console.log('Estados anuais: participantes/temporadas isolados, legado ignorado, armazenamento bloqueado seguro e push renovado somente após ação explícita.');
