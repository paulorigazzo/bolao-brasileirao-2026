import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {isRegistrationInvite,buildRegistrationLink,buildRegistrationInvitation} from '../js/registration-link.js';
import {seasonLabels} from '../js/season-presentation.js';
import {membershipStatus} from '../js/access-control.js';

const corrupted='?cadastro=1\u2060';
assert.equal(new URLSearchParams(corrupted).get('cadastro')==='1',false,'Reprodução do problema original');
for(const search of ['?cadastro=1',corrupted,'?cadastro=1%E2%81%A0','?cadastro=%EF%BB%BF1%E2%80%8B','?cadastro=%20%201%20','?other=ok&cadastro=1%EF%BB%BF']){
  assert.equal(isRegistrationInvite(search),true,search);
}
for(const search of ['', '?cadastro=', '?cadastro=0', '?cadastro=10','?cadastro=01','?cadastro=true','?cadastro=1x','?cadastro=1%E2%81%A02','?cadastro=1%00','?Cadastro=1','?other=cadastro%3D1','?cadastro=1#text']){
  assert.equal(isRegistrationInvite(search),false,search);
}
assert.equal(buildRegistrationLink('https://bolaorigazzo.netlify.app/?other=x&cadastro=1%E2%81%A0#old'),'https://bolaorigazzo.netlify.app/?cadastro=1');
const invitation=buildRegistrationInvitation('https://bolaorigazzo.netlify.app/',seasonLabels({ano:2027}).appName);
assert.match(invitation,/Bolão Brasileirão 2027/);
assert.match(invitation,/celular e time favorito são opcionais/);
assert.match(invitation,/Aguarde minha aprovação/);
assert.doesNotMatch(invitation,/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF<>]/);
const links=invitation.split('\n').filter(line=>line.startsWith('https://'));
assert.deepEqual(links,['https://bolaorigazzo.netlify.app/?cadastro=1','https://bolaorigazzo.netlify.app/central/']);
assert.match(buildRegistrationInvitation('https://example.test/',seasonLabels({ano:2028}).appName),/2028/);

const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const fn=name=>{const match=app.match(new RegExp(`(?:async )?function ${name}\\([^]*?\\n\\}`));assert.ok(match,name);return match[0];};
assert.match(html,/import \{ isRegistrationInvite \} from "\.\/js\/registration-link\.js"/);
assert.doesNotMatch(html,/get\("cadastro"\)===/);
assert.match(html,/id="copyRegistrationInviteBtn"[^>]*type="button"/);
assert.match(app,/copyRegistrationInviteBtn.*addEventListener\("click",copyRegistrationInvite\)/);

function environment({search=corrupted,approved=false,admin=false}={}){
  const stored=new Map(),elements=new Map(),visible=new Map(),events=[],rpcCalls=[],clipboard=[];
  const $=id=>{if(!elements.has(id))elements.set(id,{disabled:false,value:'',textContent:'',setAttribute(){}});return elements.get(id);};
  const state={seasonContext:{ano:2027},user:null,participant:null,membership:null};
  const profile={user_id:'test-user',nome:'Participante teste',email:'participant@example.test'};
  const authorization={nome:'Participante teste',email:profile.email,ativo:approved,status:approved?'approved':'pending'};
  const sb={auth:{signInWithOAuth:async options=>{events.push(options);return {error:null};}},
    from:table=>({select:()=>({eq:()=>({maybeSingle:async()=>({data:approved?(table==='participantes'?profile:authorization):null,error:null})})})}),
    rpc:async(name,args)=>{rpcCalls.push({name,args});return {data:name==='solicitar_participacao_v2'?authorization:[],error:null};}};
  const context={URL,URLSearchParams,console,state,sb,$,document:{activeElement:null,body:{}},isRegistrationInvite,buildRegistrationLink,buildRegistrationInvitation,seasonLabels,membershipStatus,pickDraftScope:null,
    location:{origin:'https://bolaorigazzo.netlify.app',pathname:'/',search},CONFIG:{redirectTo:'https://bolaorigazzo.netlify.app/'},
    REGISTRATION_INTENT_KEY:'intent',REGISTRATION_DRAFT_KEY:'draft',readStoredValue:(_area,key)=>stored.get(key)||null,
    writeStoredValue:(_area,key,value)=>value===null?stored.delete(key):stored.set(key,value),
    persistRegistrationDraft:()=>({name:'Participante teste',phone:null,favoriteTeam:null}),readRegistrationDraft:()=>({name:'Participante teste',phone:null,favoriteTeam:null}),
    validateRegistrationDraft:draft=>Boolean(draft.name),formatBrazilPhone:()=>'',clearMessage(){},message(){},
    show:(id,value)=>visible.set(id,value),loadRegistrationTeams(){events.push('clubs');},
    renderMembershipStatus(){events.push('pending');},renderActivationFailure(error){throw error;},
    loadData:async()=>{events.push('data');return true;},isAdminUser:()=>admin,
    renderEditableProfile(){},applyFavoriteTeamIdentity(){},renderFavoriteTeamSelector(){},stopMembershipStatusPolling(){},
    renderRounds(){},openPushNotificationTarget:()=>false,renderHome(){events.push('home');},startMatchClockRefresh(){},startLiveScoreRefresh(){},
    requestAnimationFrame(){},initializePushPreferences(){},setAdminParticipantsFeedback:(text,type)=>events.push({text,type}),
    navigator:{clipboard:{writeText:async text=>clipboard.push(text)}}};
  vm.createContext(context);
  vm.runInContext(['isRegistrationLink','prepareRegistrationForm','login','requestMembership','loadParticipant','initialize','copyRegistrationInvite'].map(fn).join('\n'),context);
  return {context,state,stored,elements,visible,events,rpcCalls,clipboard};
}

const e=environment();
e.context.prepareRegistrationForm();
assert.equal(e.visible.get('registrationForm'),true);
assert.equal(e.visible.get('loginBtn'),false);
await e.context.login();
const oauth=e.events.find(event=>event?.provider==='google');
assert.equal(oauth.options.redirectTo,'https://bolaorigazzo.netlify.app/?cadastro=1');
assert.equal(e.stored.get('intent'),'1');
e.context.location.search=''; // Retorno OAuth ainda reconhece a intenção guardada.
assert.equal(e.context.isRegistrationLink(),true);
await e.context.initialize({user:{id:'test-user',email:'participant@example.test'}});
assert.deepEqual(e.rpcCalls.map(x=>x.name),['solicitar_participacao_v2']);
assert.equal(e.state.membership.status,'pending');
assert.equal(e.state.membership.ativo,false);
assert.ok(e.events.includes('pending'));
assert.ok(!e.events.includes('data'));

const member=environment({search:'',approved:true});
await member.context.initialize({user:{id:'test-user',email:'participant@example.test'}});
assert.ok(member.events.includes('home'));
assert.deepEqual(member.rpcCalls.map(x=>x.name),['processar_minhas_designacoes_liga']);
const absent=environment({search:''});
await assert.rejects(absent.context.initialize({user:{id:'test-user',email:'participant@example.test'}}),/link de cadastro/);
assert.equal(absent.rpcCalls.length,0,'Entrada comum não cria solicitação silenciosamente');
member.context.prepareRegistrationForm();
assert.ok(!member.visible.has('registrationForm'));

const admin=environment({admin:true,approved:true});
await admin.context.copyRegistrationInvite();
assert.deepEqual(admin.clipboard,[invitation]);
assert.equal(admin.events.at(-1).type,'success');
assert.equal(admin.elements.get('copyRegistrationInviteBtn').disabled,false);
assert.equal(admin.rpcCalls.length,0);
const copyButton=admin.elements.get('copyRegistrationInviteBtn');
copyButton.focus=()=>{admin.context.document.activeElement=copyButton;};
admin.context.document.activeElement=copyButton;
admin.context.navigator.clipboard.writeText=async()=>{admin.context.document.activeElement=admin.context.document.body;};
await admin.context.copyRegistrationInvite();
assert.equal(admin.context.document.activeElement,copyButton,'Foco de teclado perdido após a cópia');
await member.context.copyRegistrationInvite();assert.equal(member.clipboard.length,0);
admin.context.navigator.clipboard.writeText=async()=>{throw Error('denied');};
await admin.context.copyRegistrationInvite();
assert.equal(admin.events.at(-1).type,'error');
assert.equal(admin.elements.get('copyRegistrationInviteBtn').disabled,false);
console.log('Convite: links limpos/invisíveis/inválidos, retorno OAuth, aprovação preservada, acesso existente e cópia ADM aprovados.');
