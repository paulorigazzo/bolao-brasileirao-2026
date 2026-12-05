import assert from 'node:assert/strict';
import {createIndividualPushHandler,loadIndividualPushAudience} from '../netlify/functions/enviar-notificacao-participante.mjs';
import {createIndividualPushController} from '../js/individual-push.js';
const participantId='20270000-0000-4000-8000-000000000002';
const audience={participant:{id:participantId,nome:'Pessoa de teste',email:'member@example.test'},subscriptions:[{id:'device-1',endpoint:'https://push.example.test/device',p256dh:'synthetic',auth:'synthetic'}]};
let current=structuredClone(audience),sent=[],loads=0;
const authorize=async()=>({ok:true,supabase:{}});
const handler=createIndividualPushHandler({authorize,loadAudience:async()=>{loads++;return current;},send:async(sub,payload)=>sent.push({sub,payload})});
const call=async(body,method='POST',target=handler)=>{const r=await target(new Request('https://example.test/.netlify/functions/enviar-notificacao-participante',{method,...(method==='POST'?{body:JSON.stringify(body)}:{})}));assert.equal(r.headers.get('cache-control'),'no-store');return {status:r.status,...await r.json()};};
const body={participantId,message:'Olá!\nTeste de notificação.',mode:'preview'};
assert.equal((await call(body,'GET')).status,405);
for(const status of [401,403]){
 const denied=createIndividualPushHandler({authorize:async()=>({ok:false,status,error:'private'}),loadAudience:async()=>assert.fail('consulta não autorizada'),send:async()=>assert.fail('envio não autorizado')});
 assert.equal((await call(body,'POST',denied)).status,status);
}
for(const invalid of [{message:''},{message:'x'.repeat(501)},{message:'\u0000'},{participantId:'not-a-uuid'},{mode:'broadcast'}])assert.equal((await call({...body,...invalid})).status,400);
assert.equal(loads,0);
const preview=await call(body);assert.equal(preview.devices,1);assert.equal(sent.length,0);
assert.ok(!JSON.stringify(preview).includes('push.example'));
assert.equal((await call({...body,mode:'send'})).status,409);
assert.equal((await call({...body,message:'alterada',mode:'send',audienceVersion:preview.audienceVersion})).status,409);
current.subscriptions.push({...current.subscriptions[0],id:'device-2'});
assert.equal((await call({...body,mode:'send',audienceVersion:preview.audienceVersion})).status,409);
current=structuredClone(audience);
const result=await call({...body,mode:'send',audienceVersion:preview.audienceVersion,selectedUserIds:['someone-else'],url:'https://evil.test',title:'override'});
assert.equal(result.accepted,1);assert.equal(sent.length,1);assert.equal(sent[0].payload.url,'/');assert.equal(sent[0].payload.title,'Mensagem do administrador');assert.equal(sent[0].payload.body,body.message);
current={...audience,subscriptions:[]};assert.equal((await call(body)).code,'no_devices');
current=structuredClone(audience);
for(const code of [404,410,500]){
 const failing=createIndividualPushHandler({authorize,loadAudience:async()=>current,send:async()=>{throw Object.assign(Error('private token endpoint key'),{statusCode:code});}});
 const r=await call({...body,mode:'send',audienceVersion:preview.audienceVersion},'POST',failing);
 assert.equal(r.expired,code===500?0:1);assert.equal(r.failed,code===500?1:0);assert.ok(!JSON.stringify(r).includes('private token'));
}
const unavailable=createIndividualPushHandler({authorize,loadAudience:async()=>{throw Error('private database credential');}});
assert.equal((await call(body,'POST',unavailable)).status,503);

// Exercise the real audience loader: only the selected, approved participant's devices.
let responses,queries=[];
const db={from(table){const trace={table,filters:[]};queries.push(trace);const chain={select(){return chain;},eq(k,v){trace.filters.push([k,v]);return chain;},order(){return chain;},limit(n){trace.limit=n;return Promise.resolve(responses.shift());},maybeSingle(){return Promise.resolve(responses.shift());}};return chain;}};
responses=[{data:{...audience.participant,ativo:true,status:'approved'}},{data:{user_id:'only-selected-user',ativo:true}},{data:audience.subscriptions}];
await loadIndividualPushAudience(db,participantId);
assert.deepEqual(queries[0].filters,[['id',participantId]]);assert.deepEqual(queries[2].filters,[['user_id','only-selected-user'],['ativo',true]]);assert.equal(queries[2].limit,101);
for(const patch of [{ativo:false,status:'approved'},{ativo:true,status:'pending'},{ativo:true,status:'rejected'}]){
 responses=[{data:{...audience.participant,...patch}}];await assert.rejects(loadIndividualPushAudience(db,participantId),/ativo e aprovado/);
}
responses=[{data:{...audience.participant,ativo:true,status:'approved'}},{data:null}];await assert.rejects(loadIndividualPushAudience(db,participantId),/perfil ativo/);
responses=[{data:{...audience.participant,ativo:true,status:'approved'}},{data:{user_id:'only-selected-user',ativo:true}},{data:Array.from({length:101},()=>audience.subscriptions[0])}];await assert.rejects(loadIndividualPushAudience(db,participantId),/limite seguro/);

// Browser controller: confirmation, duplicate-click suppression, editing and focus.
const ids=['individualPushModal','individualPushForm','individualPushMessage','individualPushStatus','individualPushPreview','individualPushSubmit','individualPushCancel','individualPushRecipient'];
const elements=Object.fromEntries(ids.map(id=>[id,{value:'',textContent:'',disabled:false,handlers:{},classList:{add(){},remove(){}},addEventListener(type,fn){(this.handlers[type]??=[]).push(fn);},focus(){doc.activeElement=this;}}]));
const doc={getElementById:id=>elements[id],body:{classList:{add(){},remove(){}}},activeElement:null};
const el=id=>elements['individualPush'+id];
const dispatch=async(id,type,event={})=>Promise.all((el(id).handlers[type]||[]).map(fn=>fn({preventDefault(){},stopPropagation(){},...event})));
let requests=[],resolveRequest,allowed=true;
const controller=createIndividualPushController({document:doc,isAdmin:()=>allowed,request:body=>{requests.push(body);return new Promise(resolve=>{resolveRequest=resolve;});}});
controller.open(audience.participant,{focus(){}});assert.equal(doc.activeElement,el('Message'));
el('Message').value='<img src=x onerror=alert(1)> & texto';
const pending=dispatch('Form','submit');await dispatch('Form','submit');assert.equal(requests.length,1);assert.equal(requests[0].mode,'preview');
resolveRequest({ok:true,audienceVersion:'v1',name:'Pessoa de teste',devices:1,message:el('Message').value});await pending;
assert.ok(el('Preview').textContent.includes('<img'));assert.equal(el('Submit').textContent,'Confirmar envio');
el('Submit').focus();await dispatch('Modal','keydown',{key:'Tab'});assert.equal(doc.activeElement,el('Message'));
await dispatch('Modal','keydown',{key:'Tab',shiftKey:true});assert.equal(doc.activeElement,el('Submit'));
el('Message').value='Mensagem alterada';await dispatch('Message','input');assert.equal(el('Preview').textContent,'');
const again=dispatch('Form','submit');assert.equal(requests.at(-1).mode,'preview');resolveRequest({ok:true,audienceVersion:'v2',name:'Pessoa de teste',devices:1,message:'Mensagem alterada'});await again;
const sending=dispatch('Form','submit');await dispatch('Form','submit');assert.equal(requests.length,3);assert.equal(requests.at(-1).audienceVersion,'v2');
resolveRequest({ok:true,accepted:1,expired:0,failed:0});await sending;assert.equal(el('Submit').disabled,true);assert.ok(el('Status').textContent.includes('Aceitas pelo serviço: 1'));
controller.close();
let restored=false;doc.querySelector=()=>({focus(){restored=true;}});
controller.open(audience.participant,{isConnected:false});controller.close();assert.equal(restored,true);
controller.open(audience.participant);el('Message').value='Sem aparelhos';
const noDevices=dispatch('Form','submit');resolveRequest({ok:false,error:'Este participante não tem aparelhos com notificações ativas.'});await noDevices;
assert.ok(el('Status').textContent.includes('não tem aparelhos'));assert.equal(el('Preview').textContent,'');assert.equal(el('Submit').textContent,'Conferir mensagem');
controller.close();allowed=false;controller.open(audience.participant);assert.equal(el('Message').value,'');
console.log('Notificação individual: autorização, destinatário, prévia, falhas e confirmação validados sem envio real.');
