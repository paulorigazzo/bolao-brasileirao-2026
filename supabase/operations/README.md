# Ensaio da transição de 2026 para 2027

**Estado consolidado em 08/12:** ensaio integrado pelo PR #306 e corte posteriormente executado por autorização própria; detalhes na Fase 8. Estes scripts continuam exclusivos do laboratório e não devem ser usados em produção.

## Fase 1 — Contrato e limites

Escopo aprovado em 04/12/2026, branch `feature/ensaio-transicao-2027`: preparar procedimentos e ensaiar limpeza, contas/sessões, inicialização e recuperação **somente no laboratório**. Risco alto. Não é migração, nova versão do app, autorização de produção, publicação ou liberação de cadastros.

Referências: [roteiro de corte](../../docs/process/ROTEIRO_CORTE_2027.md), [matriz por objeto](../../docs/process/INVENTARIO_PREPARACAO_2027.md#fase-3--catálogo-e-matriz-de-tratamento) e [inicializador já publicado](../migrations/20261204120224_prepare_season_onboarding_2027.sql). O nome permanente já foi configurado; não repetir renomeações.

Preservar produção, ambos os backups e os bancos de referência de 03/12 e 04/12. Não executar estes arquivos no painel SQL remoto. A [limpeza](limpar-2026-ensaio.sql) recusa banco fora de `bolao_cut_rehearsal_<pid>` e papel diferente de `supabase_admin`. Esta trava deve permanecer: eventual executor remoto exige revisão e aprovação próprias.

## Fase 2 — Pré-requisitos e matriz

- Rede Docker `bolao-2027-restore-only` interna, sem gateway, rota externa ou portas ativas. O executor verifica banco e serviços antes de operar; não iniciar o Supabase genérico.
- Banco de referência `bolao_2026_final_restore_20261204`, restaurado do pacote final `banco-2026-12-04T20-06-39-876Z`. As 71 tabelas devem coincidir, por contagem e checksum lógico, com `catalogo-e-contagens.json` do pacote validado.
- Destino de evidências privado, fora do Git e do conteúdo publicado. Usar a pasta `Backup_2026` já autorizada. Não abrir arquivos de credenciais ou imprimir contas, tokens, endpoints push ou respostas Auth.
- Imagens de Auth e PostgREST já disponíveis no laboratório; nenhum download, serviço pago, SMTP, OAuth, API esportiva ou envio push faz parte do ensaio. Credenciais de serviços do ensaio são locais; a senha da conexão local é lida somente em memória e seu destino é conferido.

O executor fornece um manifesto temporário com as **33 tabelas** da matriz, contagens e checksums do backup final. Exige lista exata: tabela adicional, conteúdo alterado ou manifesto duplicado/incompleto interrompem a operação. O único volume alterado desde o inventário inicial é `public.api_sync_log`: **21.008** linhas no pacote final. Não converter essa quantidade em condição permanente para o corte real; reconferir a fotografia aprovada.

| Grupo | Ação do ensaio e pós-condição |
| --- | --- |
| Três tabelas push | Excluir primeiro trabalhos com inscrição dos consolidados, depois eventos/controles, automáticos e inscrições. Sem trabalhos/reservas em andamento; zero registros após limpeza, inclusive baselines sem inscrição. |
| Cinco tabelas de transição | Eventos → lotes → classificações → fotografias de jogos → execuções. Todas vazias, FKs preservadas. |
| Agenda, caches, jogos e palpites | Agenda/caches/palpites antes dos jogos; cache de classificação e logs também vazios. |
| Cinco tabelas de snapshots/histórico/checkpoints | Filhos antes de pais; exceção nominal e transacional de cinco triggers, restaurada antes do commit. Zero linhas. |
| Duas auditorias e designações | Exceção nominal dos dois triggers de auditoria, sem criar contexto de exclusão de liga. Designações e auditorias vazias antes das ligas. |
| Membros, ligas, temporada, perfis e autorizações | Remoção explícita após dependências; Standard não é arquivada nem excluída pela RPC de ligas privadas. Configuração anual vazia antes do inicializador. |
| Conferências de recuperação | Limpeza explícita, mesmo se vazias. |
| `public."Palpites"`, `public.sincronizacoes`, `private.liga_exclusao_contexto` | Devem estar vazias; preservar sem executar DELETE. Não são as tabelas de palpites atuais. |
| Auth/Storage/migrações/views/funções/políticas/grants/sequências | Não limpar por este SQL. Storage deve estar sem objetos. Contas são tratadas separadamente pela API Auth; migrações preservadas. Views não são tabelas; sequências não são reiniciadas. |

## Fase 3 — Limpeza e falhas

O SQL adquire locks sobre as 33 tabelas e leitura compartilhada sobre `auth.users`, confere conteúdo, temporada 2026 encerrada, filas e sete proteções. Todas as exclusões e alterações temporárias dos sete triggers pertencem a **uma transação**. Não há `TRUNCATE`, cascata genérica, `session_replication_role`, alteração de função protetora ou desativação de todos os triggers. FKs e demais triggers permanecem ativos.

O teste injeta exceções após abrir as sete proteções, após tratar filhos e imediatamente antes do commit. Em cada caso, compara as 71 tabelas e as definições do app com o estado inicial. A execução bem-sucedida exige todas as 33 tabelas vazias e proteções reabilitadas; repetição da limpeza com o manifesto antigo é recusada, em vez de apagar uma temporada nova.

## Fase 4 — Contas, sessões e barreira de reabertura

Após os dados do app estarem vazios, o ensaio usa `DELETE /admin/users/{id}` — operação correspondente a [`auth.admin.deleteUser`](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser) — em **23 contas da cópia**, não SQL sobre tabelas internas Auth. Uma falha parcial é injetada após cinco exclusões; a retomada reconfere o inventário e remove somente as contas restantes. Esse grupo não é atômico com a limpeza SQL: manter manutenção e checkpoints é obrigatório.

Auditorias técnicas e metadados geridos pelo provedor não são apagados manualmente. A exclusão suportada das contas não significa esvaziar todas as tabelas internas de Auth.

A nova conta administrativa do teste é **fictícia**, criada pela API administrativa sem enviar e-mail. Não define nem substitui a identidade administrativa de produção. Na operação real, confirmar a identidade do responsável por canal privado e garantir recuperação e novo login antes da abertura; não promover alguém por nome, e-mail editável ou metadados do usuário.

O ensaio faz login e [`logout global`](https://supabase.com/docs/reference/javascript/auth-admin-signout) de uma sessão fictícia e verifica que sua renovação é recusada. Também prova uma limitação: **JWT ainda válido pode ser aceito pelo PostgREST mesmo após logout**. Um JWT expirado deve receber 401. Isso é compatível com a [documentação de sessões](https://supabase.com/docs/guides/auth/sessions) e não autoriza abrir a Data API logo após excluir contas.

Para o corte real, manter Data API, provedores/cadastro e produtores bloqueados até:

1. Todas as contas e suas sessões antigas serem tratadas pela API suportada; comprovar ausência de sessão/renovação antiga sem usar tokens reais em logs.
2. Conferir o **maior TTL efetivo de JWT em produção**, inclusive eventual configuração personalizada. Registrar a hora da última emissão possível, não somente a hora em que os provedores foram desligados: uma sessão antiga ainda pode renovar enquanto existir.
3. Transcorrer esse TTL mais a margem de relógio aceita pelo verificador. Sem comprovação do TTL e da última emissão possível, **não reabrir**.
4. Confirmar que token/aba antiga e chamadas diretas não recuperam autorização após a reabertura. Não reduzir o TTL, rotacionar chaves ou editar `auth.sessions` como atalho desta entrega.

A barreira de prazo do teste é sintética; não mede nem aprova o prazo real. A Data API de produção continua desligada. Esta entrega não implementa um novo mecanismo de manutenção.

## Fase 5 — Inicialização e recuperação

Usar somente o inicializador privado existente: Standard única, administrador fictício confirmado, limite 30 incluindo administrador, calendário vazio, repetição sem duplicação e recuperação da mesma identidade. Cadastro pendente exige aprovação; associação à Standard é conferida. Exercitar o limite, 31º participante e disputa simultânea pela última vaga com fixtures fictícias.

Os dados novos de teste incluem cadastro e palpite de 2027. Antes de simular recuperação, exportar esse estado para o destino privado, com hash; nunca restaurar 2026 por cima dele. Restaurar o arquivo final de 2026 em **outro banco descartável** e comparar as 71 tabelas ao pacote final, mantendo o banco de 2027 e a referência intactos. Restaurar também o pacote dos dados novos em um terceiro banco, conferindo sua recuperabilidade. Reconciliação após abertura real exige decisão própria; o ensaio não declara que duas temporadas foram mescladas automaticamente.

## Fase 6 — Execução e evidências

O executor é [season-cut-rehearsal.mjs](../tests/season-cut-rehearsal.mjs), com fixtures em [season-cut-2027.sql](../tests/season-cut-2027.sql) e [season-cut-capacity.sql](../tests/season-cut-capacity.sql). Exige opt-in e os caminhos privados:

```powershell
$env:BOLAO_CUT_EVIDENCE_DIR = '<pasta privada Backup_2026>'
$env:BOLAO_CUT_BACKUP_DIR = '<pacote final validado dentro de Backup_2026>'
node supabase/tests/season-cut-rehearsal.mjs --execute-isolated-lab
```

O script não aceita URL, projeto ou chave de produção. Seus bancos têm nomes fixos derivados do PID. Serviços temporários são removidos no final; bancos de ensaio e evidências permanecem para revisão. Falhas registram somente etapa e metadados seguros. Não publicar dumps, resultados privados, ambientes temporários ou arquivos do OneDrive.

| Critério desta entrega | Evidência exigida | Resultado em 04/12 |
| --- | --- | --- |
| EC01 | Isolamento e cópia inicial equivalente às 71 tabelas do pacote final. | Validado; contagens/checksums do catálogo e hashes do pacote conferidos. |
| EC02 | 33 tabelas vazias após limpeza, estrutura/proteções preservadas e nenhuma alteração Auth pelo SQL. | Validado; dump de schema público/privado e valores das sequências preservados. |
| EC03 | Recusa de divergências, papel incorreto, repetição e rollback nas três falhas injetadas. | Validado; banco incorreto também recusado. Nas falhas, 71 tabelas e estrutura permaneceram equivalentes. |
| EC04 | API oficial exclui as contas da cópia; falha parcial retomada; logout/refresh, JWT válido/expirado e barreira documentados. TTL remoto permanece condição da operação real. | Validado localmente: 23 exclusões, falha após cinco com 18 restantes, zero sessões/refresh tokens antigos; renovação recusada, JWT expirado 401 e válido pós-logout 200. Prazo de produção não homologado. |
| EC05 | Standard/administrador únicos, limite 30, cadastro/aprovação, recuperação e corrida pela última vaga. | Validado; somente uma das duas aprovações concorrentes obteve a última vaga; 31º e reativação excedente recusados. |
| EC06 | Recuperação separada de 2026 equivalente, dados novos de 2027 preservados/exportados e referências intactas. | Validado; arquivo final 2026 e pacote novo 2027 restaurados, cada um equivalente em 71 tabelas ao respectivo estado. |
| EC07 | `npm run check`, sintaxe, diff, links e ausência de dados pessoais/segredos no Git. Sem interface ou serviço funcional alterado; `netlify dev` não exercita este procedimento administrativo isolado. | Check completo e verificações direcionadas executados. Sem mudança de interface, configuração remota, migração ou dependência. |

Ensaio completo: **04/12/2026, 17h30–17h36 de Brasília**, pacote privado `Backup_2026/ensaio-2026-12-04T20-30-18-460Z`. Evidências em `resultado.json`, dump de preservação 2027 e seu hash. Bancos `bolao_cut_rehearsal_28888`, `_recovery` e `_newdata` preservados para revisão; os dois serviços temporários foram encerrados. A primeira passagem, mais restrita, também foi preservada e não substitui esta execução completa.

Medições do executor, incluindo chamadas Docker e conferências: limpeza + validações **18,5 s**; restauração de 2026 + validações **23,3 s**. Não usar como duração da janela real: excluem tratamento remoto de contas, prazo de expiração, publicação e homologação.

Os critérios **desta entrega** estão validados com os limites acima e aguardam revisão humana. Não equivalem à aprovação integral CA01–CA14: calendário/API, interface anual, aparelhos, instalação, push real, volume de 11.400 palpites e acompanhamento da primeira rodada têm seus próprios testes e portões.

## Fase 7 — Arquivos da entrega e próximo portão

| Arquivo | Alteração |
| --- | --- |
| [limpar-2026-ensaio.sql](limpar-2026-ensaio.sql) | Limpeza administrativa limitada ao laboratório, guardas, ordem explícita e proteções transacionais. |
| [season-cut-rehearsal.mjs](../tests/season-cut-rehearsal.mjs) | Executor isolado, equivalência, Auth/REST, falhas, concorrência e restaurações. |
| [season-cut-2027.sql](../tests/season-cut-2027.sql) | Inicialização/recuperação, cadastro, aprovação, Standard, novo palpite e retorno das proteções. |
| [season-cut-capacity.sql](../tests/season-cut-capacity.sql) | Fixtures da última vaga, complementadas pelo teste de capacidade existente. |
| Este README | Contrato, procedimento, evidências e limitações. |
| [Roteiro de corte](../../docs/process/ROTEIRO_CORTE_2027.md) | Registra suspensão e backup já executados, situação e próximos portões. |
| [Roadmap](../../ROADMAP.md) | Atualiza somente o status da preparação. |

Versão, changelog, releases, app, Central/Histórico, autenticação de produção, Supabase remoto e Netlify permanecem inalterados nesta entrega. Commit/push/PR, merge e encerramento aguardam suas respectivas autorizações. O corte real exigirá revisão do executor remoto e do prazo de tokens, identidade administrativa, versão anual compatível e homologação antes de qualquer reabertura.

## Fase 8 — Operações posteriores e pendências consolidadas

O PR #306 foi integrado e encerrado; o responsável aprovou o ensaio e depois autorizou especificamente o corte real, incluindo remoção dos dados operacionais e contas antigas. O corte de 04/12 foi executado com wrapper privado, alvo canônico/TLS, manifesto conferido e checkpoints. Nenhuma trava destes scripts de laboratório foi removida, e eles continuam recusando produção. A documentação não constitui autorização para repetir a operação.

Resultado agregado: 71 tabelas idênticas ao backup antes da limpeza, 33 tabelas operacionais vazias no checkpoint, sete proteções nominais restabelecidas, estruturas preservadas e 23 contas antigas excluídas pela API oficial. Inicialização de 2027 e repetição conferidas; prazo dos tokens cumprido antes da liberação de acesso. [Consolidação e limites](../../docs/process/ROTEIRO_CORTE_2027.md#consolidação-operacional--08122026).

Login administrativo, cadastro/aprovação/acesso comum e recebimento individual de notificações tiveram confirmação posterior. O recebimento real não substitui os casos de filas automáticas, volume, múltiplos aparelhos ou primeira rodada. P07 permanece parcial; a restauração pelo download da nuvem e a recuperação independente de todos os segredos externos não foram comprovadas. Rotina de backup de 2027 e CA13 integral continuam pendentes.

Esta atualização de 08/12 é exclusivamente documental: sem executar SQL, Docker, limpeza, restauração, envio ou mudança de configuração; sem dados pessoais e sem nova versão do app. As seções anteriores preservam o contrato e as medições do ensaio, incluindo o estado de aprovação anterior às operações.
