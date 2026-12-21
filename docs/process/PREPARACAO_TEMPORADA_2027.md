# Preparação da temporada 2027

## Objetivo e estado

Plano aprovado para preparar o aplicativo para 2027, reutilizando o projeto Supabase atual e suas estruturas, preservando 2026 fora do aplicativo e iniciando a nova competição com novo cadastro e dados competitivos zerados.

Decisões confirmadas pelo responsável em 17/10/2026. A aprovação desta entrega autoriza somente o registro documental. Implementação funcional, acesso operacional, limpeza, alteração de Auth, migrações e publicação exigem planos específicos e as autorizações do [workflow](../ai/CODEX_WORKFLOW.md). O Rigazzo permanece congelado e não é dependência.

Base: [DEC-2026-066](../ai/DECISION_LOG.md#dec-2026-066--preparação-de-2027-no-supabase-atual), [ligas com palpites compartilhados](../architecture/LIGAS_COM_PALPITES_COMPARTILHADOS.md), [recuperação competitiva](../architecture/RECUPERACAO_COMPETITIVA.md) e [roadmap](../../ROADMAP.md).

### Consolidação — 08/12/2026

Estado documental reconciliado com as publicações, os registros privados do corte e as confirmações do responsável. Não é uma nova consulta de disponibilidade da API nem uma nova auditoria dos dados atuais. Os acompanhamentos datados abaixo preservam o que era conhecido em cada momento; não representam pendências atuais quando superados por esta consolidação.

| Frente | Situação comprovada e limite |
| --- | --- |
| Preservação de 2026 | Backup final separado, restaurado em laboratório; 71 tabelas equivalentes, estruturas e rankings conferidos. Antes da limpeza, 71 tabelas ainda idênticas e 20 arquivos do manifesto verificados. Destino único OneDrive aprovado. Compartilhamento/retenção na nuvem, recuperação por download e recuperação independente de todos os segredos externos não foram comprovados integralmente. |
| Ensaio e corte | Ensaio isolado aprovado; corte real autorizado e concluído em 04/12. Limpeza das 33 tabelas operacionais, sete proteções nominais restabelecidas e estrutura preservada. As 23 contas antigas foram removidas pela API oficial; sessões/renovações antigas zeradas e prazo dos tokens cumprido antes da liberação. [Registro operacional consolidado](ROTEIRO_CORTE_2027.md#consolidação-operacional--08122026). |
| Temporada e acesso | 2027 inicializado com Standard única, único administrador e limite 30 incluindo administrador. Login Google administrativo e jornada real de solicitação pendente, aprovação e acesso de participante comum confirmados. Dois participantes na homologação; não é contagem atual de produção. Cadastros mantidos abertos por autorização explícita. |
| Publicações | Identidade anual v6.66.0, PR #307; envio individual ADM v6.67.0, PR #308; título sem calendário v6.67.1, PR #309. Todos integrados, publicados e encerrados; não há candidata funcional pendente nesses três recortes. |
| Notificações e instalação | Nova inscrição no Android do administrador conferida; responsável confirmou recebimento do envio individual tanto para o administrador quanto para a convidada comum. Não comprova iPhone, atualização de instalação antiga ou lembretes/consolidados automáticos em rodada real. Push automático não foi reativado no recorte; nenhuma chave VAPID foi extraída ou substituída. |
| API e primeira rodada | Responsável informa ausência dos dados de 2027. Cobertura/cota, carga oficial, horários, eventos e acompanhamento da primeira rodada continuam pendentes. Esta entrega não consulta o fornecedor nem importa dados. |
| Volume e recuperação de 2027 | Componentes possuem testes acima de 1.000 registros, incluindo 11.400 palpites; CA13 integral ainda não encerrado. [Matriz das evidências e lacunas](#validação-de-volume--cobertura-e-lacunas). Rotina operacional de backup de 2027 e primeiras capturas/checkpoints reais também permanecem pendentes. |

As autorizações de operação e publicação já executadas não autorizam novas limpezas, restaurações sobre cadastros atuais, importações, envios ou reativação de produtores. Os próximos recortes exigem seus próprios planos e autorizações. Esta consolidação é exclusivamente documental, de risco baixo, sem nova versão do aplicativo.

### Acompanhamento — 03/12/2026

Atualização posterior ao inventário inicial: **backup do banco exportado e restaurado no laboratório isolado**, com 71 tabelas equivalentes, estrutura conferida e relatórios das cinco ligas gerados. [Evidências e pendências](INVENTARIO_PREPARACAO_2027.md#backup-inicial-restaurado--03122026): resultados e rankings finais confirmados pelo responsável; deploy ativo e metadados externos conferidos; preservação independente de segredos externos e backup final do corte permanecem pendentes. Nenhuma limpeza autorizada.

Preparação iniciada pela entrega de [especificação inicial e inventário](INVENTARIO_PREPARACAO_2027.md), em revisão documental. Consultas somente de leitura confirmaram 380 jogos encerrados, 3.374 palpites, snapshots completos e checkpoint final reconciliado. Essa fotografia precedeu o backup, a restauração e os relatórios, posteriormente concluídos. O corte ainda não foi executado. A temporada segue ativa no banco. A divergência D01 sobre empates foi resolvida pelo responsável em 03/12: **manter 5 pontos para empate correto com placar diferente**, preservando o cálculo atual do cliente e do banco. A descrição anterior de 1 ponto para esse caso foi corrigida abaixo; 1 ponto total continua aprovado para placar exato invertido em 2027. Nenhuma regra de pontuação de 2026 foi alterada. O progresso ADM recebeu a correção publicada na v6.61.6 (PR #295).

### Acompanhamento — 04/12/2026

Pontuação por temporada publicada na v6.62.0 pelo PR #297, com migração remota conciliada e preservação de 2026 conferida. Temporada, Standard e cadastro preparados e publicados na [v6.63.0](../releases/v6.63.0-temporada-cadastro-2027.md), PR #298 integrado e encerrado, com migração aplicada/conciliada e dados e rankings de 2026 preservados. Nenhuma manutenção, limpeza ou inicialização remota de 2027 executada; acesso a 2026 preservado. Primeiro recorte da integração esportiva anual em implementação aprovada na [v6.64.0](../releases/v6.64.0-isolamento-anual-servidor.md), conforme Fase 11.

## Decisões aprovadas

| Tema | Decisão |
| --- | --- |
| Ambiente | Reutilizar o app, o Supabase atual e suas tabelas, funções e políticas, com adaptações específicas aprovadas. |
| Histórico | Preservar 2026 em backup técnico restaurável e relatórios finais legíveis, fora do app de 2027. |
| Local do backup | Decisão de 03/12/2026: manter somente uma cópia na pasta privada `C:\Users\user\OneDrive\Documents\Bolao_2026\Backup_2026`, ao lado do repositório, fora do Git e da área publicada. Segundo destino dispensado explicitamente pelo responsável; manter integridade e restauração testada como condições para o corte. |
| Dados iniciais | Jogos, palpites, resultados, ranking e estatísticas sem resíduos competitivos de 2026; carregar somente os jogos oficiais de 2027 disponíveis. |
| Pontuação | Manter 10 pontos por exato, 5 por vencedor e saldo e também por empate correto com placar diferente, e 3 por vencedor. Empates diferentes continuam com 5 conforme decisão de 03/12/2026, preservando o cálculo atual. Acrescentar 1 ponto total por placar exato invertido, sem acumulação, desde a rodada 1 de 2027. |
| Fechamento | Manter 30 minutos antes de cada partida. |
| Desempates e exceções | Preservar o comportamento atual para desempates, adiamentos, cancelamentos e correções oficiais; explicitá-lo no regulamento. |
| Ligas | Iniciar apenas com a Liga Standard. Outras serão criadas conforme a necessidade durante 2027, sem transportar membros automaticamente. |
| Administração | Somente o responsável atual como administrador; prever recuperação de seu acesso. |
| Participantes | Limite inicial de 30; novo cadastro e aprovação manual de todos, com associação à Standard. |
| Nome e endereço | Nome público Bolão Brasileirão 2027; decisão final de 04/12: liberar o nome ocupado pelo projeto descartável e renomear o projeto atual de produção para `bolaorigazzo`. Descontinuar o endereço com 2026, sem redirecionamento. Convites somente com o link novo; Fase 12. |
| Home | Manter a vigente; avaliar a Home 2.0 em entrega própria, sem dependência para a virada. |
| Notificações | Exigir nova ativação por aparelho após o cadastro de 2027. |
| Abertura | Permitir cadastros após homologação, mesmo com calendário incompleto, informando essa condição. |
| Corte | Após encerrar 2026, testar restauração, aprovar ensaio e obter autorização específica para limpeza e publicação. |
| Custos | Qualquer custo adicional exige apresentação de valor, finalidade e aprovação prévia. |

Exemplos para o regulamento e os testes: resultado 2 × 1 e palpite 1 × 2 devem render 1 ponto total; palpite 2 × 1 continua rendendo 10. Empates não geram categoria adicional: resultado e palpite 1 × 1 continuam sendo exato de 10 pontos; palpite 0 × 0 para resultado 1 × 1 mantém 5 pontos. A nova regra não altera 2026 nem autoriza recalcular seu histórico.

## Escopo, risco e preservações

O registro deste plano tem risco baixo, exclusivamente documental. A execução da transição tem risco alto por envolver produção, dados, Auth, permissões, temporadas, integração e pontuação. Cada entrega deverá apresentar escopo, arquivos, critérios, evidências e recuperação antes de implementar.

Preservar identidade visual, mobile-first, acessibilidade, desempenho, palpites compartilhados entre ligas e regras não alteradas expressamente. Não incluir refatorações amplas, novas dependências, evolução geral da Tela de Jogos, transferência ao Rigazzo ou melhorias opcionais. Não substituir indiscriminadamente referências a 2026 em migrações, fixtures e documentos históricos.

## Fase 1 — Consolidar a especificação e organizar as entregas

- [x] Transformar as decisões acima em especificação verificável do regulamento, cadastro, ligas e abertura.
- [x] Conferir as regras vigentes no código e no banco; documentar divergências antes de implementar.
- [x] Resolver D01 sobre pontuação dos empates diferentes: responsável confirmou manter 5 em 03/12/2026; descrição do plano alinhada. Cálculos e testes registrados na v6.62.0, sem recalcular 2026; rodada oficial de 2027 ainda pendente.
- [x] Designar responsável por execução, conferência, recuperação e aprovação; o responsável humano decide os portões.
- [x] Separar entregas documentais, adaptação anual, regulamento, integração e roteiro de corte, com branches e aprovações próprias.
- [x] Definir marcos de execução, sem presumir datas, clubes ou disponibilidade da tabela de 2027.

Saída: especificações por entrega, dependências, critérios e responsáveis definidos. As fases preparatórias podem avançar durante 2026 somente sem afetar sua operação.

## Fase 2 — Atualizar o inventário e a matriz de tratamento

- [x] Usar o [inventário histórico](../architecture/R03_INVENTARIO_ORIGEM_2026.md) apenas como ponto de partida; atualizar catálogo e volumes agregados com evidência atual, sem expor dados pessoais.
- [x] Produzir a primeira fotografia de metadados e volumes atuais: [inventário de 03/12/2026](INVENTARIO_PREPARACAO_2027.md). Revalidar antes do backup/corte; revisão desta entrega e fechamento das pendências não equivalem à conclusão integral da fase.
- [x] Confrontar repositório e ambiente real: schemas, tabelas, views, RPCs, políticas, grants, triggers, chaves e dependências.
- [x] Classificar cada objeto como preservar, arquivar, limpar ou recriar, com justificativa e conferência prevista.
- [x] Incluir jogos, palpites, participantes, autorizações, Auth, sessões, temporadas, ligas, membros e designações.
- [x] Incluir inscrições push, caches de classificação/eventos/detalhes, observações de agenda, logs e estruturas históricas de transição esportiva.
- [x] Incluir todos os objetos privados: snapshots, resultados históricos, checkpoints, conferências, auditorias e contextos de operações protegidas.
- [x] Identificar dependências e proteções contra exclusão; definir tratamento específico sem apagar a estrutura ou desabilitar proteções indiscriminadamente.
- [x] Inventariar Storage se utilizado, configurações de autenticação Google, Netlify, agendamentos, integração, custos e limites. Registrar nomes e finalidades das configurações, nunca seus segredos.
- [x] Localizar referências anuais e estados persistidos no cliente, inclusive rascunhos, liga ativa e preferências.

Saída: matriz revisável com objeto, ação, ordem, precondições, contagens esperadas e evidência. Não executar a limpeza nesta fase.

### Notificações — complemento aprovado em 28/10/2026

Incluir explicitamente os três conjuntos abaixo no inventário, backup, restauração e roteiro de tratamento. As novas tabelas não são apenas logs descartáveis: seus marcadores impedem reenvios durante a temporada.

| Objeto | Papel e dependências | Tratamento a preparar para o corte |
| --- | --- | --- |
| `public.push_subscriptions` | Inscrições por aparelho, vinculadas ao usuário; referenciadas pelos dois controles de envio. | Preservar no backup privado e testar restauração; reinicializar inscrições conforme a nova adesão por aparelho, sem reutilizar automaticamente autorizações de 2026. |
| `public.push_automaticos` | Marcadores de ativação e baseline, trabalhos por temporada/rodada/tipo/aparelho, tentativas, reservas e registro de tentativa de transporte (`envio_tentado_em`). FK para inscrições com exclusão em cascata. | Preservar os marcadores de 2026 até o backup e a limpeza especificamente autorizada; tratar filas e reservas em andamento e preparar controles próprios de 2027, sem resumos retroativos ou duplicidade. |
| `public.push_consolidados_adm` | Controle separado dos avisos ao administrador, com ativação, eventos agregados e trabalhos por aparelho; FK para inscrições e autorreferência `evento_id`, ambas com exclusão em cascata. | Preservar eventos e trabalhos no backup, conferir vínculos e definir ordem de limpeza; inicializar o controle de 2027 sem reativar trabalhos ou eventos de 2026. |

Fontes: [migração dos automáticos](../../supabase/migrations/20261027172231_add_automatic_round_push.sql), [migração dos consolidados](../../supabase/migrations/20261027232038_add_admin_push_consolidation.sql), [release dos automáticos](../releases/v6.52.0-notificacoes-automaticas.md) e [release dos consolidados](../releases/v6.54.0-consolidados-push-adm.md). Confirmar o estado efetivo no ambiente no inventário futuro; esta atualização usa somente o repositório e não consulta produção.

### Matriz de consultas e limite de retorno

Com 30 participantes e 380 jogos, o cenário de participação completa contém **11.400 palpites**, 380 por participante e 300 por rodada; ultrapassa 1.000 na quarta rodada. Ligas privadas compartilham os mesmos palpites, sem multiplicá-los. O limite padrão da API é por resposta, não por tabela nem por linhas examinadas internamente no PostgreSQL. Confirmar a configuração efetiva do projeto durante o inventário; não depender de aumento do limite para garantir completude. Referências oficiais: [consulta](https://supabase.com/docs/reference/javascript/select) e [paginação](https://supabase.com/docs/reference/javascript/range).

| Consulta ou consumidor | Volume e proteção observada em 28/10/2026 | Atividade para 2027 |
| --- | --- | --- |
| Palpites encerrados por liga, estatísticas, duelos e disputas paralelas | Até 11.400; `loadLeaguePublicPicks` pagina de 500 em 500, ordena por jogo/usuário e confere total, duplicidade e páginas completas. | Preservar a proteção na entrada e atualização automática; homologar todo o campeonato e erros intermediários sem apresentar amostras como histórico completo. |
| Ranking oficial, provisório, movimentação e contagem de palpites por liga | Agregações no banco retornam uma linha por participante, cerca de 30, embora processem milhares de palpites. | Comparar totais com referência independente; não confundir limite de resposta com limite do cálculo SQL. |
| Meus palpites | Até 380 por participante na temporada; consulta sem paginação. | Confirmar isolamento anual e quantidade completa após o corte. |
| Jogos, caches de eventos e detalhes | Até 380 linhas por conjunto no modelo de uma temporada; eventos e jogadores ficam dentro do conteúdo de cada jogo. | Conferir limpeza e escopo anual; reavaliar se passar a haver histórico de várias temporadas no mesmo conjunto. |
| Progresso administrativo | Corrigido na v6.61.6: páginas de 500, ordenação estável, contagem exata e rejeição de leitura incompleta, duplicada ou com total alterado. | PR #295 publicado; testes de fronteiras, 11.400 palpites, 34 jogos × 30 participantes e falha/recuperação. Demais itens de CA13 pendentes. [Evidências](../releases/v6.61.6-progresso-adm-paginado.md). |
| Acompanhamento de notificações dos participantes e do ADM | Ambas as fontes usam páginas de 500, ordenadas por ID, com falha explícita para volume excessivo. Com um aparelho por participante, os três tipos em 38 rodadas podem gerar até 3.420 trabalhos (30 × 38 × 3), além dos controles. | Validar totais completos e filtros com múltiplos aparelhos; aferir tempo de resposta, pois o servidor agrega o histórico antes de paginar a apresentação. |
| Processamento de automáticos e consolidados | Seleção e cálculos no banco; reservas de até 100 trabalhos por execução. O histórico total pode superar 1.000 sem ser transferido integralmente ao processador. | Testar processamento de todos os lotes, concorrência, tentativas e continuidade; conferir a nova pontuação nos resumos. |
| Designações de participantes às ligas | RPC sem paginação retorna também histórico; o limite de 30 ativos não limita o acúmulo de designações. | Medir projeção e tratar completude da consulta quando ultrapassar 1.000, sem depender apenas da quantidade de usuários. |
| Inscrições e status de comunicação | Consultas sem paginação; número de aparelhos não equivale ao limite de participantes. Consultas cadastrais também podem acumular solicitações e inativos. | Conferir crescimento e prever leitura integral quando necessário, inclusive no envio manual; testar risco de inscrições ou cadastros omitidos. |
| Lembrete manual por rodada | Palpites filtrados por membros/jogos, até 300 no cenário normal; inscrições consultadas sem paginação. Existe limite operacional próprio de 100 aparelhos por envio. | Preservar distinção entre limite intencional de envio e truncamento da consulta; testar completude da seleção antes de validar o limite. |
| Modo legado de contingência | Desativado; `loadLegacyCompetitiveContext` lê palpites encerrados em uma única consulta sem paginação. | Não reativar para 2027 sem corrigir e homologar essa leitura; não tratá-lo como recuperação segura do histórico completo. |
| Auditorias de ligas | RPCs limitam intencionalmente as listagens aos 100 registros recentes. | Documentar que a tela não é exportação integral e preservar todo o histórico pelo backup. |
| Diagnóstico e recuperação | Contagens exatas e agregações no banco não exigem transferir todas as linhas; os logs recentes têm limite intencional. | Conferir resultados agregados e não usar essas telas como cópia integral dos registros. |
| Backup e exportação | Backup inicial integral por pg_dump e restauração isolada concluídos; procedimento do corte pendente; uma consulta REST única pode omitir registros de tabelas públicas e privadas. | Comprovar extração e restauração integrais com contagens por objeto, sem tratar o exportador sintético existente como backup. |

Fontes do código: [palpites paginados](../../js/league-public-picks.js), [consumidores do app](../../js/app.js), [progresso ADM](../../js/admin-pick-progress.js), [paginação de notificações](../../netlify/functions/_admin-notifications.mjs) e [status de comunicação](../../netlify/functions/status-comunicacao-participantes.mjs). A [release v6.51.4](../releases/v6.51.4-palpites-encerrados-completos.md) registra a correção do histórico de palpites; preservar sua cobertura de regressão.

## Fase 3 — Preparar e testar a preservação de 2026

- [ ] Completar pacote de recuperação independente: banco e código preservados; deploy ativo e metadados Netlify/Auth conferidos em 03/12. Disponibilização segura de segredos externos ainda pendente. [Registro operacional](INVENTARIO_PREPARACAO_2027.md#deploy-e-configurações-externas-conferidos--03122026).
- [x] Definir destino: pasta privada `Backup_2026` no OneDrive, fora do repositório; criada em 03/12/2026 e utilizada para o pacote privado validado. Responsável dispensou segundo destino.
- [x] Preparar ferramentas e laboratório local isolado; teste de exportação/restauração com três registros fictícios aprovado em 03/12/2026. [Evidências e limitações](INVENTARIO_PREPARACAO_2027.md#preparação-local-autorizada--03122026). Não substitui o ensaio integral com o backup real.
- [x] Conferir acesso local restrito, hashes e sincronização do pacote no OneDrive, mantendo arquivos sensíveis fora do Git.
- [ ] Conferir compartilhamento na nuvem e retenção; recuperação a partir da nuvem ainda não ensaiada.
- Em 03/12, conexão segura, exportação real, restauração e sincronização concluídas após autorização específica. Código arquivado na v6.61.5; considerar também a publicação posterior da v6.61.6 no pacote final do corte. [Estado detalhado](INVENTARIO_PREPARACAO_2027.md#backup-inicial-restaurado--03122026).
- [x] Preparar relatórios legíveis dos resultados e rankings finais das ligas, com critérios de desempate. Gerados no pacote privado e confirmados pelo responsável em 03/12/2026.
- [x] Restaurar uma cópia em ambiente isolado, sem sincronizações, notificações ou escritas no ambiente real. Banco inicial restaurado em 03/12; serviços externos não conectados.
- [x] Verificar contagens, relacionamentos, permissões, resultados, palpites e equivalência dos rankings. 71 tabelas idênticas, estruturas conferidas e Standard reconciliada com checkpoint 38; [evidências e limitações](INVENTARIO_PREPARACAO_2027.md#backup-inicial-restaurado--03122026). Exportação em aproximadamente 113 segundos; medir separadamente a restauração no ensaio do corte.
- [x] Conferir extração integral de `push_subscriptions`, `push_automaticos` e `push_consolidados_adm`, incluindo marcadores, reservas e autorreferências; restaurar sem executar filas nem enviar notificações. Contagem e checksum conferem na cópia inicial.
- [x] Preparar e executar o backup final com escritas suspensas; restauração, integridade e fotografia anterior à limpeza conferidas no corte de 04/12. Ver consolidação e roteiro.

Portão: restauração comprovada. Snapshots competitivos, exportador sintético e existência de um arquivo de backup não substituem a restauração testada do pacote completo. Confirmar capacidades e limitações atuais do serviço antes de escolher ferramentas e comandos.

## Fase 4 — Adaptar o aplicativo e homologar 2027

- [x] Corrigir completude do progresso ADM acima de 1.000 registros: v6.61.6 publicada, PR #295 integrado. Demais leituras e homologação integral CA13 permanecem pendentes.

- [x] Preparar contexto anual do cliente/servidor, Standard, filtros e RPCs: v6.63.0 e v6.64.0 publicadas, preservando 2026 ativa. Carga oficial, identidade anual e corte permanecem em seus itens próprios.
- [x] Preparar cadastro, aprovação manual, limite de 30, associação à Standard e inicialização segura do único administrador: v6.63.0 publicada; testes isolados concluídos. Inicialização real reservada ao corte.
- [x] Publicar e validar a regra de placar invertido para 2027: [v6.62.0](../releases/v6.62.0-pontuacao-por-temporada.md), PR #297 integrado, migração remota conciliada e preservação de 2026 conferida. Homologação integrada da abertura permanece nas fases seguintes.
- [ ] Confirmar cobertura e cota da API-Football para 2027; revisar temporada, competição, formato de rodadas, clubes, IDs, escudos e mapeamento de jogos.
- [ ] Validar classificação, eventos, estatísticas e escalações desde o início de 2027, conforme disponibilidade da fonte, removendo dependências funcionais dos pilotos de 2026 quando necessário ao novo ano.
- [x] Preparar os estados sem calendário/classificação (v6.65.0) e título “Aguardando calendário” (v6.67.1), sem inventar jogos. A homologação com calendário oficial parcial e horários provisórios depende da fonte.
- [x] Atualizar identidade anual, manifesto, textos, regulamento e Central: v6.66.0 publicada pelo PR #307. Preserva exemplos históricos de 2026. Android e acesso no endereço novo conferidos; iPhone e atualização de instalação antiga continuam no item de aparelhos da Fase 6.
- [x] Executar as duas renomeações, links e retornos OAuth; produção no endereço sem ano, mesmo ID, descartável desativado. Sem continuidade obrigatória do endereço antigo. Nova origem e login Google conferidos.
- [x] Separar estados por participante/temporada e ignorar o legado sem apagá-lo (v6.66.0). Inscrições antigas removidas no corte; nova adesão e push individual confirmados em aparelhos reais. Isso não comprova migração de uma instalação antiga.
- [x] Publicar versões compatíveis, com ordem, testes e mitigação: v6.66.0, v6.67.0 e v6.67.1 integradas e encerradas.

Saída: versão candidata homologável. Validar ferramentas e documentação oficial vigente nas tarefas técnicas; este plano não prescreve comandos operacionais não verificados.

## Fase 5 — Elaborar o roteiro de corte e recuperação

Roteiro preparado, revisado e executado mediante autorizações específicas em 04/12. A [consolidação do roteiro](ROTEIRO_CORTE_2027.md#consolidação-operacional--08122026) distingue procedimentos concluídos das limitações de recuperabilidade, volume e rodada real; não autoriza repetir o corte.

- [x] Detalhar responsável, alvo, precondição, ação, resultado esperado, conferência e recuperação de cada etapa.
- [x] Preparar manutenção e bloqueio de escritas: cadastros, palpites, sincronizações manuais/agendadas, lembretes e demais produtores identificados.
- [x] Bloquear processamento automático e consolidado no corte; zero reservas/trabalhos em curso e controles preservados no backup. O cron Netlify permaneceu cadastrado, impedido pela Data API desativada; não houve pausa física do agendamento.
- [x] Impedir que abas antigas, sessões existentes ou tarefas em andamento gravem durante o corte ou recuperem autorizações de 2026.
- [x] Definir reinicialização de Auth, sessões, autorizações, membros e inscrições push por procedimento suportado, testado e revisado especificamente.
- [x] Preparar procedimentos de limpeza e inicialização com alvos e precondições explícitos, conferência prévia de contagens, controle de repetição e comportamento em falhas parciais.
- [x] Definir tratamento dos registros protegidos, sequências e relacionamentos a partir do inventário; não autorizar exclusão genérica em cascata.
- [x] Ordenar alterações de banco, configurações e deploy para evitar código antigo operando sobre dados incompatíveis.
- [x] Definir critérios de interrupção, ponto de retorno, restauração e comunicação. Reverter apenas o deploy não recupera dados apagados.
- [x] Prever tratamento dos cadastros e palpites novos se uma restauração for necessária após a abertura; não sobrescrevê-los silenciosamente.
- [x] Para migrações, seguir o workflow: mecanismo de aplicação definido, reconciliação de arquivo/registro/histórico remoto e check aprovado antes dos portões correspondentes.

Saída alcançada: roteiro e ensaio revisados, operação específica autorizada e corte concluído. Recuperação futura requer decisão própria e preservação dos registros novos de 2027.

## Fase 6 — Ensaiar a transição e registrar evidências

- [x] Executar o roteiro completo em ambiente isolado com estrutura representativa, sem enviar comunicações reais. Ensaio de 04/12, EC01–EC07; não fecha CA01–CA14 integralmente.
- [x] Testar falhas parciais, repetição, sessões antigas, acesso indevido, recuperação administrativa e restauração. Ensaio isolado com retorno e preservação de dados novos.
- [x] Executar `npm run check`, testes específicos de código e SQL e conferência de histórico de migrações quando aplicável. Evidências nas releases e nos procedimentos do ensaio; esta consolidação não repete esses testes funcionais/SQL.
- [ ] Concluir a matriz de aparelhos: Netlify Dev, desktop/celular e foco conferidos nas entregas; instalação/adesão do administrador no Android e recebimento individual confirmados. iPhone e atualização de instalação antiga permanecem sem evidência.
- [ ] Completar homologação dos estados com dados oficiais parciais e falhas reais da fonte. Calendário vazio, estatísticas sem dados e título sem calendário já conferidos; cenários isolados constam das releases, sem equivalência automática a todas as jornadas remotas.
- [ ] Homologar cenário sintético com 30 participantes, 380 jogos e 11.400 palpites, comparando históricos e agregados com referência independente. Incluir fronteiras 999/1.000/1.001, falha de página intermediária, alterações entre páginas e troca de liga; resultados incompletos devem ser rejeitados.
- [ ] Integrar ao ensaio a evidência já existente de 34 jogos no progresso ADM; completar histórico de designações acima de 1.000 e múltiplos aparelhos nos controles de notificações. Conferir contagens, desempenho e todos os lotes sem disparos reais.
- [ ] Concluir validação operacional dos lembretes e consolidados automáticos na primeira rodada. Reinicialização dos controles e negativas foram ensaiadas; corte sem filas antigas e nova adesão/recebimento individual foram confirmados. Isso não valida lembrete/resumo automático com partidas reais.
- [ ] Registrar os critérios CA01–CA14 abaixo, resultados e pendências; acompanhar pendências posteriores ao corte já executado.

Portão: ensaio aprovado pelo responsável, restauração comprovada e nenhuma pendência impeditiva.

### Validação de volume — cobertura e lacunas

CA13 continua **parcial**. A existência de testes e evidências de um componente não fecha a jornada completa. A consolidação documental inicial apenas localizou a cobertura abaixo. Posteriormente, mediante aprovação específica em 08/12, foi executado o [teste completo isolado](VALIDACAO_VOLUME_2027.md): oito critérios JavaScript aprovados e um reprovado; SQL misto, ranking oficial e checkpoints aprovados em 2026/2027. A01 confirmou truncamento silencioso das listagens administrativas com mais de 1.000 linhas. Nenhum dado, configuração ou código funcional de produção foi alterado; a correção exige entrega própria.

| Frente | Cobertura localizada | Evidência ainda necessária para o próximo plano |
| --- | --- | --- |
| Progresso ADM | [v6.61.6](../releases/v6.61.6-progresso-adm-paginado.md) e [teste](../../scripts/test-admin-pick-progress.mjs): 34 × 30 = 1.020, 11.400 registros, páginas de 500, fronteiras, falhas e recuperação; prévia local documentada. | Reutilizar esses resultados e integrá-los à referência única do campeonato sintético, sem repetir a correção já entregue. Não equivalem a latência de produção. |
| Histórico, estatísticas e rankings | Leitura paginada em [league-public-picks](../../js/league-public-picks.js) e testes de completude existentes. | Exercitar 30 × 380 na jornada integrada com referência independente, troca de liga, página intermediária falha/alterada e totais completos; identificar o que já está comprovado antes de escrever testes novos. |
| Pontuação e checkpoints | [v6.62.0, P04](../releases/v6.62.0-pontuacao-por-temporada.md#fase-3--critérios-e-evidências) registra execução SQL de 30 participantes, 380 jogos e 11.400 palpites, com invertidos distintos em 2026/2027; [script](../../scripts/test-season-scoring-checkpoints.mjs). | Reutilizar a evidência já registrada e ampliar a comparação integrada além desse cenário homogêneo; não repetir essa validação como se estivesse inédita nem dar CA13 integral como encerrado. |
| Designações e cadastros | Plano identifica RPCs/listagens com risco de truncamento histórico; 30 ativos não limita o histórico. | Medir acima de 1.000 designações/solicitações e comprovar completude ou falha explícita. Uma correção de código eventualmente necessária terá escopo próprio. |
| Controles de notificações | Paginação de 500 e testes de acompanhamento/consolidados existentes; envio individual real homologado para ADM/comum. | Validar histórico volumoso, filtros, múltiplos aparelhos, lotes e tempos com transporte simulado; envio individual real não prova completude de todo o histórico. |
| Ensaio integrado | [Procedimentos isolados](../../supabase/operations/README.md) e referência restaurada de 2026 preservados. | Definir conjunto fictício único, resultados esperados independentes, métricas, falhas, limites e evidências em ambiente isolado. Não inserir jogos de teste nem 30 contas fictícias em produção. |

Atualização da matriz acima: os cenários integrados de históricos/estatísticas/rankings, fronteiras, negativas, notificações e lotes já foram executados no teste isolado de 08/12; a coluna de evidência necessária preserva o planejamento anterior, com resultados discriminados no relatório vinculado. A lacuna confirmada agora é a completude de designações e cadastro administrativo acima de 1.000. Tempos são locais, sem medição de produção. Próxima entrega: propor correção específica de A01 e repetir os critérios afetados, sem repetir o corte ou inserir dados fictícios em produção.

Atualização posterior de 08/12: correção específica de A01 implementada e validada na [candidata v6.67.2](../releases/v6.67.2-listagens-administrativas-paginadas.md), ainda não publicada. Duas listagens paginadas completas, negativas e recuperação aprovadas; teste completo de volume repetido, nove critérios JavaScript aprovados. O componente do CA13 que falhava está validado localmente, sem antecipar publicação, capacidade remota ou homologação da primeira rodada. Não há nova pendência de implementação para o mesmo defeito enquanto a candidata aguarda revisão.

## Fase 7 — Encerrar 2026 e preparar a abertura

- [x] Responsável confirmou em 04/12 que o campeonato e o bolão de 2026 terminaram, o vencedor está definido e todos foram comunicados. A conferência técnica final de integridade/ocorrências integra o roteiro de corte; esta confirmação não substitui essa conferência.
- [x] Resultados e rankings finais das cinco ligas conferidos em cópia restaurada, relatórios emitidos e confirmados pelo responsável em 03/12. Atualizar/verificar o pacote no backup final do corte.
- [ ] Confirmar cobertura esportiva e dados disponíveis para 2027, sem exigir tabela completa para abrir cadastros homologados.
- [x] Janela e ações do corte autorizadas, comunicação de despedida enviada pelo responsável e operações de 04/12 concluídas. Convites posteriores usam o endereço novo e cadastro próprio.
- [x] Revisar ensaio e autorizar especificamente a execução do corte antes da limpeza. Limitações remanescentes não podem ser encerradas por esta marcação histórica.

## Fase 8 — Executar o corte especificamente autorizado

- [x] Confirmar autorização, ambiente e versão dos procedimentos; iniciar manutenção e interromper escritas, inclusive tarefas em andamento.
- [x] Gerar backup final e relatórios; verificar integridade e recuperação prevista antes de prosseguir.
- [x] Conferir alvos e contagens; executar somente o tratamento aprovado para cada conjunto, preservando estrutura e histórico de migrações.
- [x] Inicializar 2027, configurações, único administrador e Standard; conferir ausência de autorizações e vínculos antigos.
- [x] Publicar versão compatível sob bloqueios e liberar acesso após o prazo de tokens e autorização de homologação. Publicações posteriores até v6.67.1 conferidas.
- [ ] Carregar e conferir os jogos oficiais de 2027 quando disponíveis, com temporada, clubes, rodadas e horários validados.
- [ ] Completar a matriz operacional: login Google, cadastro pendente, aprovação, perfil, ADM/comum e Standard já homologados. Calendário/diagnóstico com dados reais, iPhone e rotina de backup de 2027 permanecem pendentes nos respectivos recortes.
- [x] Liberar Data API e Google para homologação e manter cadastros abertos por autorização explícita. O responsável dispensou mudança do cron e aceitou consultas automáticas; push automático permanece sem reativação neste recorte. Não representa autorização para importar ou enviar avisos novos.

## Fase 9 — Acompanhar a abertura e a primeira rodada

- [x] Abrir cadastros; responsável determinou mantê-los abertos. Jornada de uma convidada comum concluída, sem privilégios administrativos. Calendário oficial permanece pendente.
- [ ] Acompanhar limite de 30, associação à Standard, novo consentimento push e ausência de acesso administrativo indevido.
- [ ] Monitorar integração, cota, horários, erros e ausência de comunicações para inscrições antigas.
- [ ] Conferir primeiro fechamento real, resultados, aplicação da nova regra, rankings e estatísticas.
- [ ] Validar primeiras capturas e checkpoints de recuperação e executar rotina de backup de 2027.
- [ ] Registrar incidentes e tratá-los em entregas próprias; concluir a transição após a primeira rodada operacionalmente validada.

## Fase 10 — Registrar entregas e encerrar o trabalho

- [ ] Manter neste plano o acompanhamento das atividades e evidências, sem duplicar os roteiros técnicos específicos.
- [ ] Atualizar roadmap quando mudar o estado; registrar decisões duradouras e atualizar versão, changelog e releases nas entregas funcionais.
- [ ] Revisar diff, arquivos novos, testes, preservações e limitações em cada entrega.
- [ ] Executar commit, push e PR somente com as autorizações correspondentes; merge humano, sem excluir branches durante o merge.
- [ ] Após merge confirmado e autorização de Encerramento, atualizar main e remover as branches integradas conforme o workflow.

## Critérios de aceite da transição

| ID | Critério | Evidência exigida antes da conclusão |
| --- | --- | --- |
| CA01 | Histórico de 2026 preservado e recuperável | Restauração isolada, comparação de contagens, relações e rankings; relatórios finais e integridade do backup no destino único aprovado do OneDrive, com sincronização conferida. Segundo local dispensado por decisão de 03/12/2026. |
| CA02 | Nenhum resíduo competitivo ou operacional incompatível em 2027 | Matriz de tratamento executada e consultas de integridade por objeto, incluindo schemas privados e caches. |
| CA03 | Novo cadastro, aprovação, limite de 30 e único administrador | Jornadas completas, tentativa do 31º participante e recuperação administrativa testada. |
| CA04 | Contas e sessões antigas não recuperam permissões | Testes negativos com sessão antiga, usuário pendente, inativo, comum e sem sessão, inclusive escrita direta e RPCs aplicáveis. |
| CA05 | Standard inicial e isolamento das ligas preservados | Conferência de temporada e membros; testes de visibilidade, papel e uso compartilhado dos palpites em cenário sintético com outra liga. |
| CA06 | Integração usa somente a temporada correta | Conferência de competição, temporada, clubes, IDs, rodadas, agenda e classificação; testes de duplicidade e dados de outro ano rejeitados. |
| CA07 | Pontuação e fechamento equivalentes ao regulamento | Casos de 10/5/3/1, invertido de 1 sem acumular, empates, zero, desempates e fronteira dos 30 minutos no cliente e banco. Evidência de preservação de 2026. |
| CA08 | Recuperação funciona em 2027 | Capturas sintéticas, históricos e checkpoints verificados; diagnóstico saudável e recuperação ensaiada. |
| CA09 | Interface funciona desde o início da temporada | Validação de estados vazios e incompletos em celular/desktop, toque, teclado e foco; Home vigente preservada. |
| CA10 | Endereço, cache, instalação e push coerentes | URL disponível confirmada, links e retorno OAuth testados, atualização de instalação antiga, rascunhos isolados e nova ativação por aparelho. |
| CA11 | Corte e recuperação controlados | Ensaio completo com falha parcial, bloqueio de escritas antigas, backup final e roteiro com ordem, limites e responsáveis aprovados. |
| CA12 | Primeira rodada validada operacionalmente | Conferência do fechamento, resultados, pontos, rankings, integração, notificações e recuperação, com ocorrências impeditivas resolvidas. |
| CA13 | Histórico e operações completos acima de 1.000 registros | Cenário de 11.400 palpites com comparação independente; progresso ADM e designações acima do limite; notificações em múltiplos aparelhos, paginação, fronteiras, falhas intermediárias e tempos registrados, sem totais parciais apresentados como completos. |
| CA14 | Controles de notificações preservados e reinicializados corretamente | Backup e restauração das três tabelas, conferência de FKs/autorreferência, suspensão de processadores e reservas, controles novos de 2027, nenhuma fila antiga retomada, duplicidade ou resumo retroativo, nova adesão por aparelho e pontos dos resumos equivalentes ao regulamento. |

## Arquivos potenciais e ações Git

Esta entrega documental altera somente este arquivo, o trecho de 2027 do `ROADMAP.md` e a atualização da DEC-2026-066 em `docs/ai/DECISION_LOG.md`, na branch aprovada `docs/plano-temporada-2027`. Não muda versão, changelog ou release.

O complemento aprovado em 28/10/2026 altera somente este plano, na branch `docs/notificacoes-plano-2027`, incluindo controles de notificações e completude das consultas. Preserva cronograma, decisões funcionais, roadmap e versão; não executa as correções, a limpeza ou a homologação futura aqui previstas. Validação documental: diff, consistência, links e verificações documentais do projeto. Commit, push e PR dependem de autorização específica para esta entrega.

As futuras entregas podem envolver `js/config.js`, `js/app.js`, contexto de ligas, motores de cálculo, `netlify/functions/`, `src/sports-data/`, novas migrações/testes/registro canônico em `supabase/`, scripts, `index.html`, manifesto, service worker, ativos, Central e documentação. Esta lista é um mapa de investigação, não autorização ampla de alteração. Cada implementação partirá da main atualizada e proporá branch própria com prefixo adequado.

## Pendências obrigatórias antes do corte

- [ ] Conferir acesso, retenção, integridade e sincronização do backup no destino único aprovado do OneDrive.
- [x] Confirmar controle do endereço permanente e definir abordagem: dois projetos na mesma conta; nome desejado ocupado pelo projeto descartável. Liberar esse nome e renomear a produção atual, sem preservar o endereço de 2026. Operação concluída; contrato histórico preservado na Fase 12.
- [x] Janela de manutenção e corte executados em 04/12, conforme consolidação e roteiro.
- [x] Inventário, planos técnicos, restauração e ensaio concluídos nos recortes registrados; limitações de recuperação externa e homologação futura permanecem abertas.
- [x] Autorizações específicas obtidas para as operações já executadas. A aprovação do regulamento de 2027 não autoriza alterar 2026 ou apagar dados atuais.

## Fase 11 — Análise da integração esportiva para 2027

Análise documental aprovada em 04/12/2026, branch `docs/integracao-esportiva-2027`, baseada na main `f8661c7933e4c69003753da03cb8a4722f37cf05` (v6.63.0, PR #298). Risco desta etapa **baixo**: leitura do código e atualização de quatro documentos. Não houve consulta nova à API, acesso operacional ao banco, mudança funcional ou contratação. A observação de 03/12 de ausência de dados para 2027 é histórica, não comprova a situação atual nem permite prever uma data de publicação pelo fornecedor.

### Evidências no código vigente

| Área e fonte | Achado e consequência para 2027 |
| --- | --- |
| [Constantes](../../netlify/functions/_constants.mjs), [integração oficial](../../netlify/functions/_api-football-official.mjs) | `SEASON_YEAR=2026` define fixtures, standings e namespace da classificação. A leitura canônica dos jogos na sincronização não filtra temporada. Trocar somente a constante não garante isolamento. |
| [Adaptador](../../src/sports-data/api-football-adapter.mjs) | Normalização de `Regular Season - N` aceita apenas liga 71/2026. Em 2027, rodada vira null com warning. Validação de formato não substitui conferência explícita da competição/temporada esperadas nos consumidores. |
| [Agendamento](../../netlify/functions/sincronizar-jogos-agendado.mjs) | Seleção de jogos próximos e último log de sucesso não isolam temporada. O mesmo agendamento também executa notificações; mudar a constante alcança os dois fluxos. |
| [Classificação](../../netlify/functions/classificacao-brasileirao.mjs), [catálogo](../../src/sports-data/api-football-team-catalog.mjs) | Nomes canônicos vêm dos jogos, sem filtro anual na consulta. A cobertura deve corresponder exatamente aos clubes da classificação: calendário vazio ou parcial pode impedir essa correspondência. Ausência de standings hoje resulta em fallback do mesmo ID de cache ou erro, sem estado específico de início de temporada. |
| [Eventos](../../src/sports-data/api-football-event-projection.mjs), [detalhes](../../src/sports-data/api-football-game-details.mjs) | Projeções do fluxo automático não exigem rodada 25/26. Detalhes são buscados para jogos ao vivo ou agendados na janela definida; não há busca de detalhes pós-jogo nessa seleção. Estatísticas e escalações ausentes são recusadas/preservadas conforme o componente, sem inventar valores. Exigir teste da transição ao encerramento, não prometer recuperação final automática já existente. |
| [Ferramentas de eventos](../../src/sports-data/api-football-event-reprocessing.mjs), [carga de gols](../../src/sports-data/api-football-event-backfill.mjs), [carga de detalhes](../../src/sports-data/api-football-game-details-backfill.mjs) | Restrições a 2026 e rodadas 25/26 pertencem a utilitários manuais históricos importados por scripts, não pelo fluxo automático das Functions. Preservar essas travas; eventual ferramenta de carga de 2027 terá escopo próprio. |
| [Escudos](../../src/sports-data/api-football-local-crests.mjs), [sondagem](../../netlify/functions/_api-football-local-crests.mjs) | Lista fixa de 20 IDs determina cobertura e sondagem. O caminho de imagem aceita outros IDs, mas isso não comprova arquivo existente nem lista correta de 2027. Conferir clubes oficiais antes de alterar catálogo/ativos. |
| [Diagnóstico](../../netlify/functions/diagnostico-sistema.mjs) | Logs filtrados por fornecedor, não temporada; jogos recentes sem filtro anual. Fallback do cache mais recente pode diagnosticar outra temporada. Exigir contexto anual também na evidência de saúde e distinguir ausência esperada de dados de falha de transporte. |
| [Push automático](../../netlify/functions/_automatic-round-push.mjs), [acompanhamento](../../netlify/functions/acompanhamento-notificacoes.mjs) | Usam `SEASON_YEAR` nos trabalhos, payloads ou consultas. Configuração anual compartilhada requer coerência com o banco antes de sincronização ou notificações; não liberar trabalho de outro ano. |

### Sequência funcional proposta — ainda sem autorização de implementação

1. **Contexto anual do servidor e isolamento.** Resolver competição/temporada por fonte coerente com o contexto operacional existente, sem usar o relógio. Validar contexto antes de chamadas e escritas; filtrar jogos da sincronização, classificação, agendamento e diagnóstico. Conferir ano/competição das respostas, IDs e lados do confronto. Separar cache/logs por temporada. Incluir os consumidores de notificações da configuração compartilhada, preservando adesão e processamento atuais. A forma de acesso ao contexto pelo servidor deve ser revisada: a consulta pública atual exige participante aprovado e não deve ganhar exceção de autorização apenas para acomodar o serviço.
2. **Início de temporada sem dados completos.** Definir resposta explícita para calendário e classificação indisponíveis, sem exibir 2026 como 2027. Preservar cache válido do mesmo ano em falha da fonte. Com calendário parcial, validar cobertura do catálogo e não promover nomes externos automaticamente. Calendário vazio não autoriza criar jogos; horário provisório/desconhecido não deve liberar fechamento inseguro.
3. **Cobertura e carga oficial.** Consultar disponibilidade, plano/cota, clubes, formato de rodadas e fixtures por canal autorizado, registrando horário, endpoint lógico, contagem, erros e limites sem credenciais. Ausência de dados não impede testes sintéticos ou cadastro homologado. Preparar carga/reconciliação de 2027 separada, sem reaproveitar jogos ou vínculos de 2026. Revisar escudos após confirmar clubes; não ampliar contrato de 38 rodadas/20 clubes sem evidência e decisão.
4. **Dados auxiliares desde a rodada 1.** Homologar eventos, estatísticas e escalações com fixtures sintéticas de 2027 e depois observação real disponível. Cobrir dados vazios, parciais, correções e encerramento. Se for necessária recuperação pós-jogo, propor comportamento, janela e orçamento específicos antes de implementar. Preservar utilitários históricos restritos a 2026.

Esforço relativo: **alto** para contexto/isolamento (servidor, agendamento, diagnóstico e consumidores de push); **médio** para normalização e estados indisponíveis; **variável** para catálogo/carga e cobertura real, dependentes do fornecedor. Isso não é estimativa de prazo: o recorte final e a disponibilidade da fonte ainda precisam ser confirmados. Recomenda-se dividir em entregas focadas na ordem acima.

### Arquivos potenciais e validação da primeira entrega funcional

Escopo potencial: `netlify/functions/_constants.mjs`, `_api-football-official.mjs`, `sincronizar-jogos-agendado.mjs`, `classificacao-brasileirao.mjs`, `diagnostico-sistema.mjs`, consumidores anuais de push/acompanhamento; `src/sports-data/api-football-adapter.mjs`; testes de adaptador, cutover, diagnóstico, janela de sincronização e notificações em `scripts/`. Novo módulo de contexto ou migração somente se justificado no plano específico, com permissões e rollback revisados. Não há autorização ampla para todos esses arquivos.

Risco da implementação futura: **alto**, por sincronização, produção, dados competitivos e interação com notificações. Branch sugerida para a primeira entrega: `feature/integracao-esportiva-temporada`. Versão, changelog, release, roadmap e decisões deverão acompanhar o escopo final aprovado. A documentação histórica da API permanece referência; sua evolução normativa deve constar da mesma proposta quando necessária.

| Critério proposto | Evidência exigida |
| --- | --- |
| E01 — 2026 preservado | Equivalência de requisições válidas, atualizações, cache e dados competitivos de 2026; testes específicos e comparação isolada. |
| E02 — Isolamento anual | Cenários com jogos/logs/cache de dois anos; respostas de outro ano/competição e IDs conflitantes recusados antes da escrita; contexto ausente/ambíguo não chama fornecedor nem dispara push. |
| E03 — Rodada 1 de 2027 | Normalização sintética de liga 71/2027, fronteiras 1/38, formato desconhecido e ausência de rodada; sem alterar ferramentas históricas. |
| E04 — Abertura sem calendário | Calendário vazio/parcial e standings ausentes distinguíveis de erro; nenhuma reutilização de cache de 2026 nem criação de dados fictícios em produção. |
| E05 — Coerência operacional | Sincronização manual/agendada, classificação, diagnóstico e consumidores anuais concordam sobre temporada; nenhum envio real nos testes. Reservas de cota e fechamento de 30 minutos preservados. |
| E06 — Entrega verificável | `npm run check`, testes específicos, Netlify Dev e cenários de interface afetados; rollback/mitigação e ordem de publicação definidos. Homologação de 11.400 palpites continua na Fase 6, sem ser dada como concluída por estes testes. |

### Implementação subsequente autorizada — 04/12/2026

Atualização: isolamento anual v6.64.0 publicado pelo PR #300, merge `4324985fb39bd0c82155d44b2602a36a42f5031b`. Segundo recorte aprovado em implementação na [v6.65.0](../releases/v6.65.0-abertura-sem-calendario.md): calendário/classificação pendentes, cadastro sem favorito e proteção contra tabela antiga. Não executa a abertura real.

Consulta pelo painel autenticado da API-Football em 04/12: `leagues?id=71&season=2027`, `teams?league=71&season=2027`, `fixtures?league=71&season=2027` e `standings?league=71&season=2027` retornaram zero resultados, sem erros e com paginação completa. Status informou plano Pro ativo, limite diário de 7.500 e término em 25/02/2027. São observações daquele momento, sem previsão de publicação, confirmação de cobertura de 2027 ou contratação/renovação. Nenhuma credencial registrada.

Análise publicada pelo PR #299, merge `5749847626745de8e2dc374f547c324e890bdc3c`. Primeiro recorte funcional aprovado na branch `feature/integracao-esportiva-temporada`, candidata v6.64.0: contexto anual do servidor e isolamento de consultas, respostas, cache, logs e consumidores de notificações. [Arquivos, critérios, evidências e reversão](../releases/v6.64.0-isolamento-anual-servidor.md). Sem migração, alteração de permissões, ativação de 2027 ou sincronização real. Classificação indisponível mantém tratamento atual de erro/fallback válido; experiência completa de abertura, cobertura/cota real e carga oficial continuam em entregas próprias. A conciliação documental do changelog e DEC-2026-073 está incluída neste recorte aprovado de versão e documentação.

### Limites e estado desta análise

Alterados somente este plano, `ROADMAP.md`, `VERSION.md` e a nota v6.63.0, para registrar análise e publicação confirmada do PR #298. Número de versão mantido; nenhuma alteração em código, banco, configuração, segredos, Auth, escudos ou ambiente publicado. Anexos pessoais preservados. O título inicial do changelog e o status da DEC-2026-073 ainda refletem revisão; sua conciliação fica para a próxima entrega documental autorizada que inclua esses arquivos, sem alterar a evidência de publicação registrada aqui.

**Registro histórico da proposta, anterior às entregas consolidadas em 08/12:** disponibilidade e cota da API não foram reconsultadas; não há compromisso de data do fornecedor nem confirmação de clubes de 2027 nesta etapa. Identidade visual, endereço, OAuth/PWA, caches do navegador, nova adesão push, corte e recuperação completos continuam com escopos próprios. Nenhum commit, push ou PR autorizado por esta aprovação documental. O próximo portão é revisar e aprovar o recorte da primeira implementação funcional, com os arquivos e critérios finais.

## Fase 12 — Transição simplificada para o endereço permanente

Decisão final de 04/12/2026, posterior ao roteiro documental do [PR #302](https://github.com/paulorigazzo/bolao-brasileirao-2026/pull/302): preservar a infraestrutura do projeto atual e renomeá-lo para `bolaorigazzo`. O projeto descontinuado que ocupa esse nome é descartável e nunca foi acessado por participantes, conforme confirmação do responsável. Não preservar o endereço de 2026 e não implementar redirecionamento. Esta seção substitui o roteiro anterior; a DEC-2026-076 permanece apenas como histórico, superada pela DEC-2026-077.

Registro na branch `docs/transicao-simplificada-2027`, a partir da main `8abf81f5504a1ded6a6f8850f55cae7b01c96f50`. Risco **baixo nesta entrega**, restrita ao plano, roadmap e registro de decisões. Preparação funcional e corte futuros continuam de risco **alto**. A produção permanece v6.65.0, sem mudança de número de versão ou de ambiente nesta etapa.

### Alvos e escopo da decisão

| Papel | Projeto Netlify | Tratamento previsto |
| --- | --- | --- |
| Aplicativo principal | `bolaorigazzo2026`, ID `097353e0-40fe-432e-97ff-79d904c9337d` | Renomear para `bolaorigazzo`, mantendo o mesmo projeto, vínculo Git e infraestrutura. Novo endereço oficial: `https://bolaorigazzo.netlify.app/`. Conferir configurações e integrações após a troca; não reconstruí-las em outro projeto. |
| Tentativa descontinuada | `bolaorigazzo`, ID `5f6ccbaa-5418-46c3-9d86-909d89068cd4` | Conteúdo descartável; arquivamento da v6.1.2 dispensado pelo responsável. Liberar o nome por renomeação para outro nome válido/disponível, por exemplo `bolaorigazzo-descontinuado`. Excluir o projeto não é necessário para esta abordagem e não será executado como etapa implícita. |
| Banco canônico | Supabase `hfrygykchiqhxcgabedm` | Manter o projeto. A mudança de nome/endereço não migra nem limpa dados; limpeza e inicialização de 2027 seguem o corte específico das Fases 5–8. |
| Endereço de 2026 | `https://bolaorigazzo2026.netlify.app/` | Descontinuar quando o projeto principal for renomeado. Não reivindicar novamente o nome, criar site auxiliar ou manter links antigos por requisito desta preparação. |

O inventário somente de leitura constatou que a tentativa antiga foi publicada manualmente, sem vínculo Git identificado, aponta no cliente para o mesmo Supabase e contém configuração de sincronização a cada cinco minutos. Isso não comprova credenciais válidas, execução bem-sucedida ou escrita no banco. Renomear esse projeto não desativa suas funções; a rotina antiga deve ser neutralizada por procedimento específico antes de concluir a transição. Não retomar a leitura geral de variáveis que possa recuperar segredos fora do escopo autorizado.

### O que foi simplificado

- Não migrar o aplicativo/configuração de produção para o projeto descontinuado, nem copiar segredos entre projetos como estratégia da mudança.
- Não arquivar/restaurar o código antigo v6.1.2, testar instalações de participantes nesse endereço ou manter esse projeto como ponte.
- Não preparar redirecionamento, preservar convites de 2026 ou testar continuidade dos links antigos como critérios de abertura.
- Incluir o link novo desde o primeiro convite e cadastro de 2027. Novo cadastro, aprovação manual, escolha opcional de time e nova adesão push por aparelho permanecem no plano.
- Acesso dos participantes à campanha de 2026 deixa de ser condição para avançar. Durante a manutenção ele poderá ser interrompido; não houve bloqueio ou alteração de acesso nesta entrega documental.

### Sequência de preparação e manutenção

Preparação dos links aprovada em 04/12, na branch `feature/endereco-permanente`, [candidata v6.65.1](../releases/v6.65.1-endereco-permanente.md). Ajusta endereços no app/Central e prévias, preservando o Histórico de 2026 e sem operações remotas. A mudança de endereço pode anteceder o corte de dados para permitir a divulgação do Histórico no endereço definitivo; não publicar links enquanto o nome servir a tentativa antiga. Suspensão operacional e corte continuam com autorização própria. Esta entrega não implementa o mecanismo reutilizável de manutenção proposto anteriormente.

Atualização operacional posterior, autorizada em 04/12: projeto descartável desativado e renomeado para `bolaorigazzo-descontinuado`; produção atual renomeada para `bolaorigazzo`, mantendo seu ID. Site URL/retornos Supabase ajustados, retornos de 2026 retirados e entrada do Cestou preservada; login Google e acesso administrativo conferidos na origem nova, com encerramento da sessão de teste. Publicação coordenada do código no [PR #305](https://github.com/paulorigazzo/bolao-brasileirao-2026/pull/305); [evidências e limites](../releases/v6.65.1-endereco-permanente.md#fase-5--operações-autorizadas-e-evidências-remotas). Nenhuma limpeza, suspensão do principal, backup final ou inicialização de 2027 executada.

1. **Concluir roteiro e ensaio.** Revisar o [roteiro documental de corte e ensaio](ROTEIRO_CORTE_2027.md), preparado em 04/12/2026, e resolver os mecanismos pendentes P01–P08 antes da operação. Ensaiar em ambiente isolado os procedimentos de dados, contas, sessões, notificações e inicialização já previstos. Confirmar identidade do único administrador e os critérios gerais de prontidão. Não aguardar tabela completa da API para preparar cadastro e corte homologados; não inventar jogos ou horários.
2. **Preparar código e login antes de renomear.** Ajustar endereço oficial, Central, convites, mensagens e verificações de hostname das prévias. Preparar manifesto, instalação, service worker e tratamento dos estados antigos aplicáveis. Conferir Site URL/allowlist do Supabase, origens no Google e callback do mesmo Supabase; especificar mudanças mínimas e testes, sem presumir necessidade de trocar o callback. Código/publicação e configurações remotas terão plano próprio. Não publicar convites para o novo endereço enquanto ele ainda servir a tentativa antiga.
3. **Definir janela e início da manutenção.** Como o responsável confirmou encerramento e comunicação de 2026, a manutenção pode ser antecipada após ensaio e aprovação do roteiro. Confirmar autorização operacional com ambiente, alvos e versões. Suspender todos os produtores atuais e neutralizar a rotina da tentativa descontinuada; aguardar tarefas/reservas em andamento e impedir escritas por sessões/abas antigas.
4. **Gerar e conferir backup final.** Com escritas suspensas, preservar dados de 2026, relatórios e código/configuração atuais necessários à recuperação. Conferir integridade e procedimento restaurável antes da limpeza. O destino único aprovado continua sendo `Backup_2026` no OneDrive. A dispensa de arquivar a tentativa antiga não dispensa a preservação da produção e do banco.
5. **Executar as duas renomeações.** Confirmar IDs para não trocar o alvo. Renomear o projeto descartável para o nome alternativo disponível, liberando `bolaorigazzo`; em seguida renomear a produção atual para `bolaorigazzo`. Conferir o resultado real de cada operação, o mesmo ID da produção, HTTPS e URLs. As operações não são atômicas; não garantir recuperação imediata de nomes liberados. Se o nome desejado ficar indisponível, interromper sem iniciar limpeza por esse motivo e avaliar a recuperação. Não há exigência de recuperar `bolaorigazzo2026` ou manter seu acesso.
6. **Concluir o corte de dados e publicar a versão compatível.** Seguir ordem ensaiada para contas, sessões, autorizações, membros, caches e três controles push do inventário. Inicializar somente 2027, Standard, administrador e limite 30. Conferir ausência de resíduos de 2026 e manter regras/estrutura protegidas. Essas operações não são autorizadas apenas pela decisão sobre nomes. Manter serviços suspensos até confirmar código, contexto e configuração coerentes.
7. **Validar e liberar cadastros.** Conferir novo endereço, login Google, cadastro pendente/aprovado, perfil, administração, Standard, limite, calendário vazio/incompleto, classificação e notificações com nova adesão. Reativar produtores somente no projeto principal. Cadastros podem abrir sem calendário completo após homologação; importar somente dados oficiais disponíveis por entrega autorizada. Aprovar liberação e enviar convites exclusivamente com o link novo; envio de mensagens exige autorização explícita.

### Impactos mantidos e limites

A renomeação preserva a identidade do projeto de produção; conferir GitHub, configurações, Functions e publicação após a mudança, sem afirmar que isso dispensa testes. Ela não altera por si só a temporada no banco. Pode ser separada do corte de dados se o roteiro indicar vantagem; a sequência final deve ser ensaiada antes de executar.

Mudar o endereço muda a origem no navegador. Participantes atuais poderão precisar entrar novamente, instalar pelo endereço novo e ativar notificações nele. Não transportar automaticamente tokens, permissões, rascunhos ou inscrições da origem antiga. O responsável informou que nenhum participante acessou a tentativa sem ano; somente os próprios dispositivos usados em testes podem ter estado legado nesse endereço. Não é necessário ensaiar migração de participantes da v6.1.2. Novo cadastro e tratamento de sessões antigas continuam necessários mesmo que a mudança de endereço fosse cancelada.

Não há prazo para manter links com 2026: eles podem deixar de funcionar na renomeação. O novo endereço estará pronto antes dos convites. A comunicação de encerramento de 2026 está concluída segundo o responsável; ainda devem ser combinadas a janela e as instruções de acesso/instalação de 2027, sem exigir anúncio de continuidade dos links antigos.

### Critérios de prontidão atualizados

| Critério | Evidência exigida |
| --- | --- |
| U01 — Identidade e nome | Dois IDs confirmados; projeto atual permanece o principal após renomeação; nome alternativo válido e resultado de cada mudança conferidos. Arquivo da v6.1.2 dispensado. |
| U02 — Controle dos produtores | Escritas da produção suspensas para o corte; rotina antiga neutralizada; nenhum processamento duplicado ou trabalho de 2026 retomado. Somente o projeto principal é reativado. |
| U03 — Login e acesso | Google retorna ao endereço novo; administrador, aprovado, pendente e sem sessão testados, sem ampliar privilégios ou transportar credenciais entre origens. |
| U04 — Links novos | App, Central, convites e destinos de rodada/notificação apontam corretamente para o endereço novo. Links de 2026 e redirecionamento não são critérios de aceite. |
| U05 — Celular e cadastro | Android/iPhone e desktop, instalação pelo novo endereço, cadastro sem jogos, aprovação/Standard, limite 30 e nova adesão push por aparelho. Nenhum convite enviado antes da validação. |
| U06 — Recuperação e dados | Ensaio aprovado, backup final verificado e recuperação compatível. Falha em obter o nome ou em login interrompe a liberação; não presumir que renomear de volta será possível. Dados novos nunca sobrescritos por restauração automática de 2026. |
| U07 — Publicação e liberação | Escopo funcional revisado, check/testes/Netlify Dev e configurações conferidos; autorização específica para a janela, operações remotas, limpeza, publicação e liberação. Sem custo adicional não aprovado. |

### Interrupção e próximos portões — contrato histórico

Falta de controle das escritas, backup final verificável, ensaio, identidade administrativa, nome pretendido, login ou versão compatível impede prosseguir para limpeza/liberação. Encerramento do campeonato remove a necessidade de preservar acesso à campanha antiga; não remove os critérios de integridade e recuperação. Após novos cadastros/palpites, qualquer recuperação deve preservá-los e ter procedimento próprio. Não usar a tentativa antiga como rollback do app atual.

Esta entrega altera somente este plano, `ROADMAP.md` e `docs/ai/DECISION_LOG.md`. Sem mudança de código, versão, banco, Auth, configuração de hospedagem, nome de projeto ou acesso em produção. Anexos pessoais preservados fora da entrega. Validação documental: diff, consistência, links e verificações aplicáveis; sem teste visual por ausência de mudança de interface. A próxima entrega deve preparar o roteiro executável e seus pré-requisitos/ensaios com escopo e branch próprios, reutilizando as rotinas de inicialização já testadas. Commit, push, PR, merge, encerramento e execução operacional não estão incluídos nesta aprovação documental.

## Fase 13 — Preparação independente dos dados oficiais de 2027

Implementação autorizada em 11/12/2026, na branch `feature/preparacao-pre-api-2027`, a partir de `060fe855171001252fa0200cf03fbecac113ac49`. Escopo: backup inicial, Central, revisão de tutoriais, rascunhos de convite e checklist de abertura. Publicação depende de autorização própria. Sem nova versão do app, alteração de regras, estrutura do banco, autenticação ou configuração de hospedagem.

### Backup inicial e política aprovada

Foi exportado o banco canônico por snapshot consistente e somente de leitura, incluindo os schemas `public`, `private`, `auth`, `storage` e `supabase_migrations`. As 71 tabelas foram restauradas em banco novo, num container local exclusivo sem rede e sem portas publicadas. Contagens e resumos de conteúdo das 71 tabelas coincidiram; a comparação de estrutura, funções/privilégios, políticas, gatilhos, restrições e RLS passou. Não houve escrita em produção. O laboratório criado para este teste foi parado após a validação.

O destino único aprovado é a pasta privada `Backup_2027`, no OneDrive do projeto, preservando `Backup_2026`. O pacote inclui dump, catálogo, resultados da restauração, papéis sem senhas, instruções e código rastreado do commit-base da v6.67.2. Alterações ainda não publicadas desta revisão da Central não integram o arquivo do código em produção. Os arquivos privados e dados pessoais permanecem fora do Git.

A política é **somente um backup inicial neste momento** e, posteriormente, cópias pontuais antes de alterações grandes, em tarefas específicas. Não criar agendamento, retenção/exclusão automática ou segundo destino.

Limites: a restauração validou o banco exportado em ambiente isolado; não é recuperação completa e independente da plataforma. Credenciais OAuth, senhas de papéis, variáveis de ambiente, arquivos externos do Storage e configuração integral de Supabase/Netlify não são exportados por esse dump. Conferência de sincronização no Windows não equivale a teste de download do OneDrive nem auditoria de compartilhamento.

### Central e comunicação

- Revisão dos textos e ações da Central para novo cadastro, aprovação manual, Standard inicial, calendário pendente e notificações por aparelho. Lembretes e resumos automáticos continuam condicionados à liberação administrativa.
- Revisão dos tutoriais existentes com sinalização de exemplos de 2026, preservando mídias e Histórico. Ver [inventário e decisões](../product/PLANO_DIVULGACAO_PARTICIPANTES.md#fase-4--revisão-para-a-pré-temporada-de-2027).
- [Convites preparados](../product/CONVITES_2027.md), sem envio nem promessa de calendário já disponível.
- [Checklist de abertura e primeira rodada](ABERTURA_PRIMEIRA_RODADA_2027.md) para uso futuro, sem execução implícita.

Fora deste escopo por decisão do responsável: teste físico em iPhone, teste de instalação antiga, checklist técnico da primeira importação e plano de incidentes/recuperação. A falta de dados oficiais continua impedindo a importação e a homologação esportiva real de 2027; esta entrega não cria dados artificiais no app.

### Evidências de integridade e revisão

Pacote inicial `banco-2027-2026-12-12T00-08-45-386Z` (nome em UTC; execução em 11/12/2026 no horário de Brasília): 14 arquivos, todos com estado `IN_SYNC` observado pela API Cloud Files do Windows após a conclusão. O manifesto SHA-256 foi recalculado sem divergências. A estrutura restaurada conferiu 778 colunas, 89 funções, 216 restrições, 19 políticas e 27 gatilhos. Evidências privadas permanecem junto ao pacote; o manifesto não inclui a si próprio.

Validações da entrega: `npm run check`, sintaxe da Central, contratos documentais, decodificação dos 14 vídeos e revisão de navegação/layout em prévia local. Convites continuam como rascunhos, os itens futuros do checklist permanecem pendentes e nenhuma publicação foi executada nesta fase.

## Fase 14 — Preparação da carga inicial dos jogos

Implementação candidata [v6.67.3](../releases/v6.67.3-carga-inicial-2027.md), branch `feature/carga-inicial-2027`. Gerador offline e ensaio isolado de SQL preparados; catálogo/escudos 2027 separados dos de 2026. Nenhuma carga de produção executada. Resposta completa validada diretamente no painel e simulação/ensaio SQL com os 380 jogos reais aprovados; os horários continuam provisórios. Backup pontual e restauração integral conferidos em 21/12; pacote real ensaiado também na cópia completa do banco. Conferência remota: 2027/Standard ativos, zero jogos e palpites. Restam publicação da candidata com os escudos, reconferência do estado e autorização operacional antes da gravação. O botão de sincronização atual não substitui a primeira carga.
