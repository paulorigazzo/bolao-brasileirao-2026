import webpush from "web-push";
import {createHash} from "node:crypto";
import {jsonResponse,methodNotAllowed,requireAdmin,requireEnv} from "./_api-helpers.mjs";

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const noStore={"cache-control":"no-store"};
const reply=(body,status=200)=>jsonResponse(body,status,noStore);
const fail=(message,status=400)=>Object.assign(new Error(message),{publicStatus:status});
const pushEnv=name=>globalThis.Netlify?.env?.get?.(name)||requireEnv(name);

export async function loadIndividualPushAudience(supabase,participantId){
  const {data:participant,error}=await supabase.from("participantes_autorizados")
    .select("id,nome,email,ativo,status").eq("id",participantId).maybeSingle();
  if(error)throw error;
  if(!participant||participant.ativo!==true||participant.status!=="approved")throw fail("Participante não está ativo e aprovado.",409);
  const profile=await supabase.from("participantes").select("user_id,ativo")
    .eq("email",participant.email).maybeSingle();
  if(profile.error)throw profile.error;
  if(!profile.data?.ativo)throw fail("Participante ainda não possui perfil ativo.",409);
  const devices=await supabase.from("push_subscriptions").select("id,endpoint,p256dh,auth")
    .eq("user_id",profile.data.user_id).eq("ativo",true).order("id").limit(101);
  if(devices.error)throw devices.error;
  if((devices.data?.length||0)>100)throw fail("Quantidade de aparelhos excede o limite seguro.",409);
  return {participant,subscriptions:devices.data||[]};
}

function versionOf(audience,message){
  return createHash("sha256").update(JSON.stringify([
    audience.participant.id,audience.participant.nome,audience.participant.email,message,
    audience.subscriptions.map(s=>[s.id,s.endpoint,s.p256dh,s.auth]).sort((a,b)=>String(a[0]).localeCompare(String(b[0])))
  ])).digest("hex");
}

async function deliver(subscription,payload){
  return webpush.sendNotification({endpoint:subscription.endpoint,keys:{p256dh:subscription.p256dh,auth:subscription.auth}},
    JSON.stringify(payload),{TTL:3600,urgency:"normal",timeout:10000,vapidDetails:{
      subject:pushEnv("VAPID_SUBJECT"),publicKey:pushEnv("VAPID_PUBLIC_KEY"),privateKey:pushEnv("VAPID_PRIVATE_KEY")
    }});
}

export function createIndividualPushHandler({authorize=requireAdmin,loadAudience=loadIndividualPushAudience,send=deliver}={}){
  return async request=>{
    if(request.method!=="POST")return methodNotAllowed("POST");
    try{
      const admin=await authorize(request);
      if(!admin.ok)return reply({ok:false,error:admin.status===403?"Somente administradores podem enviar notificações.":"Sessão administrativa obrigatória."},admin.status);
      let body;
      try{body=await request.json();}catch{return reply({ok:false,error:"Solicitação inválida."},400);}
      const message=typeof body?.message==="string"?body.message.trim():"";
      if(!UUID.test(String(body?.participantId||""))||!message||message.length>500||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(message)
        ||!['preview','send'].includes(body?.mode))return reply({ok:false,error:"Informe o participante e uma mensagem de 1 a 500 caracteres."},400);
      const audience=await loadAudience(admin.supabase,body.participantId);
      const summary={name:audience.participant.nome,devices:audience.subscriptions.length};
      if(!summary.devices)return reply({ok:false,code:"no_devices",error:"Este participante não tem aparelhos com notificações ativas."},409);
      const audienceVersion=versionOf(audience,message);
      if(body.mode==="preview")return reply({ok:true,...summary,message,audienceVersion});
      if(body.audienceVersion!==audienceVersion)return reply({ok:false,code:"audience_changed",error:"O destinatário, a mensagem ou os aparelhos mudaram. Confira uma nova prévia."},409);
      const payload={title:"Mensagem do administrador",body:message,url:"/",tag:`mensagem-participante-${audience.participant.id}`};
      // No retries: a timeout can mean that the push service accepted the message.
      const results=await Promise.all(audience.subscriptions.map(async subscription=>{
        try{await send(subscription,payload);return "accepted";}
        catch(error){return [404,410].includes(error?.statusCode)?"expired":"failed";}
      }));
      return reply({ok:true,...summary,accepted:results.filter(x=>x==="accepted").length,
        expired:results.filter(x=>x==="expired").length,failed:results.filter(x=>x==="failed").length});
    }catch(error){
      return reply({ok:false,error:error.publicStatus?error.message:"Não foi possível concluir o envio. Confira o recebimento antes de tentar novamente."},error.publicStatus||503);
    }
  };
}

export default createIndividualPushHandler();
