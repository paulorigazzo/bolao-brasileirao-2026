# Roadmap — Bolão Brasileirão 2026

Este é o roadmap oficial e a fonte única para status e prioridade do produto. Changelog e notas de release registram entregas históricas; não substituem este documento.

## Referência atual

- Versão funcional: `v6.67.4` — Candidata local: segurança e desempenho do Supabase para 2027; migração aplicada e conciliada em 21/12/2026. App em produção v6.67.3, com 380 jogos preservados; publicação Git da candidata pendente. [Escopo e validação](docs/releases/v6.67.4-seguranca-supabase-2027.md).
- ✅ Endereço permanente concluído: produção em `bolaorigazzo`, mesmo ID e banco; descartável renomeado/desativado. Sem obrigação de manter o endereço de 2026. [Operação](docs/releases/v6.65.1-endereco-permanente.md#fase-5--operações-autorizadas-e-evidências-remotas).
- ✅ Temporada 2027 inicializada com apenas Standard, único administrador e limite 30. Login, solicitação pendente, aprovação e acesso de participante comum conferidos; cadastros abertos por decisão do responsável. [Estado operacional](docs/process/ROTEIRO_CORTE_2027.md#consolidação-operacional--08122026).
- ✅ Integração esportiva anual: isolamento publicado na v6.64.0, PR #300. [Evidências](docs/releases/v6.64.0-isolamento-anual-servidor.md).
- ✅ Abertura sem calendário/classificação completos publicada na v6.65.0, PR #301. Cobertura e carga oficial de 2027 continuam pendentes. [Escopo e evidências](docs/releases/v6.65.0-abertura-sem-calendario.md).
- 🟡 Preparação de 2027: corte e preservação de 2026 concluídos; envio individual de notificações confirmado pelo responsável em aparelho do administrador e de participante comum. Restam CA13 integral, iPhone/instalação antiga, recuperabilidade externa ainda não comprovada, rotina de backup de 2027, dados oficiais/API e primeira rodada. [Pendências e cobertura de volume](docs/process/PREPARACAO_TEMPORADA_2027.md#validação-de-volume--cobertura-e-lacunas).
- ✅ Pontuação por temporada publicada na v6.62.0 (PR #297), preservando 2026 e com migração remota conciliada. [Nota v6.62.0](docs/releases/v6.62.0-pontuacao-por-temporada.md).
- ✅ Entregue na v6.61.6 (PR #295): progresso ADM com leitura paginada e conferência de completude acima de 1.000 registros. [Nota v6.61.6](docs/releases/v6.61.6-progresso-adm-paginado.md).
- Logo permanente RIGAZZO, ícones e abertura atualizados. [Nota v6.61.4](docs/releases/v6.61.4-logo-rigazzo.md).
- Situação da rodada mostra a quantidade por palpitar nos cards de participantes. [Nota v6.61.3](docs/releases/v6.61.3-adm-palpites-por-palpitar.md).
- Terceiro card dos Destaques do Bolão: recorde por rodada quando a liderança ainda não pode ser exibida. [Nota v6.61.2](docs/releases/v6.61.2-terceiro-card-destaques.md).
- Checagem operacional autenticada de 12/11/2026: diagnóstico 100/100, integridade consistente e zero falhas de notificações registradas. [Evidências e limites](docs/process/CHECAGEM_OPERACIONAL_2026-11-12.md).
- Números secundários de Estatísticas em negrito: entregue na v6.61.1 (PR #288). [Nota v6.61.1](docs/releases/v6.61.1-estatisticas-numeros-secundarios.md).
- Cards de Estatísticas: entregues na v6.61.0 (PR #287). [Nota v6.61.0](docs/releases/v6.61.0-estatisticas-cards.md).
- Posse e escanteios sempre visível em Meu Time: entregue na v6.60.1 (PR #286). [Nota v6.60.1](docs/releases/v6.60.1-meu-time-posse-escanteios.md).
- Simplificação de Meu Time: entregue na v6.60.0 (PR #285). [Nota v6.60.0](docs/releases/v6.60.0-meu-time-simplificacao.md).
- Estatísticas do clube em Meu Time: entregues na v6.59.0 (PR #284). [Nota v6.59.0](docs/releases/v6.59.0-meu-time-estatisticas.md).
- Destaque dos números na composição de pontos da Home: entregue na v6.58.1 (PR #283). [Nota v6.58.1](docs/releases/v6.58.1-destaque-numeros-home.md).
- Pontos projetados no card da rodada atual da Home: entregues na v6.58.0 (PR #282). [Nota v6.58.0](docs/releases/v6.58.0-home-pontos-projetados.md).
- ADM por tarefa: entregue na v6.57.0 (PR #281). [Nota v6.57.0](docs/releases/v6.57.0-reorganizacao-adm.md).
- Simplificação visual da ADM: entregue na v6.56.0 (PR #280). [Nota v6.56.0](docs/releases/v6.56.0-simplificacao-interface-adm.md).
- Notificações automáticas: recurso publicado na v6.52.0; push automático desativado na manutenção do corte, sem reativação neste recorte. Data API/Google e cadastros foram liberados; cron continua cadastrado por decisão do responsável. Validar lembretes/consolidados de 2027 em recorte próprio antes de retomar disparos. [Plano](docs/releases/v6.52.0-notificacoes-automaticas.md) e [estado atual](docs/process/ROTEIRO_CORTE_2027.md#consolidação-operacional--08122026).
- Acompanhamento das notificações na ADM: entregue. [Nota v6.53.0](docs/releases/v6.53.0-adm-acompanhamento-notificacoes.md).
- Consolidados de disparos ao ADM: entregues, migração aplicada e conciliada. [Nota v6.54.0](docs/releases/v6.54.0-consolidados-push-adm.md).
- Filtro de destinatário no acompanhamento: entregue na v6.55.0 (PR #277). [Nota v6.55.0](docs/releases/v6.55.0-filtro-destinatario-notificacoes.md).
- Prioridade: **manter o Bolão 2026 estável e evoluí-lo incrementalmente para múltiplas ligas com palpites compartilhados**.
- Próxima etapa coordenada: monitoramento normal da API-Football nas próximas rodadas; o Rigazzo permanece congelado como histórico e possível laboratório.
- Jogos reagendados da Rodada 21: contexto e comunicação entregues na v6.44.2. Em 12/11/2026, a Home autenticada mostrou um jogo com palpites abertos e o diagnóstico indicou uma data de rodada anterior em verificação. Chapecoense × Vasco confirmado pela CBF para 14/11 às 20h30, com a confirmação registrada no banco e fechamento dos palpites às 20h. [Registro da checagem](docs/process/CHECAGEM_OPERACIONAL_2026-11-12.md).
- Tela de Jogos: congelada para evolução ampla, salvo correção crítica ou tarefa explícita.

## Administração de ligas

- 🟡 Exclusão controlada de ligas privadas arquivadas implementada na branch de revisão; migração remota aplicada e conciliada; validação integrada no Deploy Preview pendente. [Nota v6.50.0](docs/releases/v6.50.0-exclusao-controlada-ligas.md).

## Home 2.0

- Badges de Destaques da liga: implementados na v6.51.0 na Home experimental e replicados abaixo de Visão geral na Home atual. [Nota v6.51.0](docs/releases/v6.51.0-home-v2-destaques-disputas.md).

- 🟡 Tela experimental na Área ADM para avaliação pelo administrador como participante da liga ativa.
- Home vigente preservada; substituição condicionada a validação e aprovação futuras.
- Complementos pessoais, Disputas Paralelas e ajuda contextual da Central: implementados na v6.49.0, mantendo o acesso experimental pela ADM. [Nota v6.49.0](docs/releases/v6.49.0-home-v2-contexto-pessoal.md).
- Escopo: [nota v6.46.0](docs/releases/v6.46.0-home-2-0-preview-adm.md).

## Legenda

- ✅ Concluído: disponível no código atual.
- 🟡 Parcial: existe uma base utilizável, mas o item ainda não está completo.
- 🔵 Planejado: aprovado como direção, ainda não implementado.
- 🔮 Longo prazo: visão futura, sem compromisso de versão.

## Priorização por Quick Wins

A classificação considera valor percebido, esforço restante e reaproveitamento do código existente:

- **QW1:** máximo retorno com baixo ou médio esforço;
- **QW2:** retorno muito alto com esforço moderado;
- **QW3:** bom candidato, mas com dependências ou esforço maior;
- **LP:** longo prazo ou mudança estrutural.

Situação das candidatas recentes:

1. **Ligas com palpites compartilhados:** L01 a L10 concluídas, incluindo a validação operacional da jornada unificada de novos participantes;
2. **Reavaliar quando necessário:** testes automatizados por fluxo e narrativa assistida por IA;
3. **Reavaliar quando necessário:** auditoria ampliada de acessibilidade.

Os critérios e motivos do adiamento de testes por fluxo e IA estão registrados na [análise de 3 de agosto de 2026](docs/product/ANALISE_QW2_QW3_2026-08-03.md).

O pipeline inicial de qualidade no GitHub Actions foi concluído como **QW1 técnico**, sem substituir a prioridade funcional. A matriz detalhada está em [`docs/BACKLOG.md`](docs/BACKLOG.md).

## E01 — Base funcional e operação

- ✅ Login Google e autorização de participantes.
- ✅ Palpites por rodada e fechamento 30 minutos antes do horário da partida.
- ✅ Regras oficiais de pontuação, resultados e ranking.
- ✅ Ranking provisório agregado para rodadas em aberto, isolado da classificação oficial.
- ✅ Preview sintético do Ranking provisório restrito a localhost e Deploy Previews.
- ✅ Consulta permanente do Ranking provisório da rodada atual pela Área ADM.
- ✅ Sincronização de jogos, datas, locais, placares e classificação.
- ✅ Sincronização ao vivo por minuto, restrita às partidas próximas e preservando a manutenção completa.
- ✅ API-Football consolidada como fonte oficial: Rodada 26 concluída, dez vínculos da Rodada 27 aplicados e três horários provisórios corrigidos pela sincronização oficial; preflight completo recorrente dispensado em favor do monitoramento normal e da recuperação por cache, snapshots e reversão de deploy.
- ✅ Os 115 vínculos restantes da API-Football foram aplicados em uma única migração protegida; os 380 jogos da temporada estão integralmente vinculados, incluindo as Rodadas 28–38 e as cinco pendências históricas das Rodadas 15 e 21.
- ✅ Limpeza da transição na Área ADM: reconciliação de mapeamentos removida da interface e ferramentas históricas de sombra e ensaio retiradas; a recuperação usa cache, snapshots competitivos e reversão de deploy.
- ✅ Estabilização da API-Football encerrada após auditoria saudável da Rodada 27: dez jogos e placares completos, 1.272 sincronizações bem-sucedidas, nenhum reparo, alerta ou regressão material.
- ✅ Encerramento da transição: API-Football consolidada no código como fonte exclusiva, deploy validado e variáveis antigas removidas da Netlify.
- 🔵 Reavaliar o fechamento dos palpites de 30 para 15 ou 10 minutos em tarefa específica, com decisão explícita, atualização integral da regra e testes próprios.
- ✅ Centro de Controle, diagnóstico, auditoria e acompanhamento da proteção de recuperação.
- ✅ Detalhamento determinístico das ocorrências de recuperação, com classificação informativa, conferência administrativa auditável e verificação de checkpoint.
- ✅ Ritmo visual uniforme entre os cards operacionais da Área ADM.
- ✅ E01.6 — Gestão Inteligente de Jogos Adiados.
- ✅ E01.7 — Consolidação da Integridade da Rodada.
- ✅ E01.8 — Recuperação competitiva com snapshots mínimos de jogos encerrados, palpites e checkpoints de Ranking.
- 🟡 Testes automatizados: motores e sincronização cobertos; expansão por fluxo reavaliada e adiada até existir necessidade concreta.

## E02 — Experiência e personalização

- ✅ Design system, identidade JARVIS e experiência mobile-first.
- ✅ Cards de jogos compactos e expansíveis.
- ✅ Tabela do campeonato responsiva.
- ✅ Meu Time 2.0 e personalização pelo clube favorito.
- ✅ Gestão de perfil e participantes.
- ✅ Visão administrativa geral de comunicação, com contagem de notificações ativas por aparelho e indicação de telefone informado, independente das pendências da rodada.
- ✅ Comunicação individual e manual via WhatsApp na gestão de participantes e ações compactas de WhatsApp, notificação e consulta dos jogos na Situação da Rodada.
- ✅ Lembretes Web Push ativados por aparelho, com convite contextual e não invasivo na Home, seleção dos destinatários, mensagens individuais automáticas e nova conferência das pendências antes do envio manual.
- ✅ Botões de atualização revisados: recarga do Supabase, consulta da classificação, diagnóstico e sincronização externa usam verbos distintos; a ação administrativa redundante do Ranking foi removida.
- ✅ Cards expandidos da Tela de Jogos mostram autores e minutos dos gols a partir dos eventos coerentes da API-Football; a cobertura histórica começa na Rodada 26, sem obrigação de carregar as Rodadas 1–25.
- ✅ Eventos ao vivo usam a resposta detalhada já consultada para atualizar autores e minutos dos gols, sem chamada adicional e sem aceitar eventos incompatíveis com o placar.
- ✅ Cards expandidos oferecem Estatísticas e Escalações em seções recolhíveis, com titulares estáticos em Lista e Campo, banco organizado bilateralmente, gols, cartões e substituições agrupados junto ao jogador e correção defensiva de nomes externos com codificação corrompida; a cobertura histórica piloto parte da Rodada 26.
- ✅ Atualizações automáticas preservam o estado aberto dos detalhes dos jogos, e escalações já publicadas continuam elegíveis para coleta quando a API mantém temporariamente a partida próxima como não iniciada.
- ✅ Transparência individual dos palpites após o encerramento oficial das partidas.
- ✅ Limite configurável de participantes ativos.
- ✅ Cadastro consolidado com nome, telefone opcional e time favorito opcional.
- 🟡 PWA: manifesto, ícones e service worker mínimo para notificações disponíveis; cache offline ausente.
- 🟡 Acessibilidade: base de navegação, estados e rótulos presente; a [auditoria preliminar de 3 de agosto de 2026](docs/accessibility/AUDIT_2026-08-03.md) não demonstrou falha crítica e adiou uma intervenção ampla até existir necessidade concreta.
- 🔵 Dark mode.
- ✅ **E02.1 — Calendário Interativo de Partidas:** visão mensal pela Home, com quantidade de jogos, destaque do time favorito e acesso direto à partida na rodada original.
- 🔵 Central de notícias contextual.

## E03 — Inteligência estatística determinística

- ✅ Sprint A — base estatística e integridade dos indicadores.
- ✅ Sprint B — clareza, eficiência e confiabilidade.
- ✅ Sprint C — evolução por rodada e insights automáticos.
- ✅ Sprint D — perfil inteligente de palpites.
- ✅ Sprint E — histórico do ranking e trajetória do participante.
- ✅ Sprint F — dashboard, recordes, regularidade, comparações e medalhas.
- ✅ **Sprint G — Duelo entre participantes:** comparação direta acessada pelo Ranking, com métricas contextuais, placar recreativo por rodadas, títulos temporários, frase divertida e momento recente determinísticos.
- ✅ **Disputas paralelas:** rankings recreativos de eficiência e momento recente em modal próprio, com frases individuais determinísticas e preservação da soberania do Ranking principal.
- ✅ Indicadores pessoais relacionados ao time favorito.
- ✅ Textos de momento e recomendações produzidos por regras locais.

Esses recursos não utilizam IA generativa. Métricas e conclusões são calculadas por `js/statistics-engine.js` e `js/participant-duel-engine.js`, e apresentadas por `js/app.js`.

## E04 — Inteligência narrativa

- 🟡 Destaques ao vivo e Ranking da rodada: entregue pelo PR #232, com migração e Data API validadas. Ajuste visual de avatar e cabeçalho em revisão local.

- ✅ **E04.1:** motor rastreável concluído na E04.1A, experiência controlada na Home entregue na E04.1B e resumo coletivo administrativo entregue na E04.1C.
- ✅ **E04.1D:** acesso histórico aos Destaques da Rodada pelas Estatísticas, reutilizando o modal e o motor existentes sem criar uma visão redundante.
- ✅ **E04.1E:** explicação determinística das mudanças de posição, identificando participantes ultrapassados, desempenho na rodada e critérios de desempate no modal existente.
- 🟡 E04.2 — Narrativa assistida por IA reavaliada e adiada até existir um caso de uso sem redundância e com valor demonstrado.
- 🔵 Destaques e curiosidades da rodada.
- ✅ **E04.1C:** resumo coletivo determinístico e revisável, restrito à Área ADM e sem compartilhamento pelos participantes.

Princípio: o sistema calcula os fatos; a IA apenas explica dados autorizados e deve indicar origem e limitações.

## E05 — Copiloto do Bolão

- 🔵 Perguntas predefinidas sobre ranking, rodada e desempenho.
- 🔵 Interface contextual do Copiloto.
- 🔵 Perguntas em linguagem natural.
- 🔵 Contexto específico por tela.
- 🔵 Apoio administrativo baseado em diagnósticos existentes.
- 🔮 Memória de preferências.

## E06 — Expansão do produto

- ✅ **R00 e R00.1 — Estratégia e handoff:** novo produto formalizado, responsabilidades separadas e sequência corrigida, sem código ou serviço externo.
- ✅ **R01A — Bootstrap do Rigazzo:** repositório privado e documentação inicial criados; fonte oficial transferida para o [novo projeto](https://github.com/paulorigazzo/bolao-brasileirao-rigazzo), sem alteração funcional do Bolão 2026.
- ✅ **R03 — Inventário somente leitura de 2026:** fontes, esquema, relações, funções, políticas, volumes agregados, dados pessoais e limitações documentados sem copiar dados nem modificar produção.
- ✅ **Simplificação estratégica:** Rigazzo redefinido como evolução caseira e incremental, com reaproveitamento seletivo da identidade visual e das regras comprovadas do Bolão 2026.
- 🟡 **R06A — Exportador sintético:** permanece integrado como entrega histórica, sem conexão real e sem constituir dependência do novo MVP.
- ⏸️ **R06B.1 — Adaptador pseudonimizado preparado:** preservado somente na branch histórica `feature/r06b-read-only-pseudonymous-exporter`, sem merge na `main`, sem manutenção ativa e disponível apenas para reaproveitamento seletivo futuro.
- ⏸️ **R04.1, R05.1 e R06B.2–R11:** programa de transferência, equivalência, identidades e importação de 2026 congelado por tempo indeterminado.
- ✅ **R07B.0 — Diretriz de transferência pseudonimizada:** os testes iniciais usarão somente dados competitivos necessários, sem nome, e-mail, telefone, `user_id` ou identificadores Auth; não há alteração funcional no Bolão 2026.
- 🔵 **MVP local do Rigazzo:** reutilizar seletivamente design system, ativos e padrões visuais; implementar Temporadas, Ligas, participantes, partidas, palpites e ranking com dados sintéticos.
- 🔵 **Piloto familiar:** criar Supabase e Netlify próprios somente depois da validação local, com autenticação, RLS e custos previamente aprovados.
- 🔮 **Histórico de 2026:** manter no aplicativo original; qualquer resumo ou importação futura será opcional e dependerá de necessidade demonstrada.
- ✅ **QW1 técnico:** Pipeline inicial de qualidade no GitHub Actions.

## Preparação da temporada 2027

- 🟡 Preparação iniciada em 03/12/2026: [especificação, inventário e acompanhamento](docs/process/INVENTARIO_PREPARACAO_2027.md). Backup inicial autorizado, exportado e restaurado em laboratório isolado: 71 tabelas equivalentes e relatórios das cinco ligas gerados; Standard reconciliada com checkpoint 38. Resultados e rankings finais confirmados pelo responsável. Deploy ativo e metadados Netlify/Auth conferidos. Recuperação independente dos segredos externos e backup final do corte pendentes. Responsável confirmou manter 5 pontos para empates corretos com placar diferente. Progresso ADM corrigido e publicado na v6.61.6 (PR #295). Nenhuma limpeza executada. Pontuação por temporada publicada e validada na v6.62.0. Temporada, Standard e cadastro de 2027 em revisão local, sem executar o corte.
- 🔵 Direção aprovada: reutilizar este aplicativo, o Supabase atual e suas tabelas; começar a competição de 2027 com dados zerados e novo cadastro dos participantes.
- 🔵 Encerrar 2026, fazer backup completo e testar restauração antes da limpeza; histórico preservado fora do app de 2027.
- 🔵 Preparar inventário e procedimento de limpeza, incluindo vínculos, caches, logs, snapshots e checkpoints protegidos; atualizar calendário, clubes, integração e configuração anual.
- 🔵 Plano final aprovado: nova regra de 1 ponto total por placar exato invertido desde a rodada 1 de 2027, apenas Standard na abertura, único administrador, limite de 30 participantes e endereço sem ano sujeito à disponibilidade. Decisões, fases, portões e critérios no [plano de preparação de 2027](docs/process/PREPARACAO_TEMPORADA_2027.md). Implementação e corte pendentes de autorização específica; nenhuma mudança de pontuação em 2026 autorizada.
- Nenhuma limpeza ou mudança funcional autorizada por este planejamento. O Rigazzo continua congelado e não é pré-requisito para 2027. Ver [DEC-2026-066](docs/ai/DECISION_LOG.md#dec-2026-066--preparação-de-2027-no-supabase-atual).

## Fora do escopo imediato

- geração automática de palpites;
- disparos automáticos ou em massa por WhatsApp;
- previsões apresentadas como fatos;
- mudanças nas regras de pontuação;
- transferência ou importação inicial do histórico de 2026 no Rigazzo;
- snapshots incrementais de transferência para o Rigazzo, cofre de identidades, equivalência automatizada e botões de exportação ou importação;
- Copiloto, IA generativa, pipeline automatizado de releases e aplicativo nativo no Rigazzo;
- evolução ampla da Tela de Jogos enquanto estiver congelada.

A implementação do MVP será detalhada no [repositório oficial do Rigazzo](https://github.com/paulorigazzo/bolao-brasileirao-rigazzo) quando o GitHub estiver disponível. Este projeto preserva a [`direção vigente e o histórico das decisões`](docs/architecture/BOLAO_BRASILEIRAO_RIGAZZO.md). A simplificação não autoriza migrações, serviços pagos, alterações de banco, exportações, importações, botões ou exposição aos participantes.
