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
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const field={value:''};
const buttons=['picks','closes','approved','welcome','installation','notifications'].map(type=>({dataset:{whatsappTemplate:type},classList:{toggle(_class,active){this.active=active;}}}));
const participant={nome:'Pessoa teste',email:'teste@example.test'};
const context={state:{seasonContext:{ano:2027},whatsappParticipant:participant,adminSnapshot:{round:1,participants:[],openGames:[]}},configuredPoolUrl:()=>base,seasonLabels,buildInstallationMessage,buildNotificationsMessage,$:()=>field,document:{querySelectorAll:()=>buttons},currentRoundNumber:()=>1,appendPoolLinkToWhatsAppMessage:text=>text};
const fn=name=>app.match(new RegExp('function '+name+'\\([^]*?\\n\\}'))[0];
vm.createContext(context);vm.runInContext(['whatsappTemplateText','selectWhatsAppTemplate'].map(fn).join('\n'),context);
for(const [kind,expected] of [['installation',installation],['notifications',notifications]]){
  context.selectWhatsAppTemplate(kind);
  assert.equal(field.value,expected);
  assert.ok(field.value.length<=1200,'Modelo excede o limite de edição');
  assert.deepEqual(buttons.filter(x=>x.classList.active).map(x=>x.dataset.whatsappTemplate),[kind]);
  field.value+='\nAjuste manual'; // O campo permanece editável antes de abrir o WhatsApp.
  assert.match(field.value,/Ajuste manual$/);
}
for(const kind of ['picks','closes','approved','welcome'])assert.ok(context.whatsappTemplateText(kind,participant).startsWith('Olá, Pessoa!'));
context.state.whatsappParticipant=null;field.value='preservado';context.selectWhatsAppTemplate('installation');assert.equal(field.value,'preservado');
assert.doesNotMatch(html,/copyInstallationInstructionsBtn|copyNotificationsInstructionsBtn/);
assert.match(html,/data-whatsapp-template="installation"/);assert.match(html,/data-whatsapp-template="notifications"/);
console.log('Mensagens: textos, links, seleção no WhatsApp, limite de edição e modelos anteriores verificados.');
