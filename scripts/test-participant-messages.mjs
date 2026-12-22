import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {buildInstallationMessage,buildNotificationsMessage} from '../js/participant-messages.js';
import {seasonLabels} from '../js/season-presentation.js';

const base='https://bolaorigazzo.netlify.app/?cadastro=1%E2%81%A0#old';
const name=seasonLabels({ano:2027}).appName;
const installation=buildInstallationMessage(base,name);
const notifications=buildNotificationsMessage(base,name);
assert.match(installation,/Android — Chrome/);
assert.match(installation,/iPhone — Safari/);
assert.match(installation,/Bolão de 2026 instalado/);
assert.match(installation,/mesma conta Google do cadastro/);
assert.match(notifications,/cada aparelho/);
assert.match(notifications,/Ativar lembretes/);
assert.match(notifications,/instale primeiro pelo Safari/);
for(const [text,links] of [[installation,['https://bolaorigazzo.netlify.app/','https://bolaorigazzo.netlify.app/central/#recursos-celular']],[notifications,['https://bolaorigazzo.netlify.app/central/#notificacoes']]]){
  assert.deepEqual(text.split('\n').filter(x=>x.startsWith('https://')),links);
  assert.doesNotMatch(text,/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF<>]/);
}
const app=readFileSync(new URL('../js/app.js',import.meta.url),'utf8');
const handler=app.match(/async function copyParticipantInstructions\([^]*?\n\}/)[0];
for(const kind of ['installation','notifications']){
  const button={disabled:false,focus(){context.document.activeElement=button;}};
  const copied=[],feedback=[];
  let admin=true,release;
  const context={isAdminUser:()=>admin,$:()=>button,document:{activeElement:button,body:{}},navigator:{clipboard:{writeText:async text=>copied.push(text)}},location:{origin:'https://bolaorigazzo.netlify.app',pathname:'/'},state:{seasonContext:{ano:2027}},seasonLabels,buildInstallationMessage,buildNotificationsMessage,setAdminParticipantsFeedback:(text,type)=>feedback.push({text,type})};
  vm.createContext(context);vm.runInContext(handler,context);
  await context.copyParticipantInstructions(kind);
  assert.deepEqual(copied,[kind==='installation'?installation:notifications]);
  assert.equal(feedback.at(-1).type,'success');assert.equal(button.disabled,false);
  admin=false;await context.copyParticipantInstructions(kind);assert.equal(copied.length,1);
  admin=true;
  context.navigator.clipboard.writeText=()=>new Promise(resolve=>{release=resolve;});
  const pending=context.copyParticipantInstructions(kind);
  assert.equal(button.disabled,true);
  await context.copyParticipantInstructions(kind); // Não duplica durante a cópia.
  context.document.activeElement=context.document.body;release();await pending;
  assert.equal(button.disabled,false);assert.equal(context.document.activeElement,button);
  context.navigator.clipboard.writeText=async()=>{throw Error('denied');};
  await context.copyParticipantInstructions(kind);
  assert.equal(feedback.at(-1).type,'error');assert.equal(button.disabled,false);
}
console.log('Mensagens: conteúdo aprovado, links limpos, cópia ADM, concorrência, erro e foco verificados.');
