export function createIndividualPushController({document,request,isAdmin}){
  const byId=id=>document.getElementById(id);
  const modal=byId("individualPushModal"),form=byId("individualPushForm"),input=byId("individualPushMessage");
  const status=byId("individualPushStatus"),preview=byId("individualPushPreview"),submit=byId("individualPushSubmit");
  const cancel=byId("individualPushCancel");
  let target=null,confirmation=null,busy=false,opener=null;
  const resetPreview=()=>{confirmation=null;preview.textContent="";submit.textContent="Conferir mensagem";};
  function close(){
    if(busy)return;
    const returnFocus=opener?.isConnected===false?document.querySelector?.(`[data-participant-notification="${target?.id}"]`):opener;
    modal.classList.add("hidden");document.body.classList.remove("modal-open");target=null;input.value="";resetPreview();returnFocus?.focus();
  }
  function open(participant,trigger){
    if(!isAdmin()||busy)return;
    target={id:participant.id};opener=trigger;input.value="";status.textContent="";resetPreview();submit.disabled=false;
    byId("individualPushRecipient").textContent=`Para: ${participant.nome}`;
    modal.classList.remove("hidden");document.body.classList.add("modal-open");input.focus();
  }
  input.addEventListener("input",()=>{resetPreview();status.textContent="";});
  cancel.addEventListener("click",close);
  modal.addEventListener("click",event=>{if(event.target===modal)close();});
  modal.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();event.stopPropagation();close();}
    if(event.key==="Tab"){
      const controls=[input,cancel,submit].filter(el=>!el.disabled);
      const first=controls[0],last=controls.at(-1);
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
    }
  });
  form.addEventListener("submit",async event=>{
    event.preventDefault();if(busy||!target||!isAdmin())return;
    const message=input.value.trim();
    if(!message||message.length>500){status.textContent="Escreva uma mensagem de 1 a 500 caracteres.";input.focus();return;}
    const sending=Boolean(confirmation);busy=true;input.disabled=true;submit.disabled=true;
    status.textContent=sending?"Enviando…":"Conferindo destinatário e aparelhos…";
    try{
      const result=await request({participantId:target.id,message,mode:sending?"send":"preview",...(sending?{audienceVersion:confirmation}:{})});
      if(!result.ok)throw Error(result.error||"Não foi possível concluir a solicitação.");
      if(!sending){
        confirmation=result.audienceVersion;
        preview.textContent=`Confirme o envio para ${result.name}, em ${result.devices} aparelho(s):\n\n${result.message}`;
        submit.textContent="Confirmar envio";status.textContent="O recebimento será confirmado pelo participante.";
      }else{
        resetPreview();submit.disabled=true;
        status.textContent=`Aceitas pelo serviço: ${result.accepted}. Inscrições expiradas: ${result.expired}. Falhas: ${result.failed}. Confirme o recebimento com o participante antes de reenviar.`;
      }
    }catch(error){resetPreview();status.textContent=error.message||"Resultado incerto. Confira o recebimento antes de tentar novamente.";}
    finally{busy=false;input.disabled=false;if(!sending)submit.disabled=false;if(sending)submit.disabled=true;}
  });
  // Editing after a completed or uncertain send starts a fresh, explicit preview.
  input.addEventListener("input",()=>{if(!busy)submit.disabled=false;});
  return {open,close};
}
