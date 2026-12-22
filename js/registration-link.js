// Caracteres de formatação podem acompanhar o link ao copiar texto entre apps.
// Normalizar somente o valor do convite; a autorização continua no banco.
export function isRegistrationInvite(search=""){
  const value=new URLSearchParams(search).get("cadastro");
  return value!==null && value.replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,"").trim()==="1";
}

export function buildRegistrationLink(baseUrl){
  const url=new URL(baseUrl);
  url.search="";
  url.hash="";
  url.searchParams.set("cadastro","1");
  return url.toString();
}

export function buildRegistrationInvitation(baseUrl,appName){
  return [
    `⚽ Você está convidado para o ${appName}!`,
    "",
    "Faça seu cadastro:",
    buildRegistrationLink(baseUrl),
    "",
    "1. Preencha seu nome; celular e time favorito são opcionais.",
    "2. Entre com sua conta Google.",
    "3. Aguarde minha aprovação. Depois, volte ao app para registrar seus palpites.",
    "",
    "Instruções e ajuda:",
    new URL("/central/",baseUrl).toString(),
  ].join("\n");
}
