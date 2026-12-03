# Inventário e especificação inicial — preparação de 2027

## Estado, escopo e fontes

Entrega documental de 03/12/2026, branch `docs/preparacao-2027-inventario`, baseada no código v6.61.5, commit `92975b609e879368599ddc497fdba078ad3c367e`. Complementa o [plano aprovado](PREPARACAO_TEMPORADA_2027.md); não o substitui. O [inventário R03](../architecture/R03_INVENTARIO_ORIGEM_2026.md) é histórico, anterior à fonte esportiva e às ligas atuais.

O responsável autorizou especificação, inventário e consultas remotas somente de leitura a metadados e agregados. A pasta não rastreada `.codex-attachments/` permanece preservada por autorização explícita, fora dos arquivos desta entrega e de qualquer commit.

Projeto canônico consultado: `hfrygykchiqhxcgabedm`, o mesmo configurado no app e no registro de migrações. Outros projetos, incluindo Rigazzo, apareceram na listagem de projetos, mas não foram alvo de consultas de banco para este inventário. O catálogo informa projeto saudável e PostgreSQL 17.6. Consultas de fechamento iniciadas às 14h48 de Brasília; são uma fotografia observacional, sem congelar as escritas do sistema e sem consistência transacional entre todas as chamadas.

Na fotografia inicial não houve exportação, backup, restauração, alteração de dados, Auth, políticas, Functions, configuração, agendamentos ou pontuação. Nenhum usuário, sessão, token, endpoint push, chave, palpite individual, nome de liga privada ou conteúdo de log foi retornado. Contas Auth foram apenas contadas; comparações internas usaram chaves sem expor seus valores. As únicas avaliações funcionais foram leituras da função imutável de pontuação com valores sintéticos e recálculo agregado do checkpoint, sem executar RPCs de mutação.

Risco desta entrega: **baixo**, exclusivamente documental e observacional. Operações de backup com dados pessoais, restauração, Auth, banco, regras e corte são de **alto risco**; backup e restauração tiveram aprovação posterior e evidências próprias registradas na Fase 5. Base normativa: [AGENTS.md](../../AGENTS.md), [workflow](../ai/CODEX_WORKFLOW.md), [DEC-2026-066](../ai/DECISION_LOG.md#dec-2026-066--preparação-de-2027-no-supabase-atual) e [recuperação competitiva](../architecture/RECUPERACAO_COMPETITIVA.md).

### Estado consolidado — 03/12/2026

Os registros abaixo seguem a sequência das verificações: as expressões de pendência nas fotografias iniciais não representam o estado atual quando há complemento posterior. Backup inicial exportado e restaurado, 71 tabelas equivalentes e resultados e rankings finais das cinco ligas confirmados pelo responsável. O arquivo de código do backup corresponde à v6.61.5; os metadados externos foram conferidos no momento dessa captura.

A produção avançou posteriormente à **v6.61.6**, com o [PR #295](https://github.com/paulorigazzo/bolao-brasileirao-2026/pull/295), merge `1f147407343a9584bde1054d6fd571234c89518d`. A [correção do progresso ADM](../releases/v6.61.6-progresso-adm-paginado.md) foi publicada e conferida em produção. Testes cobriram paginação, 11.400 palpites, fronteiras do limite, falha e recuperação. A homologação integral de CA13, incluindo designações e notificações, permanece pendente.

Esta consolidação é exclusivamente documental e preserva a versão vigente 6.61.6. Próxima entrega funcional: pontuação por temporada, preservando integralmente os cálculos de 2026. Permanecem pendentes adaptações anuais, recuperação independente dos segredos externos, compartilhamento na nuvem, ensaio integral e backup final com escritas suspensas. Nenhuma limpeza executada. Os critérios I01–I05 referem-se ao inventário inicial; backup e restauração receberam autorizações posteriores, registradas na Fase 5.

## Fase 1 — Requisitos verificáveis e divergências

As decisões do plano continuam vigentes. A tabela transforma-as em contratos para as entregas futuras, sem autorizar sua implementação.

| ID | Requisito | Evidência futura e estado atual |
| --- | --- | --- |
| R01 | Reutilizar o app, o projeto Supabase e suas estruturas, preservando 2026 fora do app de 2027. | Backup inicial restaurado, 71 tabelas equivalentes e relatórios finais confirmados. Backup final do corte pendente. |
| R02 | Novo cadastro, aprovação manual e associação à Standard; somente o responsável como administrador; limite 30. | Jornadas de entrada, recuperação do administrador, isolamento e rejeição do 31º ativo. Hoje: 23 contas/perfis/autorizados, um administrador global e limite 25. Não alterado. |
| R03 | Iniciar apenas com a Standard de 2027; não transportar quatro ligas privadas, membros ou designações existentes. | Conferência da temporada, Standard e membros criados no novo fluxo. Hoje: uma temporada ativa de 2026 e cinco ligas ativas. |
| R04 | Implementar 1 ponto total por placar exato invertido desde a rodada 1, sem acumulação, preservando 2026; manter 5 para empates corretos diferentes. | Testes equivalentes no banco, cliente, ranking, estatísticas e resumos push. Invertido rende 0 hoje; divergência documental dos empates resolvida pela decisão D01 abaixo. |
| R05 | Manter fechamento 30 minutos antes e regras de desempate e partidas especiais aprovadas. | Testes de fronteira no servidor/cliente, adiamento, cancelamento e correção; reconciliação por pontos, exatos e nome. Antecedência de 30 minutos confirmada no código e função do banco. |
| R06 | Jogos, palpites e estados operacionais próprios de 2027, sem reaproveitar IDs/vínculos por rodada ou confronto de 2026. | Dados oficiais conferidos, consultas anuais e rejeição de mistura de temporadas. Integração e funções ainda contêm restrições a 2026. |
| R07 | Nome Bolão Brasileirão 2027 e endereço sem ano; preservar identidade visual e Home vigente. | Links, OAuth, PWA, mensagens e caches verificados. Logo permanente RIGAZZO já entregue; endereço preferido ainda não confirmado. |
| R08 | Nova adesão push por aparelho, sem retomada de fila antiga, duplicidade ou resumos retroativos. | Ensaio das três tabelas de notificações, reservas, controles anuais e falhas. Hoje não há filas pendentes nem reservas residuais. |
| R09 | Leituras completas para 30 participantes, 380 jogos e 11.400 palpites. | CA13 do plano, fronteiras e contagens independentes; homologação completa ainda pendente. |
| R10 | Restaurar 2026 antes de limpar; efetuar backup final e bloquear todos os produtores na virada. | Backup inicial e restauração isolada concluídos no destino único aprovado do OneDrive. Ensaio integral de corte/retorno e backup final pendentes; segundo local dispensado pelo responsável em 03/12. |
| R11 | Abrir cadastros homologados mesmo com calendário incompleto; qualquer custo adicional exige aprovação. | Fluxos sem jogos e cobertura insuficiente; verificação de custos e aprovação antes de contratar. |
| R12 | Preservar mobile-first, acessibilidade e carregamento sob demanda da v6.61.5. | Cenários visuais e desempenho proporcionais à adaptação, sem refatoração ampla nem dependência da Home 2.0. |

### D01 — Empates com placar diferente: decisão confirmada em 03/12/2026

O plano descrevia 1 ponto por empate correto com placar diferente, mas também determinava preservar o comportamento atual dos empates. O cliente em `calculatePredictionPoints`, em [js/app.js](../../js/app.js), e `public.calcular_pontos` verificam o saldo de gols antes da condição específica de empate. Por isso, **0 × 0 previsto para resultado 1 × 1 rende 5 pontos**, não 1. A condição de 1 ponto para empate fica inacessível nesse fluxo. Cliente e banco concordam; o conflito era com a descrição do regulamento.

| Palpite | Resultado | Pontos atuais confirmados no banco, com dados sintéticos |
| --- | --- | ---: |
| 2 × 1 | 2 × 1 | 10 |
| 3 × 2 | 2 × 1 | 5 |
| 3 × 0 | 2 × 1 | 3 |
| 0 × 0 | 1 × 1 | 5 |
| 1 × 2 | 2 × 1 | 0 |

O responsável decidiu explicitamente **manter 5 pontos, preservando o cálculo atual**, para empates corretos com placar diferente em 2027. A descrição no plano foi alinhada a essa decisão. Empate exato continua valendo 10; o 1 ponto total, sem acumulação, será aplicado ao placar exato invertido entre resultados não empatados. **Nenhum resultado de 2026 foi recalculado com regra nova.** A homologação futura deve alinhar SQL, cliente, mensagens, testes e referências documentais remanescentes (inclusive a descrição de 1 ponto em `AGENTS.md`), sem reescrever registros históricos. Esta decisão resolve a divergência funcional para 2027, sem implementar a regra de invertido nem autorizar refatorar cálculos.

## Fase 2 — Conferência técnica do encerramento de 2026

| Conferência | Evidência observada |
| --- | --- |
| Jogos | 380 de 2026, todos com status `encerrado`, 38 rodadas com exatamente dez jogos e nenhum placar incompleto. |
| Vínculos esportivos | 380 IDs API-Football distintos, nenhum jogo sem vínculo. Não confirma por si só a correção oficial de cada resultado. |
| Palpites | 3.374, de 23 autores; zero sem jogo, zero sem conta Auth e zero com placar nulo. |
| Snapshots de jogos | 380, nenhum jogo sem snapshot; uma diferença de placar em relação ao primeiro resultado preservado, com histórico correspondente ao estado atual; zero diferenças de status. |
| Snapshots de palpites | 3.374; nenhum palpite atual ausente, nenhuma diferença de placar previsto e nenhum snapshot sem palpite original. |
| Checkpoints | 20: um baseline e 19 por rodada, nas rodadas 4 e 21 a 38. Não se deve exigir 38 checkpoints retroativos onde a captura não existia; preservar o conjunto real. |
| Checkpoint da rodada 38 | 380 jogos, 3.374 palpites e 23 participantes. Pontos, exatos e posições dos 23 coincidem com recálculo atual por pontos, exatos e nome; nenhum participante calculado sem checkpoint. |
| Auditoria de resultados | Um registro em `private.historico_resultados`; a diferença do snapshot é rastreada. Não sobrescrever o primeiro snapshot para forçar igualdade. |
| Temporada e administração | Temporada 2026 ainda `ativa`; 23 perfis ativos e 23 cadastros aprovados/ativos, sendo um administrador global. Nas ligas há 51 associações ativas: cinco papéis de administrador local e 46 de membro; isso não significa cinco administradores globais. |
| Integridade de ligas | Nenhuma liga sem temporada e nenhum membro sem perfil; quatro designações, todas aplicadas; nenhum contexto residual de exclusão. |
| Processamento push | 247 registros de automáticos e 66 de consolidados; nenhuma linha `pending`, `processing` ou `failed`, e nenhuma reserva/worker residual em ambos os controles. |
| Automáticos detalhados | 1 ativação + 31 baselines; 56 lembretes 12h aceitos e 1 descartado; 38 lembretes 2h aceitos; 118 resumos aceitos e 2 descartados. Aceite não comprova entrega/leitura no aparelho. |
| Consolidados ADM | 1 ativação, 19 eventos de controle (6 de 12h, 6 de 2h, 7 de resumo) e 46 trabalhos aceitos por aparelho (14, 15 e 17, respectivamente). |
| Inscrições push | 23 no total, 18 ativas, associadas a 19 usuários distintos. Não foram lidos endpoints/chaves. |
| Sincronização | 21.003 logs; 220 sucessos e zero falhas nas últimas 24h da consulta; última execução registrada em 03/12 às 11h38 de Brasília. Logs recentes não comprovam suspensão das escritas. |

Resultado: encerramento técnico consistente com os agregados consultados. Na fotografia inicial, relatórios e conferência humana ainda estavam pendentes; foram posteriormente concluídos para as cinco ligas, conforme Fase 5. Este inventário não leu nomes nem publicou rankings individuais e não substitui homologação do fechamento ou backup.

## Fase 3 — Catálogo e matriz de tratamento

O catálogo identificou **33 tabelas: 23 em `public` e dez em `private`**, todas com RLS habilitada. As contagens abaixo são `count(*)` exatas da consulta; estimativas de catálogo podem divergir (o resumo inicial indicava 3.375 palpites, contra 3.374 na contagem exata). Nenhuma exclusão foi executada por esta entrega.

Legenda de tratamento: **A/L** = arquivar no backup e propor limpeza dos registros após aprovação; **A/R** = arquivar e recriar configuração/contexto de 2027; **P** = preservar estrutura, revisar necessidade e não remover objeto. Todos os dados de 2026 entram no backup, inclusive caches/logs; reconstruibilidade não autoriza exclusão antecipada. Limpeza significa tratamento futuro dos dados, nunca descarte automático da estrutura.

| Objeto | Linhas | Tratamento proposto e dependências principais |
| --- | ---: | --- |
| `public.jogos` | 380 | A/R; pai de palpites, caches e referências de transição/agenda. Novos jogos com identidade oficial de 2027. |
| `public.palpites` | 3.374 | A/L; unicidade jogo/usuário; FKs em cascata para jogos e Auth. Preservar antes de remover pais. |
| `public.participantes` | 23 | A/R; FK em cascata para Auth, pai dos membros; novo perfil pelo fluxo consolidado. |
| `public.participantes_autorizados` | 23 | A/R; pai das designações, dependência lógica de autorização por e-mail; novo fluxo e inicialização do único ADM. |
| `public.temporadas` | 1 | A/R; pai das ligas com exclusão restrita; iniciar contexto 2027 após tratar filhos. |
| `public.ligas` | 5 | A/R; Standard protegida, quatro privadas; pai de membros/auditorias/designações; não transportar ligas. |
| `public.liga_membros` | 51 | A/R; FK para liga e perfil em cascata; referências a autores Auth com `SET NULL`. |
| `public.configuracoes_bolao` | 1 | A/R; limite atual 25 → requisito 30; tratar referência lógica ao autor sem transportar autorização antiga. |
| `public.push_subscriptions` | 23 | A/R; FK Auth em cascata e pai das filas; nova adesão, preservando credenciais do backup em local privado. |
| `public.push_automaticos` | 247 | A/L; FK inscrição em cascata, marcadores sem inscrição também precisam de tratamento anual explícito. |
| `public.push_consolidados_adm` | 66 | A/L; FK inscrição e autorreferência de evento em cascata; preservar controles mesmo sem inscrição. |
| `public.classificacao_cache` | 2 | A/R; payloads anuais e identificador de cache; não reutilizar classificação de 2026. |
| `public.eventos_partida_cache` | 133 | A/L; um conjunto por jogo, FK jogo em cascata e identidade externa única. |
| `public.detalhes_partida_cache` | 133 | A/L; estatísticas/escalações por jogo, FK jogo em cascata. |
| `public.api_sync_log` | 21.003 | A/L; logs continuam podendo crescer por manutenção; conteúdo pode conter dados operacionais sensíveis. |
| `public.jogos_agendamento_observacoes` | 129 | A/L; referência a jogos sem cascata e histórico append-only previsto no contrato; conferir proteção efetiva. |
| `public.transicao_api_execucoes` | 855 | A/L; pai das fotografias de transição; manter estrutura até avaliação específica. |
| `public.transicao_api_jogos` | 8.262 | A/L; execução em cascata, jogo com `RESTRICT`; bloqueia remoção antecipada de jogos. |
| `public.transicao_api_classificacoes` | 36 | A/L; execução em cascata. |
| `public.transicao_api_eventos_lotes` | 10 | A/L; execução em cascata, jogo com `RESTRICT`; pai dos eventos por FK composta. |
| `public.transicao_api_eventos` | 177 | A/L; filho do lote por identidade composta, em cascata. |
| `public.Palpites` | 0 | P; tabela legada distinta de `palpites`, sem FK confirmada; vazia não significa autorizada a remoção. |
| `public.sincronizacoes` | 0 | P; legado vazio, preservar estrutura e registrar no backup. |
| `private.jogos_encerrados_snapshot` | 380 | A/L; imutável no fluxo normal, pai dos snapshots de palpites com `RESTRICT`. |
| `private.palpites_encerrados_snapshot` | 3.374 | A/L; imutável, chave jogo/usuário e `palpite_id` único; tratar antes do snapshot pai. |
| `private.historico_resultados` | 1 | A/L; imutável; preservar a rastreabilidade da diferença de resultado observada. |
| `private.checkpoints_competitivos` | 20 | A/L; imutável e pai de ranking com `RESTRICT`; baseline/rodadas únicos precisam de contexto novo. |
| `private.ranking_checkpoints` | 439 | A/L; imutável, filho do checkpoint; inclui posições históricas e dados pessoais no backup. |
| `private.conferencias_recuperacao` | 0 | A/L; vazio, mas chaves de ocorrências não devem contaminar o novo contexto. |
| `private.liga_membros_auditoria` | 26 | A/L; proteção de mutação e FK liga `RESTRICT`; exceção existente é restrita à exclusão controlada de liga privada. |
| `private.ligas_auditoria` | 4 | A/L; mesma proteção e restrição de liga; não usar exceção como autorização genérica para corte anual. |
| `private.participante_liga_designacoes` | 4 | A/L; FK liga `RESTRICT`, autorização em cascata; todas aplicadas, não transportar histórico ao cadastro novo. |
| `private.liga_exclusao_contexto` | 0 | P; capacidade transacional interna, deve permanecer vazia; não inserir autorizações artificiais de limpeza. |

Fora desses schemas: **23 contas Auth**, sem leitura de conteúdo, e **Storage com zero buckets e zero objetos**. Se surgirem arquivos antes do corte, atualizar o inventário e preparar cópia dos objetos, não apenas seus metadados. Tratamento de contas/sessões dependerá do procedimento oficial suportado e de revisão específica; excluir contas não pode ser usado como atalho para limpar todo o banco.

### Estruturas e permissões a preservar no backup

- Seis views públicas: `contagem_palpites_participantes`, `pontuacoes_detalhadas`, `ranking`, `progresso_palpites_adm`, `palpites_publicos`, `palpites_encerrados_publicos`; todas com `security_invoker=true`. São derivadas e não uma segunda fonte canônica; preservar definições e grants, sem tentar limpar views como tabelas.
- 83 funções nos schemas inventariados: 68 públicas (53 `SECURITY DEFINER`) e 15 privadas (12 `SECURITY DEFINER`). O número não é um atestado de segurança: preservar assinaturas, corpos e permissões e testar papéis na restauração.
- 19 políticas em `public`; nenhuma política de acesso em `private`, apesar de RLS habilitada. Controles push também não concedem leitura direta a clientes; acesso de serviço e funções autorizadas devem ser preservados.
- 12 triggers não internos em `public/private`, todos habilitados: validação de palpite, atualização e limite de autorização, dois de captura/histórico e sete proteções de snapshots/auditorias. Não desabilitados por este inventário.
- Dois triggers adicionais habilitados em `auth.users`, `ao_criar_usuario_autorizado` e `on_auth_user_created_bolao`, ambos chamando `public.registrar_participante_autorizado`. Preservar o estado real e testar a jornada na restauração; não remover duplicidades aparentes incidentalmente.
- 27 FKs, 33 PKs, 15 constraints únicas, 141 checks e 84 índices (62 públicos e 22 privados); 15 sequências reais (dez públicas e cinco privadas), incluindo identidades. A consulta a `information_schema.sequences` isoladamente não enumerou todas as identidades; o total foi conferido por `pg_class`.
- O catálogo contém grants amplos em objetos legados, inclusive para `anon`, e grants específicos ao servidor. RLS e verificações internas precisam ser avaliadas em conjunto. Não foram feitos testes de impersonação nem alterações de permissões; isto não é auditoria ampliada de segurança.
- 39 migrações remotas: **30 a partir de `20260825000000` coincidem por versão e nome com o registro canônico e os arquivos locais**, mais nove anteriores ao controle. Não renomear ou reaplicar migrações antigas para fabricar um baseline. O histórico versionado não basta para reconstruir sozinho o projeto: há objetos legados e diferenças históricas anteriores ao controle.

### Dependências para o roteiro futuro

Após backup restaurável, bloqueio de todos os produtores e aprovação específica, o roteiro deverá respeitar estes caminhos, sem presumir que FKs em cascata arquivem dados:

1. Parar sincronização, push e gravações de navegador; tratar trabalhos em curso antes de inscrições ou contas.
2. Tratar eventos de transição antes de lotes, fotografias/lotes antes de execuções e jogos; agenda também depende de jogos.
3. Tratar filhos de snapshots antes dos pais e ranking de checkpoints antes dos checkpoints; proteções de imutabilidade exigem mecanismo específico, limitado e ensaiado, ainda não definido.
4. Tratar auditorias/designações/membros antes de ligas e estas antes da temporada. O recurso de excluir ligas privadas arquivadas não atende a Standard nem autoriza limpeza anual.
5. Tratar controles push e seus eventos antes de inscrições; não esquecer registros de ativação/baseline/evento sem inscrição. Inscrições e perfis/palpites dependem de Auth.
6. Recriar o contexto e o administrador em ordem compatível com autenticação, autorização e Standard, evitando bloqueio circular da administração e permissões remanescentes.

Esta é uma **ordem de dependências**, não um script de execução. Atomicidade, falhas parciais, tratamento de sequências, isolamento de manutenção e retorno deverão constar no roteiro de alto risco. Nenhuma instrução de `TRUNCATE`, cascata genérica, desativação de proteção ou exclusão de Auth é autorizada aqui.

## Fase 4 — Configuração anual e produtores de escrita

| Fonte | Estado ou dependência identificada | Trabalho posterior |
| --- | --- | --- |
| [Constantes do servidor](../../netlify/functions/_constants.mjs) | `SEASON_YEAR=2026`, competição 71 e cache por temporada. | Preparar 2027 sem trocar apenas a constante e deixar RPCs antigas. |
| [Adaptador esportivo](../../src/sports-data/api-football-adapter.mjs) | Normalização específica de rodadas de 2026. Scripts de reprocessamento/backfill têm escopos históricos próprios. | Adaptar a validação anual necessária; preservar scripts históricos restritos sem substituição global de ano. |
| Funções SQL | Seis corpos contêm literal 2026: `private.usuario_gestor_central_ligas`, `public.criar_liga`, `listar_ligas_administracao`, `aprovar_participante_com_ligas`, `adicionar_ligas_participante_autorizado`, `preparar_exclusao_liga`. | Revisar contratos e dependências de funções que as chamam; bootstrap do ADM não pode depender da Standard antiga. Não se trata de lista exaustiva de toda dependência anual. |
| [Cliente/configuração](../../js/config.js) e [app](../../js/app.js) | URL com ano, textos, mensagens, rascunhos, seleção de liga e controles de sessão/armazenamento. | Separar/invalidar estado antigo, atualizar nome e links, testar abas antigas. |
| [Convite push](../../js/push-activation-prompt.js) | Regras de hostname e Deploy Preview contêm o endereço de 2026. | Conferir elegibilidade no novo endereço; nova adesão não significa rotação automática do par VAPID. |
| Manifesto, HTML, Central e ativos | Logo permanente RIGAZZO já disponível; manifesto e textos ainda anuais. Vídeos/tutoriais podem conter ano incorporado. | Inventariar ativos relevantes, atualizar identificação sem redesenhar identidade nem substituir a Home. |
| [Agendamento Netlify](../../netlify.toml) e [Function](../../netlify/functions/sincronizar-jogos-agendado.mjs) | Despertar por minuto, manutenção de seis horas e push a cada cinco minutos quando habilitado em produção. A rotina de push pode executar mesmo se a sincronização retornar cedo ou falhar. | Suspender separadamente os produtores no corte; acabar o campeonato não desliga a manutenção. |
| Ações manuais/cliente | Sincronização ADM grava jogos/logs; consulta de classificação pode atualizar cache; lembrete pode desativar inscrição expirada; cadastro, perfil, membros e palpites gravam via API/RPC. | Não invocar Functions aparentemente diagnósticas como substituto de uma consulta SQL de leitura; proteger APIs e abas já abertas na manutenção. |
| Supabase | `pg_cron`, `pg_net`, `pg_stat_statements` e `supabase_vault` presentes; `cron.job` com zero trabalhos. | Inventariar alterações futuras; não acessar conteúdo do Vault nem presumir que a ausência de cron interrompe Netlify. |
| Serviço externo | Consulta anterior de 03/12 pelo painel API-Football retornou zero resultados, sem erros, para liga 71/2027, clubes e jogos. | É observação do painel, não consulta deste inventário. Reconsultar antes de definir carga oficial; continuar testes sintéticos. |

Nomes de configuração observados no código: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `API_FOOTBALL_KEY`, `VAPID_SUBJECT`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `AUTOMATIC_ROUND_PUSH_ENABLED`. Nenhum valor de ambiente foi lido nesta entrega. Disponibilidade do endereço, configuração OAuth/redirects, contexto de deploy, planos pagos e opções reais de backup ainda precisam de conferência específica; não são inferidos a partir da presença dessas variáveis.

O limite REST efetivo não foi confirmado: `current_setting('pgrst.db_max_rows',true)` retornou nulo na conexão administrativa, o que **não** significa API ilimitada. Preservar a matriz e os testes de 11.400 palpites do plano; o inventário de outubro deve ser revalidado contra o carregamento sob demanda atual, sem declarar resolvidos os riscos condicionais de progresso ADM, designações e inscrições.

## Fase 5 — Requisitos do backup e da restauração

Os requisitos abaixo foram definidos antes do backup. A exportação e a restauração posteriormente autorizadas estão registradas nos complementos desta fase. B04 permanece parcial; B08 depende do ensaio integral e do corte.

| ID | Requisito do pacote | Conferência necessária |
| --- | --- | --- |
| B01 | Baseline completo de estrutura e dados de `public/private`, funções, views, constraints, índices, políticas, grants, owners e sequências/identidades; histórico de migrações. | Restaurar 33 tabelas, seis views, funções e relações; comparar contagens e preservar as nove migrações anteriores ao controle sem reaplicação inventada. |
| B02 | Tratamento explícito das contas e identidades Auth e customizações em schemas gerenciados. | Recuperação por procedimento suportado, incluindo os dois triggers em `auth.users`, sem reativar envio real ou copiar credenciais para o repositório. Definir quais artefatos sensíveis serão necessários e quem os acessará. |
| B03 | Arquivos Storage, se existirem na data do backup. | Hoje zero buckets/objetos; repetir conferência. Backups de banco preservam metadados, não os arquivos do Storage, segundo a [documentação oficial](https://supabase.com/docs/guides/platform/backups). |
| B04 | Código e recursos da versão final de 2026, referência de commit/deploy, configuração de serviços e OAuth mantida em local seguro separado. | Voltar ao código certo não basta para recuperar dados; testar compatibilidade de esquema, Auth e configuração. Não exportar segredos para Markdown, logs ou Git. |
| B05 | Relatórios legíveis de resultados e classificação final de cada liga, com pontuação vigente e desempates. | Conferência humana; leitura identificada e arquivos privados serão escopo específico, pois esta etapa retornou apenas agregados. |
| B06 | Uma cópia na pasta privada `C:\Users\user\OneDrive\Documents\Bolao_2026\Backup_2026`, acesso restrito, proteção adequada, integridade por hash, retenção e identificação de data/hora/versão. | Pacote exportado, acesso local restrito, hashes e sincronização Windows conferidos. Compartilhamento e recuperação pela nuvem ainda não ensaiados. Segundo local dispensado explicitamente pelo responsável. Não colocar backup no Git, na área publicada ou em `.codex-attachments/`. |
| B07 | Restauração integral em ambiente isolado, com saída para sincronização, push, webhooks e OAuth de produção impedida. | Comparar 380 jogos, 3.374 palpites, snapshots, checkpoint final e relacionamentos; contabilizar todos os dados, inclusive tabelas acima de 1.000 linhas. Testar que o procedimento não gera novas capturas, auditorias ou filas inesperadas. |
| B08 | Medição de duração, limitações e roteiro de retorno; backup final na janela de manutenção com escritas suspensas. | Identificar ponto de retorno e eventual reconciliação de novos dados após a abertura; novo relatório de contagens, sem reutilizar cegamente esta fotografia. |

O [guia oficial de backup/restauração](https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore) exige atenção às customizações em `auth/storage`; não presumir que um dump padrão ou apenas as migrações do repositório as incluam. Conferir a versão da ferramenta e suas opções na entrega operacional, sem executar comandos de restauração em produção.

Sessões existentes também exigem desenho próprio para o corte: tokens de acesso e renovação têm ciclos distintos, e alterações não garantem bloqueio imediato de toda aba antiga. Usar o [contrato oficial de sessões](https://supabase.com/docs/guides/auth/sessions) para definir e testar o bloqueio necessário. Nenhuma sessão foi consultada ou revogada neste inventário.

### Preparação local autorizada — 03/12/2026

Registro histórico do teste sintético; as pendências deste estágio foram atualizadas nas seções seguintes.

O responsável autorizou preparar as ferramentas locais e confirmou o destino único no OneDrive. O laboratório foi criado em `C:\Users\user\AppData\Local\Bolao2027\restore-lab`, fora do repositório e do OneDrive, sem vínculo com o projeto remoto. Foram usados Docker Desktop 29.6.2, Supabase CLI 2.122.0 e PostgreSQL/`pg_dump`/`pg_restore` 17.11, da mesma versão principal 17 do banco de produção.

Os quatro containers exclusivos do laboratório (banco, Auth, REST e gateway, sufixo `bolao-2027-restore`) estão somente na rede Docker interna `bolao-2027-restore-only`, sem rota padrão e sem portas publicadas após o isolamento. A inicialização vazia exigiu uma rede temporária, desconectada antes dos testes. O acesso de manutenção é por `docker exec`; não presumir que os endereços HTTP impressos pela CLI estejam acessíveis. Reiniciar/recriar pelo comando genérico de inicialização exige repetir e conferir o isolamento antes de carregar dados reais. Os demais containers locais foram preservados.

Evidências: banco principal local com zero contas Auth e zero tabelas do app; ferramentas de backup disponíveis; exportação em formato custom e restauração em dois bancos exclusivamente sintéticos com três registros, mesma contagem e checksum lógico, chave primária e RLS preservadas. Esse teste valida a ferramenta, **não** a restauração integral de 2026, Auth ou compatibilidade de todas as extensões. O arquivo sintético permanece dentro do container, sem dados pessoais. A pasta `Backup_2026` continua vazia.

Nenhum dado de produção foi exportado ou restaurado. Acesso/retenção/sincronização do destino, método integral de exportação e ensaio real B01–B08 permanecem pendentes de escopo e autorização específicos. A preparação operacional local é de risco alto por envolver banco e isolamento; foi restrita ao laboratório vazio e aos registros fictícios, sem alteração funcional no app.

### Início do backup real autorizado — 03/12/2026

Registro histórico do início da execução; conexão, exportação, restauração e sincronização foram concluídas conforme o registro seguinte.

Após revisão do escopo, o responsável autorizou restringir a pasta, exportar o banco, preservar o código, verificar integridade, restaurar no laboratório e conferir a sincronização. A autorização não inclui limpeza, alteração de produção ou publicação Git.

As permissões locais de `Backup_2026` foram restringidas ao proprietário, SYSTEM e Administradores, sem herança de leitura para outros grupos. Isso não comprova permissões de compartilhamento na nuvem nem sincronização concluída. Preservado o código rastreado do commit `92975b609e879368599ddc497fdba078ad3c367e` em `codigo-v6.61.5-92975b609e.zip`; SHA-256 e estado incompleto registrados em `manifesto-preparacao.json`, ambos somente no destino privado. Alterações documentais pendentes, arquivos não rastreados e segredos locais não integram esse arquivo do código. Não foi autorizada exclusão automática dos artefatos.

O backup do banco ainda não foi executado: não há URL/senha de banco nas variáveis usuais ou arquivo padrão de credenciais PostgreSQL. A tentativa de verificar acesso pela CLI falhou no transporte HTTP, sem produzir exportação. A conexão do MCP usada no inventário não fornece um arquivo de backup. Solicitada confirmação da disponibilidade da senha atual para entrada local protegida; não solicitar credenciais no chat nem redefinir senha de produção automaticamente. Conferência adicional apenas por contagens confirmou zero objetos/buckets Storage, zero segredos Vault e zero trabalhos cron.

Permanecem pendentes a exportação integral, os relatórios privados, o ensaio real e a confirmação de sincronização do OneDrive. O pacote parcial não satisfaz B01–B08 e não permite iniciar a limpeza de 2026.

### Backup inicial restaurado — 03/12/2026

Decisão posterior: responsável confirmou os relatórios finais e concordou em preservar este pacote como arquivo dos resultados de 2026, mantendo uma nova cópia final com escritas suspensas imediatamente antes do corte.

Após entrada local protegida da senha pelo responsável, conexão direta validada com certificado oficial e verificação TLS completa. A exportação usou `pg_dump` 17.12 portátil oficial (arquivo do fornecedor conferido por SHA-256), transação somente de leitura e snapshot compartilhado com o catálogo e as contagens. Nenhuma escrita de dados, alteração de configuração ou redefinição de senha foi feita em produção.

Pacote privado: `Backup_2026\banco-2026-12-03T18-43-20-372Z`, com `banco.dump`, catálogo, papéis sem senhas, relatórios, roteiro e hashes SHA-256. Captura iniciada às 15h43 de Brasília e concluída às 15h45 (aproximadamente 113 segundos). Abrange 71 tabelas de `public`, `private`, `auth`, `storage` e `supabase_migrations`; inclui as 33 tabelas do app, contas/identidades/sessões, inscrições e controles push e o histórico de migrações. Os arquivos são sensíveis e não integram o Git.

Restauração concluída exclusivamente no banco local `bolao_2026_restore_20261203`, em rede interna sem rota externa ou portas publicadas. Banco vazio criado com `template0`; extensões locais `pgcrypto`, `uuid-ossp` e `pg_stat_statements` preparadas em `extensions`; papéis ausentes criados sem login pelo administrador interno local. `pg_restore --exit-on-error --single-transaction` concluiu sem erro. Não foram conectados serviços de produção à cópia.

Evidências finais:

- **Conteúdo:** 71/71 tabelas com contagens e checksums lógicos idênticos; 380 jogos, 3.374 palpites e 23 contas preservados, além de snapshots, auditorias, caches e logs. A comparação distingue `Palpites` de `palpites`.
- **Estrutura:** equivalência de 83 funções (incluindo owners/permissões), 216 constraints, 19 políticas, 25 triggers nos schemas conferidos e 778 colunas; 33/33 tabelas do app com RLS e zero constraints do app não validadas. Arrays de permissões e `search_path` foram normalizados. A ordem lógica das colunas confere; lacunas físicas deixadas por colunas removidas no passado não são recriadas por dump lógico.
- **Classificação:** relatórios privados `rankings-2026.csv` (cinco ligas, 51 posições) e `resultados-2026.csv`; cálculo pela RPC oficial restaurada. Standard reconciliada com os 23 registros do checkpoint 38, sem divergência em pontos, exatos ou posições. Responsável confirmou os resultados e rankings das cinco ligas em 03/12/2026.
- **Funcionamento e isolamento:** casos sintéticos de pontuação retornaram 10/5/3/5/0, preservando 2026; leitura anônima de palpites retornou zero. Dados conferem após restauração, sem filas adicionais ou capturas geradas. Rede continua interna e sem rota padrão.
- **Integridade e destino:** arquivo do código e arquivos do pacote acompanhados de SHA-256. Permissões locais herdadas somente do proprietário, SYSTEM e Administradores. O Windows informou estado `IN_SYNC` para os arquivos observados; nova observação do pacote final acompanha o manifesto privado. Compartilhamento na nuvem não foi auditado e não foi simulada recuperação a partir da nuvem.

Limitações: este é o **backup inicial de ensaio**, sem suspensão das escritas. O corte exige backup final e nova conferência. O catálogo registra as extensões de produção, mas cron/rede não foram ativados no banco restaurado; jobs e Vault estavam vazios. Restauração de dados Auth não comprova configuração de provedores OAuth ou jornada completa de login. Nesse estágio, configurações/segredos externos não haviam sido exportados e o deploy ativo ainda não estava confirmado (deploy e metadados foram conferidos na seção seguinte): o conector Netlify repetiu solicitação de autenticação, sem devolver o projeto. A referência de código preservada é a do repositório, não confirmação do deploy. A duração da restauração deve ser medida separadamente no ensaio do corte. Configurações externas e corte mantêm B04/B08 e o portão de corte pendentes; B05 foi conferido pelo responsável em 03/12; não há autorização de limpeza.

### Deploy e configurações externas conferidos — 03/12/2026

Após login do responsável, leitura dos painéis autenticados, sem salvar alterações ou disparar funções. Registro adicional `configuracao-externa-2026.json` e SHA-256 guardados na raiz privada de `Backup_2026`, sem modificar o pacote de banco já validado.

- **Netlify:** projeto `bolaorigazzo2026`, ID `097353e0-40fe-432e-97ff-79d904c9337d`; [deploy publicado](https://app.netlify.com/projects/bolaorigazzo2026/deploys/6afe74caf177d84c35538e80) da `main`, commit `92975b609e879368599ddc497fdba078ad3c367e`. Corresponde exatamente ao código preservado. Publicação Git pelo repositório canônico; base `/`, publicação `.`, Functions `netlify/functions`, sem comando de build ou diretório de pacote configurados; Node 24 e imagem Ubuntu Noble 24.04. Produção e previews públicos; previews para PRs e aprovação exigida para deploys não confiáveis. Nenhuma proteção ou regra foi alterada.
- **Produtores:** 21 Functions publicadas; `sincronizar-jogos-agendado` com `* * * * *` (UTC), próxima execução indicada pelo painel. `AUTOMATIC_ROUND_PUSH_ENABLED=true` em produção; `API_FOOTBALL_SHADOW_ENABLED=false`. O agendamento continua ativo após o campeonato e precisa de tratamento no corte; desabilitar push isoladamente não bloqueia a sincronização.
- **Variáveis:** 12 nomes e seus escopos/quantidade de contextos registrados no arquivo privado, incluindo quatro configurações `API_FOOTBALL_SHADOW_*`. Valores de API, service role, sincronização e VAPID não foram revelados nem exportados; somente as duas flags booleanas acima foram lidas. A presença de uma variável não comprova recuperabilidade do seu segredo a partir do pacote.
- **Auth:** Email e Google habilitados; novos cadastros e confirmação de e-mail habilitados; login anônimo e vínculo manual desabilitados; nenhum provedor customizado. Site URL ainda aponta para 2026. Três redirects registrados no arquivo privado, incluindo previews do endereço atual e uma origem adicional já existente que foi preservada. Callback Google permanece no mesmo projeto Supabase (`/auth/v1/callback`); checagens de nonce ativas e e-mail exigido. Segredo OAuth mantido oculto.

Referência de deploy e metadados operacionais agora estão conferidos. **B04 permanece parcial:** a reconstrução independente dos serviços ainda depende de disponibilização segura das chaves e configuração externa de OAuth, não contidas no dump. A reutilização dos projetos existentes preserva suas configurações; isso não equivale a teste de recuperação independente. A futura troca de endereço deve conferir disponibilidade, redirects Supabase e origens Google, sem remover entradas alheias automaticamente. O backup final com escritas suspensas continua obrigatório no corte, conforme acordo do responsável.

## Fase 6 — Evidências e critérios do inventário inicial

| ID | Critério | Resultado e fonte |
| --- | --- | --- |
| I01 | Observar somente o projeto canônico, sem mutações e sem exposição de dados pessoais. | Identidade conferida por configuração, registro e catálogo; SQL apenas `SELECT`, catálogo, contagens e comparações agregadas. Nenhum endpoint de escrita, backup ou exportação executado. |
| I02 | Atualizar o inventário e suas dependências. | 33 tabelas contadas exatamente, seis views, colunas/tipos, PKs/uniques/FKs, RLS, índices, funções, triggers e migrações confrontados; matriz acima. Não é um dump completo. |
| I03 | Conferir o fechamento e cobertura de recuperação. | 380 encerrados, snapshots completos, uma alteração rastreada e checkpoint 38 reconciliado por pontos, exatos e posição, sem retornar nomes. Relatórios pendentes nessa fotografia, posteriormente gerados e confirmados na Fase 5. |
| I04 | Tornar requisitos, divergências e backup revisáveis. | R01–R12, D01 e B01–B08; responsável confirmou 5 pontos para empates diferentes e o plano foi alinhado, sem mudança funcional. |
| I05 | Preservar funcionamento, dados, versão e arquivos alheios. | Somente este documento, acompanhamento do plano e trecho de 2027 do roadmap no escopo; `.codex-attachments/` preservada. `npm run check` integral aprovado; diff sem erros de whitespace. Verificações documentais repetidas após alinhar D01. Sem validação visual, por ausência de alteração de interface. |

### Registro das consultas de leitura

Para revalidar, repetir consultas com os mesmos filtros e comparar os agregados, não as estimativas de `list_tables`. Cada chamada foi uma leitura, sem bloco de migração, DDL, mudança de sessão ou operação de escrita.

| Grupo | Fontes/expressões e filtros | Resultado utilizado |
| --- | --- | --- |
| Q01 | `list_projects`, `list_tables(public,private)` e `list_migrations` no projeto canônico. | Identidade, catálogo inicial e 39 versões; comparação por versão/nome das 30 controladas com `migration-history.json`. |
| Q02 | `count(*)` explícito nas 33 tabelas, reunido por `UNION ALL`. | Matriz exata de volumes; não usar estimativa inicial de palpites como perda de dados. |
| Q03 | `pg_class`, `pg_namespace`, `pg_constraint` com `pg_get_constraintdef`, `pg_trigger`, `pg_proc`, `pg_policies`, `pg_indexes`, `information_schema.columns` e grants. Somente `public/private`, mais nomes dos triggers próprios de `auth.users`. | Estrutura, relações e proteções; nenhum segredo de configuração ou linha operacional. |
| Q04 | Jogos agrupados por `temporada,status` e rodada de 2026; palpites com joins internos a jogos/Auth e retorno apenas de contagens; perfis/autorizados/ligas/membros/designações agrupados por estado. | Encerramento, integridade e estados atuais. Único valor de configuração lido: limite de participantes. |
| Q05 | Comparação de jogos/palpites com snapshots por chaves; `historico_resultados` por estado final correspondente; checkpoint 38 comparado com soma de `calcular_pontos`, exatos e `row_number` por pontos/exatos/nome. | Apenas quantidades de faltantes/diferenças e dados agregados do checkpoint. |
| Q06 | Push agrupado por temporada/tipo/estado, contagens de reservas, inscrições totais/ativas/usuários distintos e logs por janela de 24h, sem conteúdo. | Estado das filas, ausência de reservas e evidência de manutenção ainda existente. |
| Q07 | Corpos de `calcular_pontos` e `palpite_no_prazo` pelo catálogo; casos sintéticos da tabela D01; nomes de funções cujo `prosrc` contém `2026`; `current_setting` opcional de limite REST. | Divergência do regulamento, antecedência de 30 minutos, seis dependências anuais e limite REST não confirmado. |
| Q08 | Contagens de `auth.users`, `storage.buckets`, `storage.objects`, `cron.job`, metadados de extensões e sequências por `pg_class.relkind='S'`. | 23 contas, Storage vazio, zero trabalhos cron e 15 sequências; sem acesso a sessões, tokens, Vault ou comandos dos trabalhos. |

## Fase 7 — Pendências e próximas entregas

1. **Regulamento consolidado para revisão:** D01 resolvida com 5 para empates diferentes; especificar casos de invertido, mensagens e evidências na entrega de pontuação, preservando 2026.
2. **Backup e restauração:** backup inicial autorizado, exportado e restaurado; 71 tabelas conferidas, conforme acompanhamento acima. Destino único no OneDrive; segundo local dispensado. Deploy ativo e metadados externos conferidos no acompanhamento. Completar preservação independente dos segredos externos, conferência de compartilhamento na nuvem e evidências do backup final antes do corte. Nenhum projeto pago novo autorizado.
3. **Fechamento administrativo:** resultados e rankings finais das cinco ligas confirmados pelo responsável em 03/12/2026; Standard reconciliada com checkpoint 38. Conferência humana B05 concluída. Estado `ativa` da temporada ainda não foi alterado.
4. **Adaptação anual:** progresso ADM entregue na v6.61.6. Próxima entrega funcional: pontuação por temporada, preservando 2026 e validando casos equivalentes no cliente e no banco. Planejar funções SQL, administração/Standard, cadastro, limite 30, pontuação e resumos, proteção de leituras completas, nomes/URLs/caches; entregas pequenas, branch e testes próprios. Sem alterar migrações históricas.
5. **Integração externa:** confirmar disponibilidade real de 2027 e novo endereço; não inventar partidas/horários. Cadastros podem abrir sem calendário completo após homologação.
6. **Corte:** só definir data definitiva após restauração e ensaio. A preparação de backup não autoriza limpar dados, revogar Auth, desativar agendamentos, publicar ou fazer merge.

Responsabilidades: o agente prepara inventário, roteiros e evidências; o responsável humano decide regulamento, destinos/custos, revisa classificação final e aprova os portões. Restauração e corte deverão identificar um executor e um conferente disponíveis, ainda que o responsável assuma a conferência por se tratar de um único administrador.

Nesta consolidação documental, preservados: versão vigente 6.61.6, código, configuração, regras em execução, migrações, histórico e produção. A v6.61.5 permanece como referência histórica do inventário inicial e do arquivo de código do backup. Sem commit, push ou PR nesta etapa; dependem de autorização posterior. Backup inicial do banco e restauração local concluídos no escopo autorizado posteriormente ao inventário; limites e pendências registrados no acompanhamento acima. A decisão sobre empates está resolvida; implementação e homologação integral do regulamento de 2027 ainda não foram executadas.
