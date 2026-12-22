export function buildInstallationMessage(baseUrl,appName){
  return [
    `📲 *Coloque o ${appName} na tela do seu celular!*`,
    '',
    '🗑️ Se ainda tiver o Bolão de 2026 instalado, remova o app ou atalho antigo para evitar confusão. Seu histórico continua disponível na Central do Participante.',
    '',
    'Abra este endereço no navegador indicado abaixo:',
    new URL('/',baseUrl).toString(),
    '',
    '*Android — Chrome*',
    'Toque nos três pontinhos ⋮ → *Instalar e criar atalho* → *Instalar*. A opção também pode aparecer como *Instalar app* ou *Adicionar à tela inicial*.',
    '',
    '*iPhone — Safari*',
    'Toque em *Compartilhar* → *Adicionar à Tela de Início* → *Adicionar*. Se aparecer *Abrir como App da Web*, deixe ativado.',
    '',
    'Depois, abra o Bolão pelo novo ícone e entre com a *mesma conta Google do cadastro*.',
    '',
    '🔔 Para receber avisos: abra *Meu perfil → Notificações de palpites → Ativar lembretes* e autorize.',
    '',
    'Precisa de ajuda? Veja os guias:',
    new URL('/central/#recursos-celular',baseUrl).toString(),
  ].join('\n');
}

export function buildNotificationsMessage(baseUrl,appName){
  return [
    `🔔 *Ative as notificações do ${appName}!*`,
    '',
    '1. Abra o Bolão pelo ícone instalado no celular.',
    '2. Toque no seu nome ou foto → *Meu perfil*.',
    '3. Em *Notificações de palpites*, toque em *Ativar lembretes*.',
    '4. Quando o aparelho pedir permissão, toque em *Permitir*.',
    '',
    '🍎 *No iPhone*, instale primeiro pelo Safari e abra pelo ícone na Tela de Início.',
    '',
    'A ativação precisa ser feita em *cada aparelho* que você deseja usar para receber os avisos.',
    '',
    'Precisa de ajuda?',
    new URL('/central/#notificacoes',baseUrl).toString(),
  ].join('\n');
}
