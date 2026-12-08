# Validação integrada de volume — preparação de 2027

**Atualização de 08/12, posterior ao PR #311:** A01 foi corrigida e validada localmente na [candidata v6.67.2](../releases/v6.67.2-listagens-administrativas-paginadas.md). O teste completo JavaScript foi repetido e os nove critérios passaram; V06 lê 1.001/1.140 integralmente nas duas fontes. Publicação ainda pendente. As fases abaixo preservam a reprodução, tempos e limites da execução original, cuja saída era 1; na candidata corrigida a suíte retorna 0. O teste direcionado das listagens agora integra `npm run check`, enquanto o teste completo de volume e os scripts SQL continuam opt-in.

## Fase 1 — Contrato e isolamento

Execução autorizada em 08/12/2026, branch `feature/validacao-volume-2027`, base `e98b5c15af834f6c4fd8426724c4572472b2eb44`. Escopo: validar o teste completo proposto, com dados fictícios, e registrar falhas sem corrigir comportamentos do app. Risco alto pelo alcance de pontuação, dados e processadores verificados; execução exclusivamente local. Sem autorização de publicação nesta etapa.

Fonte: [CA13 e matriz de cobertura](PREPARACAO_TEMPORADA_2027.md#validação-de-volume--cobertura-e-lacunas). Reutiliza a cobertura da [v6.61.6](../releases/v6.61.6-progresso-adm-paginado.md) e [v6.62.0](../releases/v6.62.0-pontuacao-por-temporada.md); não substitui a homologação da API, primeira rodada real ou aparelhos.

Nenhuma conexão com Supabase remoto, API esportiva ou serviço push. O transporte dos testes novos é injetado e fictício; `fetch` global rejeita chamadas. PostgreSQL embarcado PGlite em memória, runtime local já existente, sem instalação ou dependência nova do app. Nenhum dump real, conta, inscrição push ou credencial de participante foi usado. Os contextos chamados `production` na simulação exercitam a condição interna do processador; não apontam para produção.

## Fase 2 — Conjunto e critérios verificáveis

- 30 identidades fictícias, incluindo o administrador no limite; 380 partidas, 38 rodadas e 11.400 palpites.
- Resultados e placares sintéticos de vitória em casa, fora e empate. Oráculo fixo separado do código do app, com pontuações 0, 1, 3, 5 e 10. Inversões valem zero em 2026 e um em 2027; empate correto diferente permanece cinco.
- 999/1.000/1.001 e 1.140 linhas administrativas para reproduzir histórico acima do limite, independentemente dos 30 participantes ativos.
- Dois aparelhos por participante: 6.840 trabalhos de participantes, 3.420 grupos de destinatário/rodada/tipo; 228 trabalhos administrativos, simulando dois aparelhos do único ADM.

V07 reutiliza o histórico volumoso de 6.840 linhas também na fonte administrativa para estressar o leitor compartilhado acima de 1.000. Essa sobrecarga sintética não representa 30 administradores em 2027. V08 usa os 228 consolidados correspondentes ao único administrador com dois aparelhos.

| Critério | Evidência e resultado |
| --- | --- |
| V01 — Palpites completos | 23 páginas de 500, 11.400 registros idênticos ao conjunto, pontuação de cada palpite comparada ao oráculo. Inclui SDK real com resposta HTTP simulada e contagem exata. Aprovado. |
| V02 — Histórico e estatísticas | Ranking e desempates nas 38 rodadas, estatísticas dos 30 participantes, totais, exatos e acertos conferidos contra agregados independentes. Controle com amostra truncada diverge, comprovando que o teste detecta o problema. Aprovado. |
| V03 — Disputas paralelas e duelos | Eficiência, últimas três rodadas e recorde pessoal por rodada dos 30 participantes; 29 duelos cobrindo todos os participantes, com totais/exatos nas 38 rodadas. Aprovado. Não são todas as 435 combinações possíveis. |
| V04 — Paginação e negativas | Fronteiras 0/1/499/500/501/999/1.000/1.001/11.400; falha, página vazia/curta, duplicidade e alteração de contagem na página 12; troca de geração da liga. Rejeição/cancelamento sem devolver amostra como sucesso. Aprovado. |
| V05 — Progresso ADM | Conjunto completo e pendência acumulada de 34 jogos: 11.400 e 1.020 registros, respectivamente; todos os 30 participantes completos. Aprovado. |
| V06 — Listagens administrativas | Executa `loadData` real com respostas limitadas a 1.000. Designações e cadastro administrativo completos em 999/1.000; incompletos sem aviso em 1.001/1.140. **Reprovado; ver A01.** |
| V07 — Históricos de notificações | Ambas as fontes, 6.840 linhas em 14 páginas, totais e agrupamentos completos, todos os filtros selecionados e todas as páginas da apresentação. Servidor real de acompanhamento com consultas simuladas e erro na página intermediária. Aprovado. |
| V08 — Processamento em lotes | Processadores reais com fila e transporte simulados: 69 lotes para 6.840 tarefas e três lotes para 228 consolidados; nenhuma repetição de destinatário/tarefa e nenhuma tarefa restante. Aprovado. Não mede capacidade do provedor nem prova reserva SQL concorrente em 2027. |
| V09 — Consumidores do app | Entrada real na liga e atualização automática carregam 11.400 palpites. Falha preserva o estado anterior; troca de liga descarta a resposta antiga. Aprovado. |
| S01 — SQL misto | Funções de pontuação, checkpoint e ranking oficial extraídas das migrações reais, executadas no PostgreSQL em memória. Cada um dos 11.400 palpites, ranking dos 30 e contagens do checkpoint conferidos em 2026 e 2027. Aprovado. |
| S02 — SQL de designações | Função real devolve 1.140 linhas; negativa da função de autorização simulada é rejeitada. Ranking também rejeita associação negativa. Aprovado com limites: não é teste de RLS/Auth remoto; os predicados de autorização são substitutos locais. |

As séries herdadas de SQL de notificações também foram executadas: automação com mais de 1.000 palpites, múltiplos aparelhos, reservas, reexecução, expiração e negativas; consolidados ADM com 1.207 aparelhos sintéticos, lotes, exclusividade, opt-in e retentativas. Esses cenários legados usam 2026 e não comprovam uma rodada real de 2027.

## Fase 3 — Falha encontrada e impacto

**A01 — Truncamento silencioso de designações e cadastro administrativo.** Em [loadData](../../js/app.js), a RPC `listar_designacoes_participantes` e a consulta de `participantes_autorizados` são feitas uma única vez, sem paginação nem contagem para conferir completude. A resposta simulada com limite de 1.000 é aceita como se representasse toda a listagem.

| Linhas disponíveis | Designações carregadas | Cadastros carregados | Aviso de truncamento |
| --- | --- | --- | --- |
| 999 | 999 | 999 | Não necessário |
| 1.000 | 1.000 | 1.000 | Não necessário |
| 1.001 | 1.000 | 1.000 | Ausente |
| 1.140 | 1.000 | 1.000 | Ausente |

O SQL isolado devolve as 1.140 designações, situando a falha na completude da consulta do cliente sob o limite de resposta. Não houve verificação nem alteração do limite efetivo em produção. Referências do contrato do fornecedor: [select](https://supabase.com/docs/reference/javascript/select) e [range](https://supabase.com/docs/reference/javascript/range), consultadas em 08/12; changelog consultado sem mudança aplicável a esses contratos neste recorte.

Impacto condicional: solicitações/cadastros acumulados e designações podem ficar ausentes na administração quando ultrapassarem o limite. Isso não significa que 1.001 pessoas estejam autorizadas ou ativas, nem que os 11.400 palpites sofram o mesmo problema. Não foi demonstrado esse volume administrativo no ambiente atual. O limite de 30 ativos não equivale a limite de histórico; somente a Standard foi criada para operação real, sem criar ligas adicionais por causa do teste.

Correção pendente em tarefa própria: leitura paginada, ordem estável, total conferido, falha explícita e teste de integração das duas fontes. Não modificar políticas, elevar o limite da API ou alterar regras de acesso como atalho. Outras fontes administrativas não incluídas no cenário não são declaradas livres do mesmo risco.

**CA13 permanece parcial/reprovado no critério de listagens**, apesar dos demais resultados positivos. A conclusão do teste completo é a execução e o registro das evidências; não equivale à homologação integral do sistema.

## Fase 4 — Reprodução, validações e limites

Arquivos novos:

- [Conjunto fictício e oráculo](../../scripts/fixtures/season-volume-2027.mjs).
- [Validação integrada JavaScript](../../scripts/test-season-volume-2027.mjs).
- [Validação SQL em memória](../../scripts/test-season-volume-2027-sql.mjs).

Comandos da execução:

```powershell
node scripts/test-season-volume-2027.mjs
node scripts/test-season-volume-2027-sql.mjs
node scripts/test-automatic-round-push-sql.mjs
node scripts/test-admin-push-consolidation-sql.mjs
npm run check
node scripts/check-documentation-contracts.mjs
git diff --check
```

Os comandos SQL usam `PUSH_SQL_TEST_MODULE` apontando para o runtime PGlite já disponível localmente; o padrão dos scripts procura `.artifacts/push-sql-runtime/node_modules/@electric-sql/pglite/dist/index.js`. Não usar URL de banco ou segredos. A ausência desse runtime exige disponibilização própria aprovada, sem instalação automática.

O teste integrado retorna código **1** enquanto V06 reproduzir A01; esse resultado deve ser mantido visível. Os scripts são opt-in e não foram acrescentados ao `npm run check`; não se mascara a regressão para fazer a suíte passar. O check existente passou separadamente. Não houve alteração funcional/visual, portanto Netlify Dev e navegador não foram repetidos nesta entrega.

Tempos locais da execução consolidada (08/12), incluindo instrumentação e consultas simuladas:

| Critério | Tempo |
| --- | --- |
| V01 — carga e pontuação | 251 ms |
| V02 — históricos e estatísticas | 730 ms |
| V03 — disputas e duelos | 3.624 ms |
| V04 — fronteiras e falhas | 86 ms |
| V05 — progresso ADM | 76 ms |
| V06 — reprodução da falha | 15 ms |
| V07 — dois históricos e todas as páginas | 82.908 ms |
| V08 — todos os lotes simulados | 4.383 ms |
| V09 — entrada e atualização automática | 438 ms |
| SQL completo de 2026 | 12.217 ms |
| SQL completo de 2027 | 7.692 ms |

Esses tempos não estimam latência do Supabase, Netlify, rede móvel ou serviço push. Percorrer todas as páginas de apresentação reconstrói o histórico repetidas vezes, portanto seu tempo total não corresponde à abertura de uma única página. Sem compromisso de desempenho em produção ou teste de carga concorrente.

Sem mudança de versão, dependências, migrações, Functions, app, layout, dados de 2026/2027, backup, configuração remota ou envio real. Mitigação da entrega: remover os testes e documentos novos; não há dado remoto para restaurar. Commit, push, PR, merge e encerramento dependem de autorização específica desta entrega.
