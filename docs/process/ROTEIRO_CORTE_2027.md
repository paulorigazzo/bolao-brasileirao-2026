# Roteiro de corte e ensaio — temporada 2027

## Fase 1 — Contrato, responsáveis e estado

Documento preparado em 04/12/2026 na branch `docs/roteiro-corte-2027`. Complementa as Fases 5–8 e 12 do [plano aprovado](PREPARACAO_TEMPORADA_2027.md), sem substituir suas decisões ou seus critérios CA01–CA14. Fontes: [inventário e matriz de tratamento](INVENTARIO_PREPARACAO_2027.md), [preparação de temporada e cadastro](../releases/v6.63.0-temporada-cadastro-2027.md), [isolamento anual](../releases/v6.64.0-isolamento-anual-servidor.md), [abertura sem calendário completo](../releases/v6.65.0-abertura-sem-calendario.md) e [workflow](../ai/CODEX_WORKFLOW.md).

**Estado consolidado em 08/12: corte de produção concluído mediante autorização específica em 04/12, 2027 inicializado e cadastros abertos após homologação.** A autorização documental original não autorizava operações; cada etapa posterior recebeu aprovação própria. O roteiro continua como referência histórica de sequência e recuperação, sem autorização para repetir limpeza ou restauração. [Detalhes da consolidação](#consolidação-operacional--08122026).

Risco da entrega documental original e desta consolidação: **baixo**, sem mudança funcional. Ensaio e operação de produção foram de risco **alto**, com aprovações próprias já executadas. Novas operações continuam dependendo de plano e autorização específicos. Não há contratação nem custo adicional autorizado.

| Responsabilidade | Designação e limite |
| --- | --- |
| Responsável humano | Aprova procedimentos, identidade administrativa, evidências, janela, interrupção/recuperação e abertura. Pode acumular a conferência, mantendo registro explícito. |
| Executor | Agente ou operador identificado na autorização de cada etapa; prepara evidências e executa somente procedimentos aprovados. Não preenche aprovações em nome do responsável. |
| Conferente | Responsável humano, ou pessoa que ele designar, confirma resultados, alvos e portões antes de avançar. |
| Suporte da abertura | Responsável humano acompanha cadastro e aprovação; agente apresenta diagnósticos sem divulgar dados pessoais. |

O Histórico do Bolão está em conversa separada e não é dependência do corte. Preservar arquivos dessa entrega paralela e `.codex-attachments/`; nenhum deles integra este roteiro ou a publicação documental.

### Alvos a reconfirmar imediatamente antes da operação

| Papel | Identidade aprovada | Resultado esperado |
| --- | --- | --- |
| Produção principal Netlify | `bolaorigazzo`, ID `097353e0-40fe-432e-97ff-79d904c9337d` | Já renomeado; preservar ID, vínculo Git e infraestrutura. |
| Projeto descartável Netlify | `bolaorigazzo-descontinuado`, ID `5f6ccbaa-5418-46c3-9d86-909d89068cd4` | Já renomeado e desativado. Não repetir nem excluir implicitamente. |
| Supabase canônico | `hfrygykchiqhxcgabedm` | Mesmo projeto, estruturas preservadas, contexto operacional 2027 após o corte. |
| Endereço final | `https://bolaorigazzo.netlify.app/` | Aplicativo principal validado antes dos convites. Endereço de 2026 descontinuado, sem redirecionamento. |
| Backup privado único | `C:\Users\user\OneDrive\Documents\Bolao_2026\Backup_2026` | Pacote inicial preservado e pacote final separado, íntegro e restaurável; segundo destino dispensado pelo responsável. |

Produção conferida na v6.65.1, commit `efc693bf7937f912b3648441da92b511f42ae61c`; [entrega de endereço permanente](../releases/v6.65.1-endereco-permanente.md). Reconfirmar deploy/commit efetivos e migrações antes de nova operação; não assumir equivalência apenas pelo número da versão. A temporada 2026 ainda não foi cortada.

Recorte aprovado posteriormente em 04/12: preparar os links e as prévias antes das duas renomeações, antecipando o endereço definitivo para divulgar o Histórico. Esta entrega de código não executa suspensão, renomeação, configuração de login, backup ou limpeza; a conferência do endereço não equivale à homologação do corte. Não desenvolver o mecanismo reutilizável de manutenção anteriormente proposto sem novo escopo aprovado.

Registro posterior à aprovação operacional em 04/12: alvos da tabela já renomeados, descartável desativado e retornos de login ajustados; login Google validado na origem nova antes da suspensão. [Evidências da operação de endereço](../releases/v6.65.1-endereco-permanente.md#fase-5--operações-autorizadas-e-evidências-remotas). As etapas de renomeação não devem ser repetidas no corte; reconfirmar IDs e estado antes de qualquer nova operação.

### Suspensão e backup final — operações posteriores autorizadas

- Supabase: Data API desativada, novos cadastros bloqueados e provedores Google/e-mail desativados. Projeto ativo e conexão administrativa preservada. Não houve alteração de schema, RLS ou migração; contas/sessões não foram removidas. Não declarar congelamento de toda escrita interna Auth.
- Netlify: `AUTOMATIC_ROUND_PUSH_ENABLED=false` em produção, com republicação do mesmo commit. Deploy `6b131a03ad2b2e0a2fc549c9`, publicado em 04/12 às 16h52 de Brasília. Agendamento ainda cadastrado; processamento impedido pelo bloqueio da Data API antes de carregar o contexto. Sem nova tela ou mecanismo de manutenção.
- Conferências: consulta REST indisponível; login Google recusado como provedor desativado; Central e Histórico estático acessíveis. Observações SQL após suspensão e após backup mantiveram 380 jogos, 3.374 palpites, 23 contas, 21.008 logs de sincronização e zero reservas/trabalhos push em curso. Não equivalem a teste integral de reabertura ou de todas as Functions remotas.
- Pacote final privado `banco-2026-12-04T20-06-39-876Z`, separado do pacote inicial: snapshot consistente de 71 tabelas, papéis sem senhas, catálogo/relatórios, código v6.65.1 e configuração operacional sem segredos. Restauração em `bolao_2026_final_restore_20261204`: 71/71 tabelas idênticas; 89 funções, 216 constraints, 19 políticas, 27 triggers e 778 colunas equivalentes; RLS nas 33 tabelas do app; cinco ligas/51 posições e checkpoint final dos 23 sem diferenças. Storage sem objetos.
- Integridade e sincronização: hashes conferidos e 21 arquivos observados como sincronizados pela API Cloud Files do Windows. Restauração do banco levou aproximadamente 7,8 segundos no laboratório; não é estimativa de toda a janela de corte. Sem ensaio de download da nuvem ou auditoria de compartilhamento/retenção; destino único mantido por decisão do responsável.
- Nenhum dado de produção limpo e 2027 não inicializado. O próximo portão é a revisão dos procedimentos e evidências do ensaio, seguida de autorização operacional própria.

### Consolidação operacional — 08/12/2026

| Etapa | Resultado e evidência agregada |
| --- | --- |
| C01–C03 | Alvos e bloqueios conferidos, pacote final de 2026 restaurado e sincronização verificada na ocasião. Antes da exclusão, 71 tabelas coincidiam com o backup final e 20 arquivos do manifesto passaram na integridade. Registros privados do corte preservados no destino único aprovado. Não foi feita nova auditoria de nuvem nesta consolidação. |
| C04 | Endereço permanente e retornos de login concluídos antes do corte, com ID do projeto principal preservado e descartável desativado. Não repetir as renomeações. |
| C05 | Limpeza transacional das 33 tabelas operacionais; sete exceções nominais de proteção restabelecidas, estruturas/RLS preservadas. Exclusão das 23 contas antigas pela API oficial, com diário privado; zero sessões e tokens de renovação antigos na conferência. Sem SQL ad hoc de tabelas internas Auth. |
| C06 | Inicializador privado executado com identidade confirmada: temporada 2027 ativa, Standard única, administrador único, limite 30. Repetição conferida sem duplicar. Jogos/palpites e controles push zerados no checkpoint inicial; não é contagem atual. |
| C07 | v6.66.0 publicada sob bloqueios pelo [PR #307](https://github.com/paulorigazzo/bolao-brasileirao-2026/pull/307). Publicações posteriores: [v6.67.0](../releases/v6.67.0-notificacao-individual-adm.md) e [v6.67.1](../releases/v6.67.1-aguardando-calendario.md), integradas e conferidas. |
| C08 | TTL remoto de 3.600 s conferido; após excluir contas antigas, barreira com margem de cinco minutos encerrada às 21h02min14s de 04/12, Brasília. Google e Data API reativados mediante autorização específica; login do ADM e cadastro pendente/aprovação/acesso de convidada comum confirmados. Recebimento individual de push em ambos confirmado pelo responsável. iPhone, instalação antiga e rodada real não homologados por isso. |
| C09 | Cadastros abertos e mantidos abertos por decisão explícita. Login por e-mail segue sem reativação neste recorte. Responsável dispensou alteração do cron e aceitou consultas automáticas ao liberar a Data API; não houve reativação do push automático. Sem autorização genérica de importação, convites ou novos disparos. |

Fonte operacional: metadados privados de preflight, limpeza, remoção Auth e verificação final em `Backup_2026/corte-2026-12-04T22-54-09-835Z`, mais registro privado de homologação e confirmações do responsável. Somente agregados entram no Git; identidades, dumps e credenciais permanecem fora dele. Chaves VAPID não foram extraídas: a Function usa o segredo já protegido na hospedagem.

P01/P02/P03/P04/P05/P06 foram executados nos respectivos recortes aprovados, com os limites de homologação acima. P07 continua parcial quanto a recuperação independente de segredos e compartilhamento/retenção/download na nuvem; P08 e CA01–CA14 não se encerram integralmente pelo ensaio ou corte. Restam a [validação integral de volume](PREPARACAO_TEMPORADA_2027.md#validação-de-volume--cobertura-e-lacunas), aparelhos não testados, rotina operacional de backup 2027, dados oficiais e primeira rodada. Não repetir o corte nem restaurar 2026 sobre dados novos.

## Fase 2 — Procedimentos e lacunas remanescentes

Cada pendência recebe um identificador. Para encerrá-la, registrar versão/arquivo do procedimento, revisão, teste isolado e resultado; uma descrição de intenção não comprova execução.

| ID | Preparação necessária | Evidência para fechar |
| --- | --- | --- |
| P01 | Fechar matriz por objeto usando catálogo atual, além da fotografia de 03/12; conferir FKs, proteções, funções, permissões, sequências e Storage. | Matriz revisada com ação, ordem, alvo, contagens esperadas e verificação por objeto. Mudança não prevista interrompe a preparação para revisão. |
| P02 | Definir bloqueio efetivo de escritas e manutenção, incluindo navegador, RPCs, cadastro Auth, sessões existentes, tarefas manuais/agendadas e ambos os projetos. | Testes negativos com aba/token antigos e chamadas diretas, sem depender apenas da tela de manutenção ou da flag push. Sem modificar políticas ou privilégios sem plano específico. |
| P03 | Preparar procedimento suportado de contas/sessões e identidade do único administrador, sem usar exclusão de conta como atalho de limpeza. | Ensaio de revogação, token ainda válido, remoção/recriação autorizada e recuperação da identidade administrativa. Não editar tabelas internas Auth ad hoc. |
| P04 | Preparar tratamento de dados protegidos e de falhas parciais. | Mecanismo específico, limitado, revisado e ensaiado para snapshots/auditorias/Standard; transações, retomada e verificações definidas. Sem cascata genérica, desativação global de triggers ou uso artificial do contexto de exclusão de ligas. |
| P05 | Preparar versão compatível: nome 2027, links, regulamento, manifesto/PWA, service worker, caches, mensagens e Central afetada pela mudança de origem. | Diff e testes aprovados em entrega funcional própria, com ordem de publicação e mitigação. Preservar Home e Tela de Jogos fora das alterações anuais aprovadas. |
| P06 | Preparar configurações de login e duas renomeações. | Alterações mínimas de Site URL/retornos Supabase e origens Google especificadas; callback do mesmo Supabase conferido. Disponibilidade dos nomes e método de neutralização da rotina antiga comprovados. |
| P07 | Completar recuperabilidade do pacote e acesso ao destino privado. | Configurações/segredos externos necessários recuperáveis por canal privado, acesso/retenção/compartilhamento na nuvem conferidos e recuperação da nuvem ensaiada. Não copiar valores para Git, chat ou logs; não retomar leitura ampla de variáveis já bloqueada em análise anterior. |
| P08 | Consolidar plano de ensaio e evidências CA01–CA14. | Ambiente isolado identificado, sem saída para serviços reais; testes, referência independente, métricas e registros privados definidos. |

Registro histórico do portão posterior ao ensaio: nessa ocasião o executor remoto, identidade, TTL e versão anual ainda estavam pendentes. As operações posteriores foram especificamente autorizadas e concluídas conforme a [consolidação operacional](#consolidação-operacional--08122026). A matriz acima preserva os contratos dos procedimentos; P07 e a homologação integral de P08 continuam parciais, sem apagar as limitações do ensaio.

A rotina existente `private.inicializar_temporada_2027(uuid,text,text,boolean)` já foi implementada e testada na v6.63.0, mas não resolve P02–P04. Exige dados/contexto antigos tratados e somente a conta Auth do administrador; não apaga registros. A execução exige identidade e e-mail confirmado conferidos por canal privado, operação administrativa do banco e permissões restritas. Não conceder acesso dessa rotina ao navegador ou ao serviço para facilitar o corte.

Antes de preparar comandos novos, consultar documentação oficial vigente dos serviços e confrontar com código/migrações reais. Este documento não presume sintaxe de exclusão Auth, bloqueio de sessão, manutenção ou controle de Functions que ainda não foi verificada. Se um mecanismo exigir mudança estrutural, abrir escopo específico com mitigação e revisão.

## Fase 3 — Preparar e executar o ensaio isolado

Somente após autorização própria para o laboratório e os dados privados. A base de backup validada permanece imutável; criar uma cópia de trabalho descartável identificada para o ensaio. Não substituir, limpar ou reutilizar o banco de referência sem autorização.

| Etapa | Executor, precondição e ação | Resultado/conferência | Interrupção e recuperação |
| --- | --- | --- | --- |
| E01 — Isolamento | Executor identifica laboratório, rede, bancos e destino privado; confirma ausência de portas públicas, rota externa, produtores e credenciais de serviços reais utilizáveis. | Conferente recebe evidência sem segredos: alvos isolados, chamadas externas bloqueadas e comunicações simuladas. | Qualquer saída possível: não carregar dados reais nem iniciar serviços. Corrigir isolamento em escopo aprovado. |
| E02 — Cópia e atualização | Restaurar cópia do pacote validado e aplicar nela apenas as migrações aprovadas posteriores, conciliando histórico. | Contagens/checksums iniciais, estrutura e rankings conferem; referência original intacta. | Falha: preservar diagnóstico privado e recriar somente a cópia descartável pelo procedimento aprovado. |
| E03 — Corte simulado | Executar versões aprovadas dos mecanismos P02–P04, com passos e checkpoints da Fase 5; não usar comandos substitutos improvisados. | Escritas antigas negadas, ausência de resíduos, inicialização 2027 e repetição sem duplicação. | Em divergência, parar no checkpoint; restaurar a cópia ou retomar somente conforme procedimento ensaiado. |
| E04 — Homologação | Exercitar interface local, permissões, calendário vazio/incompleto, liga, cadastro, capacidade e notificações simuladas. | Matriz da Fase 6 preenchida com evidências, durações e limitações. | Falha impeditiva bloqueia corte; correção funcional exige escopo próprio. |
| E05 — Recuperação | Injetar falha antes/depois da limpeza e simular retorno completo, depois recuperação com novos dados fictícios de 2027. | Restauração reproduz 2026; cenário pós-abertura preserva os registros novos e identifica reconciliações. | Não declarar recuperação aprovada se apenas o deploy voltou ou se dados novos foram descartados. |
| E06 — Aprovação | Executor apresenta resultados, tempos, impedimentos e checklist. | Responsável aprova explicitamente o ensaio e a versão dos procedimentos. | Qualquer pendência impeditiva mantém produção intacta. |

Renomeações, login OAuth real, HTTPS e notificações em aparelhos exigem conferência no ambiente adequado, com autorização própria. Simulações locais não comprovam esses resultados remotos. Medir separadamente backup, restauração, limpeza, inicialização e validação; estimar a janela somente após o ensaio, incluindo margem para recuperação.

## Fase 4 — Autorizar a janela de manutenção

Antes de iniciar, preencher registro operacional privado com:

- executor, conferente, responsável aprovador e disponibilidade durante a janela;
- data, início, duração estimada e horário limite para interromper (Brasília);
- IDs dos ambientes, commits/deploys, versões dos procedimentos e evidências E01–E06;
- P01–P08 encerrados ou limitações explicitamente resolvidas, sem impedimento aberto;
- identidade administrativa conferida, mantida fora da documentação pública;
- pacote de retorno identificado, acesso seguro às configurações e sequência de recuperação;
- ações remotas exatas autorizadas, abrangendo manutenção, backup, dados/Auth, configurações, renomeações, publicação e posterior liberação conforme os respectivos portões;
- instruções de acesso/cadastro/instalação de 2027; envio de mensagens somente se explicitamente autorizado.

O responsável já confirmou encerramento do campeonato, vencedor e comunicação de fim. Não exigir continuidade dos links de 2026. A autorização desta documentação não preenche a autorização operacional. Falta de qualquer condição essencial impede a manutenção ou a etapa seguinte.

## Fase 5 — Sequência operacional condicionada

Executar somente após ensaio aprovado e autorização específica. Esta tabela define ordem e conferências; os comandos e mecanismos pendentes devem ser anexados por referência às versões aprovadas antes da execução.

| Etapa | Precondição e ação do executor | Resultado esperado e conferência | Se falhar |
| --- | --- | --- | --- |
| C01 — Conferência inicial | Reconfirmar projetos por ID, deploy, versão, migrações, volumes, integridade e disponibilidade dos nomes. | Conferente compara catálogo atual à matriz aprovada e verifica acesso administrativo/recuperação. | Não iniciar manutenção com alvo ambíguo ou mudança externa não avaliada. |
| C02 — Manutenção | Aplicar bloqueios P02/P03; suspender produtores atuais e neutralizar a rotina do projeto descartável; aguardar execuções e reservas em andamento. | Nenhuma gravação por abas/sessões antigas, cadastro, RPCs, sincronização ou notificações; demonstrar estabilidade das fontes de escrita. Flag push ou ausência de jogos não bastam. | Não gerar fotografia final nem limpar enquanto houver produtor não controlado. Manter bloqueios eficazes e diagnosticar. |
| C03 — Backup final | Com escritas suspensas, exportar pacote separado e preservar código/configuração atuais, relatórios e catálogo. Não sobrescrever o backup inicial. | Integridade, contagens e rankings conferidos; sincronização do OneDrive e restauração isolada do pacote final comprovadas antes de limpar; medir duração. Segredos somente por canal privado. | Interromper antes de qualquer remoção. Corrigir backup ou encerrar manutenção pelo retorno pré-corte aprovado. |
| C04 — Endereço | Conferir novamente IDs; renomear descartável, verificar liberação e renomear produção para `bolaorigazzo`. Aplicar configurações de login previamente aprovadas na ordem compatível com a versão preparada, mantendo manutenção. | Mesmo ID principal, Git/Functions/configurações preservados; HTTPS e destino final corretos, login administrativo conferido quando o contexto permitir. Endereço antigo sem obrigação de continuidade. | As operações não são atômicas; não presumir reversão imediata de nomes. Se indisponível, parar antes da limpeza e decidir recuperação. |
| C05 — Tratamento dos dados | Com C02–C04 válidos, executar somente mecanismos P03/P04 aprovados, objeto a objeto conforme matriz abaixo. | Checagens de contagem, vínculos, proteções e ausência de contexto residual no checkpoint aprovado; estrutura e histórico de migrações preservados. | Bloquear avanço e serviços; não repetir lote parcialmente concluído sem verificar estado. Aplicar recuperação da Fase 7. |
| C06 — Inicialização | Confirmar identidade Auth administrativa e precondições da rotina privada; inicializar e conferir 2027. | Uma temporada operacional, somente Standard inicial, único administrador correto, limite 30 incluindo administrador; repetição controlada não duplica. Sem jogos inventados. | Manter manutenção; não promover identidade alternativa nem conceder privilégios extras como contorno. |
| C07 — Versão compatível | Publicar versão preparada e configurações aprovadas antes de reabrir produtores; validar origem, contexto anual, caches e retorno de login. | Cliente e servidor concordam em 2027, sem leitura de calendário/classificação de 2026; sem autorização antiga reaproveitada. | Manter bloqueio e aplicar retorno compatível com o estado dos dados; deploy antigo isolado não restaura 2026. |
| C08 — Homologação de abertura | Conferir jornadas da Fase 6, acesso administrativo, dados vazios/incompletos e nova adesão push. Homologar envio real somente se autorizado e para aparelhos de teste consentidos. | Critérios impeditivos fechados e conferente aprova a abertura. Evidências remotas separadas das simulações. | Não liberar cadastros ou produtores com login, permissão, fila ou contexto incoerentes. |
| C09 — Retomada e liberação | Reativar gradualmente apenas produtores principais adequados a 2027, observar logs/filas e solicitar aprovação de liberação. | Sem dupla sincronização ou retomada de 2026; cadastro e aprovação disponíveis no link novo. Convites após validação e autorização de envio. | Suspender produtor afetado e avaliar impacto; registros novos exigem recuperação pós-abertura. |

### Ordem de tratamento a concretizar em P01/P04

O [inventário](INVENTARIO_PREPARACAO_2027.md#fase-3--catálogo-e-matriz-de-tratamento) é a fonte da lista completa. As quantidades nele registradas são referência histórica, não condição fixa para o corte; obter fotografia final consistente. Cada objeto deve ter ação e pós-condição explícitas. Não limpar views como se fossem tabelas.

1. Preservar e tratar reservas/trabalhos dos controles `push_automaticos` e `push_consolidados_adm`, incluindo eventos autorreferenciados, ativações e baselines sem inscrição. Depois tratar `push_subscriptions`; não depender apenas das cascatas de Auth ou das inscrições.
2. Tratar eventos de transição antes dos lotes; fotografias, lotes e classificações antes das execuções e jogos. Tratar observações de agenda, caches por jogo e palpites antes dos jogos conforme FKs efetivas. Classificação cache e logs recebem tratamento anual explícito.
3. Tratar snapshots de palpites antes dos snapshots de jogos; ranking de checkpoints antes dos checkpoints. Histórico de resultados e conferências recebem tratamento próprio. Proteções imutáveis exigem mecanismo específico aprovado; não adulterar conteúdo para contorná-las.
4. Tratar auditorias, designações e membros antes das ligas e estas antes da temporada, respeitando proteções de Standard. Não reutilizar a exceção de exclusão de liga privada. Contexto de exclusão deve permanecer vazio.
5. Tratar perfis e autorizações e suas dependências antes da etapa final de contas/sessões, conforme procedimento suportado e ensaiado. Definir precisamente o destino da identidade administrativa; não transportar privilégios por coincidência de nome/e-mail ou por dado editável do provedor.
6. Preservar estruturas, políticas, grants, funções, migrações e legados sem dados (`Palpites`, distinta de `palpites`, e `sincronizacoes`). Sequências não serão reiniciadas por padrão; qualquer necessidade terá alvo e justificativa aprovados. Recriar configurações/contexto somente pela rotina e procedimentos previstos.

A ordem detalhada entre grupos deve resultar do catálogo atual e do ensaio; este agrupamento não autoriza script linear sem validar dependências. Storage estava vazio: se houver objetos no corte, parar para incluir sua preservação/tratamento. Não excluir estruturas ou dados desconhecidos incidentalmente.

## Fase 6 — Evidências e critérios de aceite

Manter resultados como **pendentes** até execução comprovada. Registrar por teste: ambiente, versão, procedimento, resultado esperado/obtido, duração, referência privada de evidência e decisão. Evidências públicas contêm apenas agregados, nunca contas, endpoints, chaves ou conteúdo de backup.

| Critério do plano | Evidência prevista e momento |
| --- | --- |
| CA01 | Restauração e equivalência de tabelas/relacionamentos/rankings do backup final, integridade e sincronização; C03 antes da limpeza. |
| CA02 | Matriz completa com contagens e verificações de ausência de resíduos por objeto, schemas privados, caches e contextos; E03 e C05–C07. |
| CA03 | Cadastro pendente, aprovação, recuperação do administrador, Standard obrigatória, administrador + 29 ativos; 31º e disputa simultânea pela última vaga rejeitados; E04 e confirmação C08. |
| CA04 | Aba antiga, token de acesso ainda válido, renovação, usuário pendente/inativo/comum e anônimo não recuperam permissões; escrita direta/RPCs e cadastro durante manutenção recusados; E03/E04 e C02/C08. |
| CA05 | Standard única inicial, membros corretos e compartilhamento de palpites com liga adicional somente fictícia no ensaio; sem ligas antigas transportadas. |
| CA06 | Respostas/IDs/temporada/clubes/rodadas corretos e rejeição de dados antigos ou duplicados; ausência da API gera estado pendente válido. Cobertura/cota e carga oficial terão evidência própria quando disponíveis. |
| CA07 | Cliente/banco/ranking/resumos concordam: exato 10, vencedor+saldo 5, vencedor 3, empate diferente 5, invertido não empatado 1 total só em 2027, demais 0; desempates e fronteira de 30 minutos; 2026 preservado. |
| CA08 | Capturas/checkpoints e recuperação de cenários sintéticos 2027 com diagnóstico coerente; E04/E05. Não fabricar checkpoints retroativos de 2026. |
| CA09 | `npm run check`, testes específicos e `netlify dev`; celular/desktop, toque, teclado, foco, calendário/classificação vazios ou incompletos, ausência de liga/estatísticas e indisponibilidade da fonte; Home vigente preservada. |
| CA10 | Link novo, login Google/retorno, manifesto/instalação, cache/service worker e rascunhos antigos isolados; desktop, Android e iPhone conforme recursos suportados. Nova adesão push por aparelho e nenhum token transportado entre origens. Verificações reais em C04/C08 não substituídas por mocks. |
| CA11 | Bloqueio de todos os produtores, E01–E06 aprovados, falhas/repetição/retorno medidos e backup final; C01–C09 registrados. |
| CA12 | Após abertura e primeira rodada real: horários, fechamento, resultados, pontos, rankings, integração, push e recuperação conferidos. Permanece pendente após o corte; não pode ser marcado concluído em ensaio. |
| CA13 | 30 participantes, 380 jogos e 11.400 palpites com referência independente; limites 999/1.000/1.001, falha/alteração entre páginas, troca de liga, 34 jogos no progresso ADM, designações acima de 1.000 e múltiplos aparelhos; conferir completude, lotes e tempos sem disparos reais. |
| CA14 | Três tabelas push restauradas e depois reinicializadas no ensaio, FKs/eventos conferidos, reservas controladas, nova ativação/baseline, sem retroativos/duplicidade/retomada de 2026 ou aviso do próprio consolidado ADM; pontos equivalentes. C08/C09 confirmações reais autorizadas. |

A abertura pode ocorrer sem calendário completo, após homologação dos estados pendentes. Não inventar times, jogos ou horários para fechar CA06. Antes da primeira carga, conferir disponibilidade/cobertura/cota oficial e autorizar importação própria; jogos sem dados suficientes não serão liberados para palpites. CA12 e as verificações dependentes de partidas reais pertencem ao acompanhamento posterior e devem ficar discriminadas dos impeditivos da abertura cadastral.

## Fase 7 — Interrupção e recuperação

| Momento da falha | Conduta e ponto de retorno |
| --- | --- |
| Antes de C05, dados ainda intactos | Preservar o estado e evidências; corrigir configuração ou reabrir a versão anterior somente com autorização e conferência de compatibilidade. Renomeação não tem reversão garantida; disponibilidade do nome é verificada novamente. |
| Durante/depois de C05, sem registros novos de 2027 | Manter todos os produtores suspensos. Restaurar somente pelo procedimento aprovado/ensaiado e no alvo confirmado, recompondo dados, configurações e código compatíveis com o pacote final. Testar permissões e integridade antes da retomada. Não restaurar em produção por improvisação. |
| Depois de novos cadastros/palpites em 2027 | Suspender operações afetadas, preservar uma cópia dos registros novos e diagnóstico privado; responsável decide correção aditiva ou restauração com reconciliação ensaiada. Proibido sobrescrever silenciosamente dados novos com backup de 2026. |
| Falha de identidade administrativa | Não promover outro usuário nem alterar criador da Standard como contorno. Conferir identidade original e rotina de recuperação existente; conta original perdida exige revisão específica com backup privado. |

Perda de controle das escritas, integridade do backup não comprovada, nome indisponível, login/permissões incoerentes, identidade divergente, migração inesperada, isolamento insuficiente ou duração além do limite aprovado interrompem o avanço. O projeto descartável não é ambiente de retorno. Reverter só o deploy não recupera dados; rollbacks das migrações que devolvem contexto 2026 não são recuperação automática válida após o corte.

## Fase 8 — Entregas, validação documental e próximos portões

Esta entrega cria este roteiro e atualiza referências no plano e no roadmap, sem mudar versão, changelog ou release. Critérios documentais:

- D01 — Fases 5–8/12 e CA01–CA14 do plano referenciados, sem perda de requisitos ou repetição da matriz inteira.
- D02 — Cada etapa operacional tem precondição, executor, resultado/conferência e interrupção/recuperação; lacunas P01–P08 estão explícitas, sem declarar prontidão inexistente.
- D03 — Decisão de endereço, backup único, novo cadastro, Standard, administrador e limite 30 preservados; nenhuma operação remota ou de laboratório executada nesta entrega.
- D04 — Diff restrito aos três arquivos aprovados, links/estrutura revisados e `npm run check` executado; evidências e limitações informadas na revisão.

Registro histórico após o portão documental original, superado pela consolidação operacional acima: a entrega então preparava os [procedimentos e o ensaio isolado](../../supabase/operations/README.md), com aprovação própria e risco alto. Commit, push, PR, merge e encerramento desta entrega dependem das respectivas autorizações. Não iniciar o corte apenas por aprovar ou publicar o roteiro ou os testes.
