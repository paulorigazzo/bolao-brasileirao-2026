# Registro de decisões de engenharia e governança

## Finalidade

Este documento registra decisões duradouras sobre desenvolvimento assistido por IA, engenharia e governança do repositório.

Decisões de produto continuam em `docs/PRODUCT_LOG.md`. Mudanças de versão continuam em `CHANGELOG.md` e `docs/releases/`.

## Quando registrar

Registrar uma decisão quando ela:

- orientar tarefas futuras;
- definir ou alterar um processo;
- estabelecer uma fonte da verdade;
- aceitar um compromisso técnico relevante;
- proteger uma regra, área sensível ou limite operacional;
- substituir uma decisão anterior.

Não registrar detalhes temporários de implementação, anotações de sessão ou informações já mantidas por outra fonte oficial.

## Formato

```markdown
## DEC-AAAA-NNN — Título

- Data: AAAA-MM-DD
- Status: proposta | aceita | substituída | revogada
- Responsáveis: pessoa ou papel
- Substitui: identificador ou “não se aplica”
- Impacto: baixo | médio | alto (opcional)

### Contexto

Problema, restrições e alternativas relevantes.

### Decisão

Escolha adotada.

### Consequências

Benefícios, custos, riscos e ações decorrentes.
```

Decisões não devem ser reescritas para esconder o histórico. Quando uma escolha mudar, adicionar nova decisão e marcar a anterior como substituída ou revogada.

## Decisões

## DEC-2026-001 — Governança documental v2.0

- Data: 2026-07-29
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: orientações operacionais dispersas anteriores

### Contexto

As regras para agentes estavam distribuídas entre `AGENTS.md`, documentos auxiliares e histórico de conversas. Havia risco de duplicação, prioridades desatualizadas e autorização implícita entre etapas do fluxo Git.

### Decisão

Adotar cinco documentos complementares:

- `AGENTS.md` como conjunto de regras obrigatórias do repositório;
- `docs/ai/CODEX_WORKFLOW.md` como procedimento operacional;
- `docs/ai/DEVELOPMENT_PRINCIPLES.md` como princípios permanentes;
- `docs/ai/CODEX_PROMPT.md` como modelo reutilizável de solicitação;
- `docs/ai/DECISION_LOG.md` como histórico de decisões de engenharia e governança.

Planos, edição, commit, push, Pull Request e merge passam a ser autorizações independentes. O merge permanece sempre sujeito à revisão humana.

### Consequências

- Responsabilidades documentais mais claras.
- Menor dependência de contexto de conversas.
- Maior rastreabilidade de decisões e aprovações.
- Necessidade de manter links entre os documentos e evitar conteúdo duplicado.
- Nenhuma alteração funcional, de banco, infraestrutura ou versão decorre desta decisão.

## DEC-2026-002 — Homologação H00 e consolidação do workflow

- Data: 2026-07-29
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: baixo

### Contexto

A governança documental v2.0 definida pela D01 foi homologada de ponta a ponta pela H00. A homologação confirmou a estrutura adotada e identificou oportunidades pontuais de precisão operacional, sem necessidade de mudanças estruturais ou funcionais.

### Decisão

Considerar a D01 oficialmente homologada pela H00 e consolidar no workflow:

- proposta e aprovação da branch antes de sua criação;
- revisão explícita do conteúdo integral de arquivos novos;
- contrato de saída para Planejamento, Implementação, Publicação, Recuperação e Encerramento;
- separação entre merge e limpeza de branches;
- remoção local e remota das branches integradas como padrão do Encerramento autorizado, salvo pedido explícito de preservação;
- leitura mínima obrigatória conforme o tipo de tarefa;
- cabeçalhos de fases no padrão `## Fase N — Nome da fase`;
- separação entre regras obrigatórias em `AGENTS.md` e detalhes operacionais em `docs/ai/CODEX_WORKFLOW.md`.

### Consequências

- A branch passa a ser proposta no plano e criada somente após aprovação.
- Arquivos novos deixam de depender apenas da visualização convencional do diff.
- Cada modo possui uma condição de saída verificável e não autoriza automaticamente o modo seguinte.
- A branch não é excluída durante o merge; depois do merge confirmado, a limpeza local e remota integra o Encerramento por padrão.
- O Encerramento exige aprovação explícita para começar, mas suas ações previamente aprovadas não exigem autorizações individuais adicionais.
- A leitura documental torna-se proporcional ao tipo e ao risco da tarefa.
- A consolidação não altera funcionalidades, regras de negócio, banco, infraestrutura ou versão do produto.

## DEC-2026-003 — Temporadas e Bolões como entidades distintas

- Data: 2026-08-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

O aplicativo opera atualmente como um único bolão associado ao Campeonato Brasileiro de 2026. A preparação de 2027 e a expansão para bolões independentes exigem preservar o histórico atual, evitar substituição destrutiva de dados e impedir que participantes acessem contextos aos quais não pertencem.

### Decisão

Adotar campeonato, temporada e bolão como entidades distintas. Jogos, resultados, clubes e classificação pertencem à temporada; membros, funções, convites e palpites pertencem ao bolão; contas e perfis permanecem globais; regras de fechamento e pontuação continuam centralizadas.

A transição será aditiva, paralela e reversível. O Bolão 2026 permanecerá como fonte oficial enquanto uma representação paralela servir para auditoria de equivalência. A Temporada 2027 será a primeira candidata a nascer integralmente na nova arquitetura. A especificação e os portões de avanço estão em [`../architecture/TEMPORADAS_E_BOLOES.md`](../architecture/TEMPORADAS_E_BOLOES.md).

### Consequências

- A preparação de 2027 não sobrescreverá o histórico de 2026.
- Bolões independentes poderão compartilhar jogos e resultados sem compartilhar membros ou palpites.
- Banco, políticas de acesso, sincronização e interface exigirão entregas próprias e aprovações específicas.
- A administração da plataforma será separada da administração de cada bolão.
- Nenhuma funcionalidade será exposta antes de equivalência, isolamento e retorno serem comprovados.
- Esta decisão documental não altera código, Supabase, Netlify, versão ou experiência atual.

## DEC-2026-004 — Workflow proporcional ao risco

- Data: 2026-08-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: médio

### Contexto

O workflow homologado pela H00 exige validação proporcional e evidência antes da conclusão, mas ainda não define níveis objetivos de risco nem relaciona formalmente cada critério de aceite à evidência que o comprova. O histórico de refinamentos visuais também demonstra a necessidade de selecionar cenários relevantes antes da implementação, sem transformar essa seleção em checklist universal.

### Decisão

Adotar três níveis de risco para implementações:

- baixo, restrito a documentação e mudanças comprovadamente não funcionais;
- médio, para código, interface e configuração ordinária;
- alto, obrigatório para áreas protegidas, dados, segurança, produção e mudanças estruturais.

Em risco médio ou alto, cada critério de aceite deve indicar sua evidência prevista e, na entrega, a evidência obtida e o resultado. Mudanças visuais devem selecionar somente os cenários aplicáveis ao componente.

Os portões independentes de plano, implementação, commit, push, Pull Request, merge e encerramento permanecem inalterados. A eficácia e a proporcionalidade deste modelo serão avaliadas pela homologação H01 antes de sua aplicação em trabalho sensível.

### Consequências

- Planos passam a declarar risco e, quando exigido, evidências por critério.
- Tarefas triviais permanecem livres de tabelas e cenários irrelevantes.
- Áreas sensíveis não podem receber validação de risco baixo ou médio.
- A revisão humana passa a comparar os critérios aprovados com evidências identificadas de forma consistente.
- A H01 poderá manter, ajustar ou substituir detalhes desta decisão sem alterar os portões de governança.
- Esta decisão não altera código, funcionalidade, versão, Supabase, Netlify ou prioridade do produto.

## DEC-2026-005 — Resultado da homologação H01

- Data: 2026-08-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: médio

### Contexto

A DEC-2026-004 condicionou o uso do workflow proporcional em trabalho sensível à homologação H01. A H01 reexecutou documentalmente três entregas reais: D03 como risco baixo, v6.11.1 como risco médio visual e v6.8.0 como risco alto.

Os casos baixo e alto confirmaram pisos de validação claros e proporcionais. O caso médio revelou que uma sincronização de versão em `netlify/functions/_constants.mjs`, sem mudança de comportamento, pode ser interpretada literalmente como gatilho de risco alto apenas pelo caminho do arquivo.

### Decisão

Classificar a H01 como **ajuste necessário**. A D03 demonstra valor, mas não está homologada para trabalho sensível até que uma D03.1 esclareça que gatilhos altos decorrem de impacto funcional ou operacional na área protegida, e não apenas de documentação, referência, metadado, identificador de versão ou localização do arquivo.

O maior risco continua prevalecendo quando houver mudança funcional sensível ou dúvida real sobre o impacto. A fundamentação completa está em [`WORKFLOW_H01.md`](WORKFLOW_H01.md).

### Consequências

- Temporadas e Bolões e demais trabalhos sensíveis permanecem bloqueados para implementação pelo novo modelo até a D03.1.
- A D03.1 deve ser documental e restrita à semântica dos gatilhos, sem alterar os pisos de validação ou portões Git.
- Depois da D03.1, o caso médio deve ser reaplicado e o caso alto deve permanecer inequivocamente alto.
- Evidências históricas indisponíveis não foram presumidas nem tratadas como falha funcional das entregas analisadas.
- Esta homologação não altera código, funcionalidade, versão, Supabase, Netlify ou prioridade do produto.

## DEC-2026-006 — Clarificação dos gatilhos de risco alto

- Data: 2026-08-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: médio

### Contexto

A H01 classificou a D03 como ajuste necessário porque a lista de gatilhos podia elevar uma entrega apenas pela localização do arquivo. Na v6.11.1, uma alteração visual de risco médio também sincronizou `APP_VERSION` em `netlify/functions/_constants.mjs`, sem mudar o comportamento da Function.

### Decisão

Classificar o risco pelo comportamento funcional ou operacional efetivamente alterado. Documentação, referências, metadados, identificadores ou sincronização de versão e a mera localização do arquivo não elevam o risco por si só.

Alterações mistas adotam o maior risco funcional ou operacional presente no diff. Mudanças reais em áreas protegidas continuam obrigatoriamente altas, e a dúvida real sobre o impacto continua sendo resolvida pelo maior nível.

A reaplicação dos casos da H01 confirmou:

- v6.11.1 como risco médio, pois a Function recebeu somente um identificador de versão e o comportamento alterado foi visual;
- v6.8.0 como risco alto, pois modificou autenticação, dados pessoais, RPCs e migração.

Com esse esclarecimento, considerar homologado o workflow proporcional composto pela D03 e pela D03.1.

### Consequências

- Tarefas não são superdimensionadas apenas pelo caminho de um arquivo ou por metadados sincronizados.
- Mudanças funcionais em Supabase, banco, RLS, autenticação, dados, Functions, produção e demais áreas protegidas permanecem risco alto.
- Pisos de validação e portões Git permanecem inalterados.
- A homologação do workflow não autoriza nenhuma implementação sensível específica; cada tarefa ainda exige plano, critérios, evidências e aprovações próprias.
- Esta decisão não altera código, funcionalidade, versão, Supabase, Netlify ou prioridade do produto.

## DEC-2026-007 — Automação mínima dos contratos documentais

- Data: 2026-08-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: médio

### Contexto

A D02, a D03 e a homologação H01 consolidaram fontes oficiais, validação proporcional e evidências rastreáveis. Permaneceram manuais duas verificações mecânicas: a consistência da versão operacional atual entre fontes selecionadas e a existência dos destinos de referências Markdown locais.

### Decisão

Integrar ao `npm run check` um verificador local, determinístico, sem rede e somente leitura para:

- comparar a versão canônica de `VERSION.md` com `package.json`, `js/app.js`, `netlify/functions/_constants.mjs`, `README.md`, `ROADMAP.md` e `index.html`;
- verificar a existência de destinos Markdown locais, ignorando URLs, e-mails, âncoras internas e exemplos em blocos de código.

Versões históricas legítimas não são tratadas como fontes da versão atual. O verificador informa arquivo e divergência, mas não altera conteúdo automaticamente.

### Consequências

- Divergências mecânicas passam a falhar localmente e no pipeline já existente.
- Releases, changelog e demais referências históricas preservam suas versões próprias.
- Links externos não dependem de disponibilidade de rede.
- Validações interpretativas permanecem fora do bloqueio automatizado.
- Esta decisão não altera funcionalidade, versão, Supabase, Netlify, regras de negócio ou prioridade do produto.

## DEC-2026-008 — Bolão Brasileirão Rigazzo como produto independente

- Data: 2026-08-05
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: DEC-2026-003 quanto à implementação estrutural dentro do projeto atual
- Impacto: alto

### Contexto

A arquitetura anterior previa criar uma fundação aditiva de temporadas e bolões no mesmo Supabase do Bolão 2026. Embora preservasse as leituras e gravações legadas durante a validação, qualquer migração, política ou função experimental ainda compartilharia o ambiente oficial. A prioridade humana é impedir que a preparação da nova arquitetura afete a operação atual.

Também foi aprovada a utilização controlada dos dados reais de 2026 para equivalência e piloto, incluindo nome, e-mail e telefone de participantes consentidos, sem copiar contas, sessões ou tokens de autenticação.

### Decisão

Criar o **Bolão Brasileirão Rigazzo** como novo produto, com repositório, Supabase, autenticação e Netlify independentes. O Bolão Brasileirão 2026 permanece oficial e não receberá a fundação experimental.

A transferência ocorrerá somente por pacotes manuais, versionados, imutáveis, validados e unidirecionais. SQL será usado internamente para leitura na origem e transação no destino, sem conexão direta entre bancos. Dados competitivos ficarão separados de um cofre criptografado de identidades consentidas.

Exportador e importador serão homologados primeiro como ferramentas locais. Os futuros botões **Exportar rodada** no projeto atual e **Importar pacote** no Rigazzo exigirão entregas próprias de risco alto depois dessa homologação.

A arquitetura e o programa R00–R11 estão definidos em [`../architecture/BOLAO_BRASILEIRAO_RIGAZZO.md`](../architecture/BOLAO_BRASILEIRAO_RIGAZZO.md).

### Consequências

- O projeto atual não recebe tabelas, políticas, funções ou código experimental do Rigazzo.
- Nenhum processo possui permissão de escrita nos dois produtos.
- O Rigazzo começa com dados sintéticos e bloqueios contra referências de produção.
- Snapshots reais dependem de importador homologado, consentimento e autorização específica.
- Participantes não consentidos preservam equivalência somente de forma pseudonimizada.
- Contas e sessões Auth nunca são transferidas; a associação usa nova autenticação e confirmação.
- A Temporada 2027 é a primeira candidata operacional nativa do Rigazzo.
- A eventual importação histórica de 2026 permanece opcional e reversível.
- Esta decisão documental não cria projeto externo, não exporta dados e não altera código, versão, Supabase ou Netlify.

## DEC-2026-009 — Handoff e responsabilidade entre os produtos

- Data: 2026-08-05
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A R00 definiu o Rigazzo como produto independente, mas deixou implícito quem criaria o novo repositório, qual tarefa executaria cada fase e quando a fonte da verdade seria transferida. A sequência também posicionava o Contrato de Snapshot antes do inventário real da origem e o botão de exportação antes da homologação dos pacotes reais.

### Decisão

Dividir a fundação em R01A, executada a partir da tarefa do Bolão 2026 para criar somente o repositório e a documentação inicial, e R01B, executada em nova tarefa associada ao workspace Rigazzo.

O Bolão 2026 responde por inventário, consentimento de exportação, exportador e futura interface de exportação. O Rigazzo responde por modelo novo, contrato canônico, importador, novo Auth, associação de histórico, piloto e 2027. Equivalência e revogação exigem evidências coordenadas, sem conexão automática.

O inventário da origem antecede o Contrato de Snapshot v1; o importador sintético permanece anterior ao exportador. A interface de exportação passa a R09.1, depois de snapshot-base e pacotes incrementais homologados.

Após a R01A, o novo repositório se torna a fonte oficial do Rigazzo. Este projeto preserva a decisão e somente os contratos necessários ao lado exportador.

### Consequências

- Elimina-se o problema circular entre criar o repositório e abrir a nova tarefa.
- Cada alteração ocorre no projeto que possui seus dados, credenciais e responsabilidades.
- O Contrato de Snapshot tem uma fonte canônica e versões explícitas.
- Consentimento de exportação não é confundido com autenticação ou participação no Rigazzo.
- R00, R00.1 e R01A ficam concluídas; R01B torna-se o próximo passo do Rigazzo em seu próprio workspace.
- A R01A criou somente o repositório privado e sua documentação inicial pelo PR [`paulorigazzo/bolao-brasileirao-rigazzo#1`](https://github.com/paulorigazzo/bolao-brasileirao-rigazzo/pull/1), sem serviço, exportação, importação ou alteração da versão funcional do Bolão 2026.

## DEC-2026-010 — Testes iniciais com dados competitivos pseudonimizados

- Data: 2026-08-06
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: parcialmente DEC-2026-008 e DEC-2026-009 quanto ao requisito de consentimento para os testes iniciais sem identidade direta
- Impacto: alto

### Contexto

O uso inicial dos dados de 2026 no Rigazzo tem finalidade privada, experimental e não comercial. Para evitar alterações no Bolão 2026 e reduzir a exposição de participantes, foi descartada neste momento a implementação de um mecanismo funcional de consentimento para transferência identificada.

### Decisão

Os testes iniciais poderão futuramente usar dados competitivos reais pseudonimizados, sem transportar nome, e-mail, telefone, `user_id`, identificadores Auth ou a correspondência entre referências opacas e pessoas reais. A ausência de identificadores diretos reduz o risco, mas não será descrita como anonimização absoluta.

A R07A e a R07B para identidade direta ficam adiadas. Antes da R06B, o Rigazzo deverá aprovar uma R04.1 com classificação própria para teste pseudonimizado e uma R05.1 compatível. Cada acesso ou transferência real continuará dependendo de plano e autorização específicos.

### Consequências

- o Bolão 2026 não recebe tela, tabela, migração ou fluxo de consentimento nesta etapa;
- dados pessoais diretos e identidades Auth permanecem fora dos snapshots de teste;
- o vínculo competitivo usa apenas referências opacas estáveis;
- a tabela de correspondência, se tecnicamente necessária na origem, não integra pacote, Git, logs ou Rigazzo;
- a decisão não autoriza exportação, acesso remoto, criação de credencial ou importação de dados reais;
- eventual piloto identificado exigirá retomar R07A e R07B em entregas independentes de risco alto.

## DEC-2026-011 — Simplificação estratégica do Rigazzo

- Data: 2026-08-06
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: DEC-2026-008, DEC-2026-009 e DEC-2026-010 quanto à sequência ativa de transferência, equivalência e importação de 2026
- Impacto: alto

### Contexto

O programa R00–R11 evoluiu para uma arquitetura de migração entre produtos independentes com snapshots versionados, pseudonimização, equivalência, cofre de identidades e múltiplos ambientes. Embora tecnicamente defensável, esse nível de engenharia, governança, manutenção e custo não é proporcional à finalidade caseira, familiar e não comercial do aplicativo.

A intenção original é criar, a partir do Bolão 2026 e em produto paralelo, uma evolução simples que preserve sua identidade e experiência visual e acrescente Temporadas e Ligas.

### Decisão

Redefinir o Rigazzo como evolução caseira e incremental do Bolão 2026. O novo produto continua isolado em repositório próprio, mas seu MVP começa localmente, com dados sintéticos, e fica restrito a perfis, temporadas, ligas, participantes, partidas, palpites e ranking.

Reutilizar seletivamente a identidade visual, o design system, os ativos, os componentes e as regras comprovadas do Bolão 2026, sem copiar automaticamente toda a lógica, infraestrutura, governança ou documentação acumulada.

Congelar por tempo indeterminado R04.1, R05.1 e R06B.2–R11. A R06B.1 não será integrada à `main`; o commit preparado permanecerá preservado somente na branch histórica `feature/r06b-read-only-pseudonymous-exporter`, disponível para referência ou reaproveitamento seletivo se uma necessidade futura justificar importação.

Manter o histórico de 2026 no aplicativo original. Supabase e Netlify próprios para o Rigazzo serão considerados apenas depois da validação local e dependerão de aprovação específica de escopo e custo. Serviços pagos não são presumidos.

### Consequências

- o Bolão 2026 permanece estável, independente e recebe somente manutenção necessária;
- R06A e contratos já integrados permanecem como histórico, mas deixam de ser dependências do MVP;
- não haverá acesso real, credencial, exportação, importação, cofre de identidades, equivalência automatizada ou botões de transferência no escopo inicial;
- o Rigazzo nasce visualmente familiar, mas com modelo funcional mínimo e código reaproveitado seletivamente;
- estatísticas, calendário, Meu Time, destaques e duelo serão avaliados individualmente após o primeiro uso;
- a criação de infraestrutura remota depende de validação local, segurança proporcional e teto de custo aprovado;
- eventual retomada do histórico de 2026 exigirá necessidade demonstrada e novo plano, preferindo importação única e simples;
- esta decisão é documental e não altera código, versão, Supabase, Netlify, dados ou funcionalidades.

## DEC-2026-012 — Recuperação competitiva mínima no Bolão 2026

- Data: 2026-08-06
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

Uma regressão da fonte esportiva apagou temporariamente oito resultados encerrados e alterou o Ranking. Os placares puderam ser confirmados online, mas os palpites originais não são recuperáveis externamente. Para um projeto familiar, quarentena, múltiplas fontes automáticas e uma interface ampla de auditoria seriam desproporcionais.

### Decisão

Adicionar ao Bolão 2026 uma camada interna e mínima de recuperação competitiva. Na primeira finalização válida de cada jogo, preservar em schema privado sua identificação, placar final, fonte e os palpites relacionados. Registrar alterações posteriores de status ou placar sem bloquear a sincronização.

Criar um baseline na implantação e checkpoints de pontos, exatos e posições quando uma rodada ficar integralmente encerrada. Pontos e Ranking continuam derivados pelas regras existentes; checkpoints são evidência de conferência, não nova fonte canônica.

Os snapshots são imutáveis para o fluxo normal, não ficam expostos pela aplicação e não incluem e-mail, celular, sessões, tokens ou conteúdo do Auth. A recuperação será sempre manual, transacional e condicionada a precondições explícitas.

### Consequências

- resultados e palpites necessários para reconstrução permanecem disponíveis no próprio projeto;
- consultas esportivas externas tornam-se confirmação independente, não dependência obrigatória;
- a sincronização continua automática e sem quarentena;
- não há tela administrativa, segunda fonte automática ou restauração automática;
- a camada não substitui backups contra perda integral do projeto Supabase;
- snapshots de recuperação do Bolão 2026 não integram nem reativam o programa de transferência para o Rigazzo;
- schema, triggers, dados competitivos e produção tornam a entrega obrigatoriamente de risco alto.

## DEC-2026-013 — Prazo canônico de fechamento dos palpites

- Data: 2026-08-10
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: declarações documentais que indicavam fechamento no horário da partida
- Impacto: alto

### Contexto

O cliente usa `lockMinutesBefore: 30`, a Tela de Regras informa o fechamento 30 minutos antes e o inventário do Supabase confirma que `palpite_no_prazo` e `validar_palpite` aplicam o corte em `inicio - 30 minutos`. Entretanto, fontes oficiais vivas ainda descreviam o fechamento como ocorrendo no horário da partida.

Essa divergência não alterava o comportamento em produção, mas tornava ambígua uma regra competitiva protegida e poderia orientar incorretamente uma manutenção futura.

### Decisão

Formalizar como regra canônica do Bolão Brasileirão 2026 que cada palpite fecha 30 minutos antes do horário de início da respectiva partida.

A v6.18.1 alinha as fontes oficiais a esse comportamento existente. Não modifica `lockMinutesBefore`, funções do Supabase, validações de escrita, palpites armazenados ou qualquer prazo operacional.

### Consequências

- documentação, governança e interface passam a descrever o mesmo prazo;
- mudanças futuras no intervalo de fechamento continuam sendo de risco alto e exigem tarefa específica, critérios de aceite e testes;
- a entrega não altera pontuação, resultados, Ranking, Supabase, RLS, autenticação, sincronização ou produção;
- testes automatizados diretos do fechamento permanecem como entrega posterior independente.

## DEC-2026-014 — Isolamento do Ranking provisório

- Data: 2026-08-11
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

Durante uma rodada em aberto, o Ranking oficial considera somente partidas encerradas. A experiência desejada é mostrar como ficaria a classificação se os jogos terminassem no placar disponível, inclusive entre partidas e diante de jogos adiados, sem transformar pontos temporários em dados oficiais nem revelar palpites ainda protegidos.

### Decisão

Criar uma projeção agregada e transitória, acessível por um modal compartilhado entre Home e Ranking. Jogos encerrados permanecem consolidados; jogos ao vivo e suspensos com placar válido geram pontos provisórios; jogos futuros e adiados sem placar contribuem com zero temporário; cancelados não pontuam.

O cálculo ocorre no Supabase e retorna somente totais por participante. Palpites individuais continuam protegidos. A projeção não é persistida e não substitui nem alimenta o Ranking oficial, Estatísticas, Destaques, histórico de movimentação, resumos compartilháveis, checkpoints ou snapshots competitivos.

### Consequências

- a interface deve distinguir explicitamente projeção e classificação oficial;
- execução anônima da RPC permanece proibida;
- alterações de placar podem mudar posição e pontos a cada atualização;
- partidas adiadas não escondem o acesso, mas aparecem como pendentes sem pontuação quando não possuem placar;
- rollback não exige restauração de dados, pois nenhum ponto provisório é gravado;
- qualquer uso futuro da projeção por módulos oficiais exige nova decisão e tarefa de risco alto.

## DEC-2026-015 — Separação entre disponibilidade e atualidade esportiva

- Data: 2026-08-16
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A fonte esportiva permaneceu acessível e as sincronizações terminaram com sucesso, mas partidas já iniciadas continuaram como agendadas e sem placar. Assim, disponibilidade técnica isolada não demonstrava que o conteúdo estava atual.

### Decisão

O diagnóstico passa a apresentar separadamente a disponibilidade inferida da API e a atualidade dos jogos armazenados. Uma partida ainda agendada 30 minutos após o início gera alerta administrativo, sem alterar automaticamente dados competitivos.

Uma eventual contingência continua manual: o resultado deve ser confirmado em duas fontes independentes, aplicado somente por IDs e precondições explícitas, em transação revisada, com snapshots, histórico e verificação posterior. Não será integrada uma segunda provedora automática nesta entrega.

### Consequências

- uma resposta bem-sucedida da API não produz mais, sozinha, a mensagem de que todos os dados estão atuais;
- o alerta não presume placar, encerramento ou pontuação;
- banco, RLS, regras 10/5/3/1 e fechamento dos palpites permanecem inalterados;
- qualquer automação de fallback exige decisão e escopo próprios.

## DEC-2026-016 — Migração controlada da fonte de dados esportivos

- Data: 2026-08-24
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A fonte esportiva atual não entrega toda a minutagem ao vivo desejada. A
API-Football apresentou viabilidade técnica inicial e uma oferta potencialmente
mais completa, mas a troca afeta dados sensíveis da competição e precisa ser
validada sem comprometer jogos, palpites, pontuação ou histórico.

### Decisão

- manter somente uma fonte externa oficial por vez;
- usar a segunda API apenas em sombra, sem escrita no estado competitivo;
- preservar `public.jogos.id_jogo` e adicionar identificadores do novo
  fornecedor, se aprovados, como campos auxiliares;
- não combinar campos de fornecedores diferentes na visão oficial;
- observar uma a duas rodadas antes do corte e uma a duas depois dele;
- manter a API anterior disponível durante a estabilização para rollback;
- tratar a API-Football como candidata, condicionando a adoção definitiva às
  evidências e a uma aprovação humana específica;
- usar
  [`docs/architecture/MIGRACAO_API_ESPORTIVA.md`](../architecture/MIGRACAO_API_ESPORTIVA.md)
  como plano canônico e registro do estado da migração.

### Consequências

- mudanças futuras de banco, integração, configuração ou produção são de alto
  risco e exigem tarefas e aprovações próprias;
- o modelo de transição deve ser aditivo, observável e reversível;
- a manutenção temporária de duas assinaturas é aceitável, sem tornar a solução
  permanentemente híbrida;
- este registro não autoriza contratação, implementação, deploy ou corte.

## DEC-2026-017 — Contrato normalizado antes da fundação no banco

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A observação integral de uma partida real da API-Football confirmou estado,
minutagem, acréscimos e placar, mas revelou que eventos embutidos podem ficar
temporariamente vazios ou incompletos. Além disso, a integração atual usa o ID
do fornecedor como `id_jogo`, acoplamento que não pode ser repetido na migração.

### Decisão

- adotar o contrato v1 definido em
  [`docs/architecture/CONTRATO_FONTE_ESPORTIVA.md`](../architecture/CONTRATO_FONTE_ESPORTIVA.md);
- tratar estado, relógio e placar como dados competitivos normalizados e eventos
  como informação auxiliar não destrutiva;
- bloquear escrita para envelopes inválidos, estados desconhecidos,
  identificações ambíguas e resultados finais incoerentes;
- implementar primeiro um adaptador puro com fixtures sanitizadas e testes;
- manter Supabase, Functions e fonte oficial inalterados até a validação desse
  adaptador.

### Consequências

- a fundação no banco passa a ocorrer depois do adaptador puro, não antes;
- fornecedores ficam isolados atrás do mesmo contrato interno;
- eventos ausentes não apagam informação previamente observada e nunca
  reconstruem o placar oficial;
- mudanças incompatíveis no contrato exigem nova versão e aprovação;
- esta decisão não autoriza implementação, migração, deploy ou corte.

## DEC-2026-018 — Tabelas de sombra em `public` com exposição controlada

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: proposta ainda não confirmada em DEC-2026-016
- Impacto: alto

### Contexto

A auditoria da fundação confirmou que o backend atual usa a Data API com
`service_role`, enquanto o schema `private` existente não concede `USAGE`
nem a esse papel. Colocar as fotografias de transição em `private` exigiria uma
RPC privilegiada ou mudança arquitetural adicional antes da coleta em sombra.

### Decisão

- manter em `public` as três tabelas de transição;
- habilitar RLS sem políticas para `anon` ou `authenticated`;
- revogar privilégios automáticos de `PUBLIC`, `anon`, `authenticated` e
  `service_role`;
- conceder novamente ao `service_role` somente `SELECT`, `INSERT` e
  `UPDATE`, além do uso estritamente necessário das sequências;
- não criar funções privilegiadas, políticas públicas ou uma tabela separada de
  divergências nesta fase.

### Consequências

- a futura Function de sombra poderá persistir fotografias normalizadas pela
  mesma fronteira server-side já usada pelo projeto;
- navegador e usuários autenticados não terão acesso direto às tabelas;
- exclusão e retenção continuam bloqueadas até uma decisão própria;
- qualquer ampliação de privilégios exige nova revisão de segurança;
- a aplicação da migração foi autorizada e concluída em 2026-08-25;
- a fundação aplicada não autoriza o início da coleta em sombra.

## DEC-2026-019 — Primeiro recorte de sombra manual e unitário

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A fundação no banco está aplicada, mas iniciar uma rodada automatizada antes de
validar credencial, Function, normalização e persistência aumentaria o risco
operacional. O primeiro ensaio precisa produzir evidência real com consumo de
cota previsível e sem qualquer autoridade competitiva.

### Decisão

- implementar uma Function acionada somente por administrador;
- receber um jogo interno e uma fixture da API-Football por execução;
- limitar o recorte a uma chamada externa e duas fotografias normalizadas;
- usar `public.jogos` apenas como referência de leitura da fonte oficial;
- gravar somente nas tabelas de transição, sem payload bruto;
- manter agenda automática, classificação e mapeamentos auxiliares fora deste
  primeiro recorte.

### Consequências

- a chave da API-Football será necessária apenas no ambiente protegido da
  Function e sua configuração continua sujeita a portão operacional;
- a Fase 4 permanece aberta até uma prova real publicada e revisada;
- a coleta de uma ou duas rodadas só poderá ser planejada depois desse ensaio;
- nenhuma tela, palpite, pontuação, relógio ou fonte oficial é alterada.

## DEC-2026-020 — Fase 5 dividida entre validação operacional e sombra de rodada

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: detalhamento pendente da Fase 5 em DEC-2026-016
- Impacto: alto na futura implementação; documental nesta decisão

### Contexto

As provas unitárias da Fase 4 foram concluídas e uma assinatura Pro da
API-Football foi contratada por três meses. Antes de automatizar uma rodada, era
necessário confirmar que o acesso pago removia as restrições do plano gratuito,
que a temporada completa e a classificação podiam ser consultadas e que a cota
comportava uma observação recorrente sem chamadas por jogo.

### Decisão

- dividir a sombra pré-corte em Fase 5A, de validação do acesso e desenho
  operacional, e Fase 5B, de reconciliação e observação de rodada completa;
- considerar a Fase 5A concluída após confirmar temporada, 38 rodadas, 380
  fixtures, rodada com dez jogos, consulta por data, fixture unitária,
  classificação com vinte posições e os limites do plano Pro;
- na futura Fase 5B, consultar todos os jogos da data em uma única chamada por
  ciclo, com frequência de um minuto apenas durante a janela ativa;
- reservar 20% da cota diária e 10% do limite por minuto, interrompendo a sombra
  com diagnóstico se essas reservas ou as demais condições de segurança forem
  atingidas;
- executar uma rodada obrigatória e exigir a segunda somente se a primeira
  deixar cobertura incompleta, divergência material ou marco relevante sem
  observação;
- manter classificação dentro da sombra e preservar integralmente a autoridade
  exclusiva da football-data.org antes do corte.

### Consequências

- o bloqueio comercial para enumerar a temporada foi removido;
- a próxima tarefa deve reconciliar identidades e implementar a coleta de rodada
  conforme plano técnico próprio;
- assinatura, credencial e evidências desta fase não autorizam agendamento,
  preenchimento de IDs auxiliares, escrita competitiva ou troca de fornecedor;
- uma segunda rodada deixa de ser automática, mas continua obrigatória quando a
  primeira não produzir evidência suficiente para o portão de corte.

## DEC-2026-021 — Reconciliação determinística com tolerância de trinta minutos

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: tolerância pendente em DEC-2026-016
- Impacto: alto na futura gravação; somente leitura nesta execução

### Contexto

A Fase 5B exige relacionar os IDs da API-Football aos 380 jogos canônicos sem
transformar o fornecedor em identidade interna. Diferenças nominais conhecidas
e agendas futuras provisórias não podem provocar aproximação vaga, remapeamento
silencioso ou escrita parcial não revisada.

### Decisão

- exigir temporada, rodada, mandante e visitante na direção correta;
- normalizar acentos e usar somente aliases de clubes explícitos e testados;
- aceitar horário com diferença máxima de trinta minutos;
- exigir exatamente um candidato e bloquear duplicidade, ambiguidade, inversão,
  conflito existente ou horário fora da tolerância;
- executar primeiro uma reconciliação seca, sem `INSERT`, `UPDATE`, `UPSERT`,
  RPC, DDL ou persistência do payload bruto;
- vincular a evidência aceita a um hash determinístico dos mapeamentos.

### Consequências

- a execução real normalizou 380 fixtures e aceitou 255 correspondências, todas
  com horário idêntico ao canônico;
- 125 jogos permaneceram bloqueados somente por divergência de agenda, sem
  alterar seus campos auxiliares;
- a rodada 24 ficou integralmente reconciliada e apta ao próximo portão;
- gravar os 255 mapeamentos ou aguardar convergência dos 125 exige decisão e
  tarefa de dados próprias;
- nenhuma escrita ocorreu em jogos, tabelas de transição ou estado competitivo.

## DEC-2026-022 — Gravação parcial, atômica e auditável dos mapeamentos aceitos

- Data: 2026-08-25
- Status: aceita e aplicada
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A reconciliação seca da Fase 5B.1 aceitou 255 correspondências inequívocas com
horário idêntico e bloqueou 125 jogos por divergência de agenda. A observação da
rodada reconciliada depende dos identificadores auxiliares, mas aceitar os jogos
bloqueados ou executar atualizações parciais sem precondições comprometeria a
rastreabilidade da transição.

### Decisão

- materializar somente os 255 mapeamentos vinculados ao hash aprovado;
- exigir os quatro campos auxiliares nulos nos 380 jogos antes da gravação;
- executar validação, bloqueio, atualização, pós-condições e auditoria na mesma
  transação;
- preservar nulos os 125 casos bloqueados;
- comparar o estado competitivo completo de `public.jogos`, excluídos somente
  os quatro campos autorizados, antes e depois da atualização;
- preparar rollback operacional separado, condicionado à auditoria original e
  à ausência de divergência posterior;
- manter a aplicação remota sujeita a autorização humana específica.

### Consequências

- `id_jogo`, horários, resultados, estados e demais dados competitivos não são
  alterados pela migração preparada;
- a auditoria usa `public.transicao_api_execucoes` com tipo explícito em
  `detalhes`, sem criar nova tabela ou ampliar exposição;
- qualquer campo auxiliar previamente preenchido, hash diferente, ID ausente,
  duplicidade ou contagem divergente aborta a transação inteira;
- os artefatos locais não autorizam `db push`, escrita remota, coleta de rodada,
  corte, deploy ou publicação Git.

### Evidência de aplicação

Em 2026-08-25, após autorização humana específica, a migração foi aplicada no
Supabase e registrada como `20260825050228`. A verificação posterior confirmou
255 jogos completamente mapeados, 125 completamente nulos, zero linhas
parciais, hash idêntico ao aprovado e igualdade entre os hashes competitivos
anterior e posterior. A aplicação não autorizou coleta, corte, deploy ou
publicação Git.

## DEC-2026-023 — Núcleo de rodada inativo antes da ativação operacional

- Data: 2026-08-25
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A Fase 5B.2 deixou uma base integralmente mapeada para observar uma rodada, mas
adicionar imediatamente um cron ao deploy poderia iniciar chamadas e escritas de
transição sem que a rodada e sua janela fossem confirmadas em preflight.

### Decisão

- separar a Fase 5B.3 em núcleo técnico 5B.3A e ativação operacional 5B.3B;
- implementar e testar na 5B.3A janela, cadência, orçamento, normalização em
  lote, reconciliação exata, classificação e persistência isolada;
- usar `America/Sao_Paulo` como fuso explícito da consulta por data;
- não criar Function pública, cron ou configuração capaz de iniciar a coleta;
- manter qualquer seleção de rodada, deploy e chamada real sujeitos a preflight
  e autorização próprios.

### Consequências

- o código pode ser revisado sem consumo de cota ou mutação remota;
- as tabelas competitivas e o cache oficial permanecem somente leitura;
- a 5B.3B deverá escolher uma rodada futura integralmente mapeada e acrescentar
  o acionamento protegido sem alterar o núcleo aprovado;
- a fonte oficial continua sendo exclusivamente a football-data.org.

## DEC-2026-024 — Ativação fail-closed da sombra da rodada 25

- Data: 2026-08-25
- Status: aceita e aplicada
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

O preflight somente leitura identificou a rodada 25, entre 29 e 31 de agosto,
como a próxima rodada futura com dez jogos e dez mapeamentos completos. Publicar
um cron sem bloqueio operacional poderia iniciar consumo e persistência no mesmo
deploy do código.

### Decisão

- preparar o cron de um minuto com bloqueio por ativação, campanha, rodada e
  lista explícita de datas;
- manter a configuração ausente ou diferente de `true` como estado inerte;
- criar chave opcional e única de idempotência por campanha, data e minuto;
- revalidar identidade, competição, temporada, rodada e agenda antes de gravar;
- exigir classificação oficial de vinte clubes atualizada há no máximo uma hora;
- manter aplicação da migração, deploy, variáveis e início da coleta sujeitos a
  autorizações próprias.

### Consequências

- Deploy Preview não inicia coleta automaticamente;
- ciclos duplicados são bloqueados antes de chamar a API-Football;
- nenhuma permissão é concedida a `anon` ou `authenticated`;
- os 125 mapeamentos bloqueados e todo o estado competitivo permanecem intactos;
- a 5B.3B.2 só começa depois de preflight final e ativação humana explícita.

### Evidência de aplicação

Em 2026-08-25, após autorização humana específica, a migração de idempotência
foi aplicada no Supabase e registrada como `20260825060519`. A validação
posterior confirmou coluna opcional, restrição de formato, índice único parcial
válido, RLS preservada, ausência de privilégios públicos e manutenção dos
privilégios mínimos do `service_role`. As três execuções anteriores permaneceram
com chave nula; as contagens de sombra continuaram em três execuções, quatro
fotografias de jogos e nenhuma classificação. Os 255 mapeamentos completos e os
125 integralmente nulos foram preservados. A aplicação não configurou a Netlify
nem iniciou coleta.

## DEC-2026-025 — Metadados opcionais na fotografia de jogos em sombra

- Data: 2026-08-25
- Status: aceita e aplicada
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

As fotografias de transição já cobriam identidade, agenda, estado, relógio e
placares, mas não preservavam local, cidade, escudos ou códigos de três letras
disponíveis na resposta de fixtures. Ativar a rodada sem esses campos perderia
a oportunidade de avaliar metadados usados na apresentação, embora eles não
tenham autoridade competitiva.

### Decisão

- acrescentar seis colunas opcionais somente a `transicao_api_jogos`;
- observar nome e cidade do local, escudos e códigos dos dois times sem chamadas
  adicionais;
- incluir esses valores no hash auditável de cada fotografia;
- não invalidar a fotografia competitiva quando estiverem ausentes ou
  divergentes;
- não promover valores para `public.jogos` nem inferir cidade ou código ausente;
- manter apelidos, nomes de exibição e siglas canônicas sob autoridade do Bolão;
- avaliar um catálogo canônico de clubes apenas em tarefa futura, antes do
  corte, se sua necessidade for confirmada.

### Consequências

- a rodada 25 poderá produzir evidência de identidade visual e local sem elevar
  o consumo da API-Football;
- linhas antigas permanecem válidas com as novas colunas nulas;
- `id_jogo`, horários, resultados, palpites, pontuação, classificação oficial e
  demais dados competitivos permanecem inalterados;
- RLS e privilégios existentes não são ampliados;
- aplicação remota, publicação, simulação e ativação continuam sujeitas a
  autorizações independentes.

### Evidência de aplicação

Em 2026-08-25, a migração foi aplicada pelo conector oficial do Supabase e
registrada remotamente como `20260825151356`. A validação confirmou seis colunas
anuláveis e comentadas, RLS ativa, nenhum privilégio para `PUBLIC`, `anon` ou
`authenticated` e somente `SELECT`, `INSERT` e `UPDATE` para `service_role`.

O hash integral de `public.jogos` permaneceu
`f781125f96ae8c79bc5adf6e4621d88b`; os 380 jogos, 255 mapeamentos completos,
125 jogos integralmente nulos e as contagens de três execuções, quatro
fotografias e nenhuma classificação foram preservados. Nenhum dos novos campos
foi preenchido e nenhuma coleta foi iniciada.

Esta foi a segunda ocorrência em que o conector gerou uma versão remota distinta
do timestamp do arquivo já publicado. O workflow foi reforçado para impedir
novo encerramento com histórico divergente.

### Bloqueio mecânico após a terceira ocorrência

Em 2026-09-01, a fundação de eventos foi registrada remotamente como
`20260901161645`, embora o arquivo integrado ainda usasse `20260901120000`. A
causa foi novamente aplicar pelo conector depois do merge: o conector gera uma
nova versão e não preserva o timestamp local.

Além de renomear o artefato para
`20260901161645_add_api_football_shadow_events.sql`, o projeto passa a manter
`supabase/migration-history.json` e a executar
`check:supabase-migration-history` na suíte obrigatória. O check exige
correspondência exata entre arquivos e registro e rejeita migrations ainda não
reconciliadas como aplicadas. Aplicações pelo conector devem ocorrer enquanto o
PR estiver em Draft; indisponibilidade da CLI ou da consulta remota passa a ser
um bloqueio, não uma justificativa para aplicar depois do merge.

## DEC-2026-026 — Agenda canônica distingue horário confirmado de data provisória

- Data: 2026-08-25
- Status: aceita; implementação local em revisão
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A consulta autenticada à football-data.org confirmou que os 125 horários
divergentes da reconciliação eram idênticos aos armazenados no Supabase. A
comparação com API-Football, CBF e ge separou um erro histórico de horário,
quatro adiamentos sem nova data e 120 datas-base futuras sem detalhamento
oficial. Portanto, a ingestão não apresentou conversão incorreta de fuso; o
modelo tratava instantes provisórios como se fossem horários confirmados.

### Decisão

- preservar `id_jogo`, resultados, palpites, pontuação e demais dados competitivos;
- corrigir somente o início de Remo x Palmeiras (`554887`) para 10/05 às 16h de Brasília;
- classificar os quatro jogos adiados da rodada 21 como `adiado_sem_data`;
- classificar os 120 jogos das rodadas 27 a 38 como `provisorio`;
- manter uma trilha append-only e sem payload bruto das evidências de agenda;
- impedir que a football-data.org sobrescreva um horário confirmado pela CBF;
- manter os 125 mapeamentos da API-Football fora desta gravação, sujeitos a
  reconciliação e aprovação próprias.

### Consequências

- `inicio` continua existindo para compatibilidade, mas passa a ter qualificação semântica;
- a migration valida o hash competitivo registrado na Fase 5B.2, usa bloqueio
  transacional, pós-condições e rollback condicionado;
- após o primeiro ensaio seguro bloquear uma fotografia competitiva histórica
  que havia evoluído por sincronizações normais, a pré-condição foi corrigida
  para validar o hash imutável dos 255 mapeamentos e comparar o estado
  competitivo vigente imediatamente antes e depois da própria transação;
- uma nova data de provedor para jogo adiado volta como provisória até confirmação;
- aplicação remota, deploy e preenchimento dos 125 IDs continuam não autorizados.
- a aplicação remota foi registrada como `20260825202000`; o arquivo local deve
  usar a mesma versão, e o índice recomendado para a chave estrangeira das
  observações permanece em migration própria e reversível.

## DEC-2026-027 — Escudos novos exigem auditoria antes da promoção visual

- Data: 2026-08-29
- Status: aceita; implementação local em revisão
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: médio

### Contexto

A API-Football fornece URLs de escudos com possíveis diferenças de arquivo,
dimensão, proporção, transparência e margem interna. A coleta da rodada 25 já
preserva essas URLs em `transicao_api_jogos`, enquanto o aplicativo mantém os
escudos atuais e usa contêineres proporcionais com fallback.

### Decisão

- reutilizar as fotografias existentes, sem criar outra tabela sombra;
- consolidar a evidência por ID do clube na API-Football;
- rejeitar URLs inseguras, ausentes, inconsistentes ou tecnicamente inválidas;
- aprovar automaticamente somente conteúdo binariamente idêntico ao canônico;
- exigir revisão visual humana para qualquer arquivo diferente;
- impedir promoção automática para `public.jogos` ou para a interface.

### Consequências

- a campanha corrente não muda de comportamento e não faz chamadas extras;
- a auditoria pode ser repetida sobre exportações controladas e gera relatório
  JSON e Markdown;
- catálogo canônico, armazenamento próprio e troca da origem visual permanecem
  sujeitos a tarefas e aprovações separadas;
- dados competitivos, nomes, apelidos e siglas continuam preservados.

## DEC-2026-028 — Progresso administrativo limitado à rodada atual

- Data: 2026-08-29
- Status: aceita; implementação local em revisão
- Responsáveis: manutenção do projeto
- Substitui: consulta histórica irrestrita de `progresso_palpites_adm`
- Impacto: alto

### Contexto

O painel administrativo exibiu Ana Flávia como `0/10` na rodada 25 apesar de
os dez palpites estarem gravados e visíveis na view administrativa. A view
alcançou 1.051 linhas, ultrapassando o limite de 1.000 registros de uma resposta
da Data API. Como o navegador carregava todo o histórico sem filtro, os
registros mais recentes podiam ficar fora do recorte recebido.

### Decisão

- consultar primeiro os jogos e determinar a rodada corrente;
- enviar à view administrativa somente os dez `id_jogo` dessa rodada;
- não aumentar o limite global nem paginar histórico desnecessário;
- preservar a view, RLS, palpites, placares e regras de fechamento;
- cobrir por teste um histórico superior a mil linhas.

### Consequências

- o indicador administrativo deixa de depender do tamanho do histórico;
- a consulta transfere apenas os registros necessários à tela atual;
- nenhuma escrita, migration ou correção de dados é necessária;
- publicação e deploy permanecem sujeitos a autorizações próprias.

## DEC-2026-029 — Meu Time combina comentário editorial e progresso explícito

- Data: 2026-08-29
- Status: aceita; implementação local em revisão
- Responsáveis: manutenção do projeto
- Substitui: timeline restrita a vitórias e placares exatos
- Impacto: médio

### Contexto

Os cards **Momentos com o seu time** e **Marcos do Meu Time** podiam permanecer
vazios mesmo quando o participante acompanhava e palpitava nos jogos do clube.
A timeline também repetia resultados já disponíveis na Tela de Jogos.

### Decisão

- preservar o título **Momentos com o seu time**;
- apresentar um único comentário curto, positivo e bem-humorado, escolhido por
  regras determinísticas e sem IA ou chamada externa;
- alternar frases equivalentes pela rodada para reduzir repetição;
- mostrar todos os marcos desde o início, com estado e progresso explícitos;
- acrescentar o marco de participação **Primeiro capítulo**;
- recalcular a experiência pelo time favorito atual e pelos dados históricos já
  carregados, sem persistir novos eventos.

### Consequências

- participantes sem acertos passam a receber conteúdo útil e não depreciativo;
- conquistas mantêm seus critérios, mas deixam de parecer inativas;
- nenhuma tabela, API, pontuação, palpite ou resultado é alterado;
- a mudança permanece inteiramente reversível no código da interface.

## DEC-2026-030 — Fechamento da sombra usa marcos permanentes e recuperação terminal

- Data: 2026-08-30
- Status: aceita e aplicada
- Responsáveis: manutenção do projeto
- Substitui: limite terminal rígido e inferência de marcos pelas vinte execuções mais recentes
- Impacto: alto

### Contexto

Na primeira data real da rodada 25, a coleta terminou com Vasco x Cruzeiro ainda
ao vivo. A última fotografia registrou API-Football 3 x 0 em 90+2 e fonte
oficial 2 x 0; o resultado posterior foi 3 x 1. O limite de 120 minutos após o
último início impediu o ciclo terminal. A janela de vinte execuções usada para
falhas também esquecia o marco `inicio`, provocando novas coletas de
classificação aproximadamente a cada 21 minutos.

### Decisão

- consultar a existência de `inicio` e `fim` diretamente no histórico da
  campanha e da data;
- manter as vinte execuções recentes somente para contar falhas consecutivas;
- permitir um ciclo terminal sem prazo rígido quando todos os jogos canônicos
  da data estiverem encerrados e o marco `fim` ainda não existir;
- recuperar a data autorizada anterior que esteja terminal e sem marco `fim`;
- retomar a data corrente no ciclo seguinte;
- preservar idempotência por campanha, data e minuto e todas as barreiras de
  cota, identidade, agenda e persistência isolada.

### Consequências e evidência

- o PR #170 implementou e testou os cenários de prazo excedido, memória do
  marco e recuperação posterior;
- a execução 289 recuperou 29 de agosto com três resultados finais concordantes
  e registrou exatamente um marco `fim`;
- a execução seguinte voltou aos seis jogos de 30 de agosto;
- nenhuma tabela competitiva, variável ou estrutura do Supabase foi alterada.

## DEC-2026-031 — Eventos da API-Football terão sombra abrangente e extensível

- Data: 2026-08-30
- Status: aceita para planejamento; implementação pendente
- Responsáveis: manutenção do projeto
- Substitui: não se aplica
- Impacto: alto

### Contexto

A coleta atual registra o minuto observado da partida, mas não persiste o minuto
do gol nem os demais eventos normalizados pelo adaptador. Restringir a futura
tabela apenas a gols exigiria novas migrações para cartões, substituições, VAR
ou tipos acrescentados pelo fornecedor.

### Decisão

- planejar `transicao_api_eventos` para todos os tipos de evento retornados;
- vincular cada linha à execução, ao jogo canônico e aos identificadores do
  fornecedor;
- preservar minuto, acréscimos, equipe, jogador, participante relacionado,
  tipo, detalhe, comentário e payload original sanitizado e limitado;
- manter campos originais mesmo para tipos desconhecidos e normalização
  opcional para categorias conhecidas;
- usar chave estável, hash e estado observacional para idempotência, correções e
  desaparecimentos sem apagar histórico;
- validar retenção e condições de uso antes de persistir payload original;
- reprocessar controladamente a rodada 25 somente após o relatório consolidado.

### Consequências

- a campanha atual não muda durante a rodada 25;
- nenhuma interface ou tabela competitiva passa a consumir eventos nesta fase;
- migração, código, aplicação remota e reprocessamento exigem plano e
  autorizações separados;
- tipos futuros podem ser preservados sem bloquear a coleta.

### Implementação fundacional aprovada em 2026-09-01

- separar a observação em `transicao_api_eventos_lotes` e
  `transicao_api_eventos`, preservando explicitamente listas vazias e ausentes;
- usar persistência append-only e uma RPC transacional `security invoker`,
  executável apenas pelo `service_role`;
- manter tipo, detalhe e comentário originais e classificar opcionalmente gol,
  cartão, substituição, VAR ou desconhecido;
- não persistir o payload integral do fornecedor até validação específica de
  retenção e direitos;
- manter aplicação no Supabase, integração do coletor e reprocessamento da
  rodada 25 sujeitos a autorizações humanas separadas.

### Integração inativa aprovada em 2026-09-01

- o adaptador distingue eventos disponíveis, vazios e indisponíveis por jogo;
- o coletor persiste um lote por jogo pela RPC transacional já protegida;
- os eventos embutidos em `/fixtures` não consomem chamadas adicionais;
- hashes de conteúdo ordenados tornam o hash da lista independente da ordem;
- a chave lógica diagnóstica não depende do minuto ou detalhe mutáveis e nunca
  promove correções automaticamente;
- falha da RPC marca a execução como malsucedida, sem escrita competitiva;
- campanha, reprocessamento e consumo pelo aplicativo permanecem desabilitados.

### Preparação do reprocessamento aprovada em 2026-09-01

- a simulação histórica deverá abranger os 255 jogos inequivocamente mapeados;
- a resposta de temporada será usada apenas como índice; como a prova real
  confirmou ausência de eventos nesse envelope, o detalhe será consultado por
  fixture aceita e produzirá manifesto sanitizado, local e não versionado;
- os dez jogos da rodada 25 permanecem como único piloto de persistência;
- os outros 245 jogos poderão formar um backfill 5B.4D separado depois da
  validação do piloto;
- os 125 jogos sem mapeamento permanecem excluídos e integralmente nulos;
- o modo de escrita do utilitário fica indisponível até simulação real, revisão
  do hash e nova autorização humana.
- após a simulação aceita, o caminho de escrita foi preparado com confirmação
  textual, hash obrigatório, bloqueio de lote preexistente, execução por data e
  RPC atômica por jogo;
- após o merge do PR #176, a aplicação autorizada criou três execuções, dez
  lotes e 177 eventos com o hash aprovado; todos os lotes ficaram válidos e não
  houve duplicidade, fotografia ou classificação adicional;
- os hashes de `public.jogos` e `public.palpites` permaneceram respectivamente
  `05aeccf93d78b3165a91cf269862f16e` e
  `11c78e365989bab5dd2841e96f7bba8e`; 255 mapeamentos completos e 125 nulos,
  RLS e privilégios restritos foram preservados;
- os artefatos temporários foram removidos depois da auditoria; o backfill dos
  outros 245 jogos permanece como Fase 5B.4D independente e não autorizada.

## DEC-2026-032 — Rodada 25 conclui a sombra pré-corte sem autorizar o corte

- Data: 2026-08-31
- Status: aceita
- Responsáveis: manutenção do projeto
- Substitui: veredicto pendente da Fase 5B.3B.2
- Impacto: alto na decisão futura; somente documental nesta aplicação

### Contexto

A campanha `5b3-round-25` observou os dez jogos entre 29 e 31 de agosto. Dois
defeitos operacionais foram encontrados antes do corte e corrigidos pelos PRs
#169 e #170. A recuperação terminal recompôs a fotografia final de 29 de agosto
e os dias seguintes exercitaram os marcos permanentes até Remo 2 x 3 Coritiba.

### Decisão

- considerar a Fase 5B concluída com uma rodada completa de evidência;
- não exigir segunda rodada com o mesmo contrato, pois os dez jogos terminaram
  válidos e concordantes e as lacunas encontradas foram corrigidas;
- preservar 255 mapeamentos completos, 125 jogos integralmente nulos e nenhum
  mapeamento parcial;
- preservar toda a auditoria e desativar a campanha somente em portão
  operacional autorizado;
- manter o corte, a configuração da fonte e o deploy bloqueados até plano da
  Fase 6 com rollback testado;
- tratar eventos e auditoria visual dos escudos em tarefas separadas.

### Evidência

- 846 execuções, sem falhas, execuções abertas ou chaves duplicadas;
- 8.258 fotografias de jogos, dez jogos, dois fornecedores, zero linha inválida
  e zero erro de normalização;
- dez estados finais e dez placares finais concordantes;
- diferença de agenda máxima igual a zero minuto;
- marco `fim` único para cada data depois da correção;
- cota final em 7.486 de 7.500 chamadas;
- escudos e locais presentes nas dez observações finais; códigos de três
  letras ausentes, mas opcionais e sem autoridade sobre a sigla canônica.

### Consequências

- há evidência suficiente para planejar o próximo portão;
- nenhuma fonte foi trocada e a football-data.org permanece oficial;
- nenhuma variável do Netlify, tabela, dado competitivo ou versão foi alterado
  por esta decisão documental;
- uma nova sombra somente será necessária se o contrato mudar ou a extensão de
  eventos exigir evidência operacional própria.

## DEC-2026-033 — Corte adota seleção única, explícita e reversível por fornecedor

- Data: 2026-09-01
- Status: aceita e implementada como fundação inativa
- Responsáveis: manutenção do projeto
- Impacto: alto; ativação permanece bloqueada

### Contexto

A sombra pré-corte foi concluída, mas as Functions oficiais ainda estavam
diretamente acopladas à football-data.org.

### Decisão

- selecionar jogos e classificação pela variável server-side
  `SPORTS_DATA_OFFICIAL_PROVIDER`;
- manter `football-data.org` como padrão seguro;
- usar namespace de cache por fornecedor;
- gravar a API-Football somente pelo `id_jogo` canônico após validação
  integral dos mapeamentos.

### Proteções e limite

Valor desconhecido, mapeamento incompleto, conflito de identidade, fixture
ausente, estado desconhecido ou reserva de cota atingida interrompem a
operação. A integração antiga permanece disponível para rollback integral.
Nenhuma variável, deploy, fonte oficial ou dado remoto foi alterado. Ensaio,
preflight, corte e estabilização exigem portões e autorizações próprios.

## DEC-2026-034 — Ensaio de corte deve ser somente leitura e provar rollback integral

- Data: 2026-09-01
- Status: aceita e implementada localmente
- Responsáveis: manutenção do projeto
- Impacto: alto; execução remota e corte permanecem bloqueados

### Contexto

A fundação 6A criou a seleção reversível, mas faltava exercitar as duas fontes
pelo mesmo contrato e provar que o retorno à fonte anterior não produz estado
híbrido nem mutação competitiva.

### Decisão

- separar o planejamento de atualizações da persistência da API-Football;
- expor endpoint administrativo com método e confirmação fortes;
- consultar rodada e classificação nas duas fontes;
- validar dez jogos, dez mapeamentos, vinte equipes e reservas de cota;
- comparar hashes competitivos antes e depois;
- simular em memória a sequência integral de ativação e rollback.

### Consequências e limites

O ensaio não possui operações de escrita no Supabase e não altera configuração,
cache, fonte oficial ou Netlify. A football-data.org permanece oficial. A
implementação local não substitui a execução real do ensaio, que exige
autorização operacional separada, assim como preflight, deploy e corte.

## DEC-2026-035 — Ensaio 6B deve ser acionado pela sessão encapsulada da Área ADM

- Data: 2026-09-01
- Status: aceita e implementada localmente
- Responsáveis: manutenção do projeto
- Impacto: médio; não autoriza execução nem corte

### Contexto

O endpoint 6B foi publicado com autenticação obrigatória, mas não havia um fluxo
de operador no app. Executá-lo externamente exigiria extrair o JWT do navegador,
contrariando a proteção de credenciais adotada pelo projeto.

### Decisão

- adicionar o acionador à Central de Diagnóstico da Área ADM;
- obter a sessão pelo cliente Supabase já ativo e transmitir o JWT apenas ao
  endpoint do próprio app;
- exigir rodada válida e confirmação humana;
- apresentar somente o relatório sanitizado, sem token ou payload bruto;
- reprovar visualmente o portão se cobertura, hashes, zero escrita ou rollback
  não atenderem ao contrato.

### Consequências

O ensaio passa a ser operacionalizável sem exposição de credenciais. A entrega
do acionador não executa o ensaio, não altera o Supabase ou o Netlify e não muda
a football-data.org como fonte oficial.

## DEC-2026-036 — Ensaio real 6B aprova equivalência competitiva da rodada 25

- Data: 2026-09-01
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto na decisão futura; somente documental nesta aplicação

### Contexto

O ensaio protegido da Fase 6B foi executado pela Área ADM para a rodada 25. O
relatório apresentou dez jogos canônicos, dez mapeamentos, dez partidas em cada
fornecedor, vinte clubes em cada classificação, dez mudanças propostas, nenhum
reparo e zero escrita. Os hashes competitivos permaneceram preservados e o
rollback integral foi aprovado.

Uma consulta posterior, estritamente somente leitura, comparou os jogos
canônicos com as fotografias mais recentes da API-Football. Horários, status e
placares coincidiram nos dez jogos. Houve diferença em minuto final e
acréscimos nos dez jogos, em ambos os escudos dos dez jogos e no nome ou
preenchimento do local em seis jogos.

### Decisão

- considerar a execução real da Fase 6B tecnicamente aprovada;
- interpretar `proposedChanges = 10` como dez jogos com ao menos uma diferença,
  e não como dez correções competitivas;
- reconhecer equivalência integral de identidade, agenda, status e resultado
  na rodada ensaiada;
- classificar relógio final, acréscimos, locais e escudos como diferenças
  operacionais, visuais ou de metadados a serem tratadas explicitamente;
- avançar para o planejamento e preflight da Fase 6C sem autorizar o corte.

### Consequências e limites

A decisão não promove nenhum campo, não altera código, versão, Supabase,
Netlify, fonte oficial, palpites ou pontuação. A football-data.org permanece
oficial. Configuração, deploy, escrita, corte e estabilização continuam sujeitos
a portões e autorizações humanas próprios.

## DEC-2026-037 — Fase 6C restringe a manutenção e reutiliza o ensaio existente

- Data: 2026-09-01
- Status: aceita e implementada localmente
- Responsáveis: manutenção do projeto
- Impacto: alto; preflight remoto e corte permanecem bloqueados

### Contexto

A primeira proposta da Fase 6C acrescentava novos mecanismos de preflight e
auditoria. A Fase 6B já comprovou cobertura, equivalência competitiva, cota,
hashes e rollback. A lacuna nova relevante era o modo de manutenção sem IDs,
que poderia preparar atualizações para todos os 255 jogos mapeados, incluindo
histórico encerrado.

A auditoria somente leitura confirmou dez mapeamentos completos na rodada 26.
Os 125 jogos nulos permanecem íntegros; 120 deles pertencem às rodadas 27 a 38
e não impedem o piloto da rodada 26, mas exigem reconciliação antes das janelas
futuras correspondentes.

### Decisão

- restringir a manutenção da API-Football aos jogos não terminais;
- preservar o recorte explícito por IDs para janela ao vivo e operação
  administrativa controlada;
- reutilizar o ensaio administrativo existente como preflight da rodada 26;
- não criar nova tabela, painel ou estrutura paralela de auditoria;
- manter os 125 jogos nulos fora da escrita;
- manter ativação, variável, deploy e corte em portões separados.

### Consequências e limites

O caminho amplo deixa de regravar automaticamente jogos encerrados, adiados e
cancelados e passa a informar quantos foram preservados. As validações de
mapeamento, identidade, estado, cota e reparos continuam ativas. A entrega não
executa chamadas reais, não escreve no Supabase, não altera o Netlify e não
muda a football-data.org como fonte oficial.

## DEC-2026-038 — Preflight real 6C aprova a rodada 26 sem mutação

- Data: 2026-09-03
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto na decisão futura; somente documental nesta aplicação

### Contexto

O preflight somente leitura da Fase 6C foi executado no ambiente publicado pela
Central de Diagnóstico da Área ADM para a rodada 26. Antes da execução, o
Supabase, as Netlify Functions e a football-data.org estavam online, o autoteste
registrava 100/100 e as quatro variáveis protegidas necessárias estavam
presentes sem exposição de seus valores.

O relatório apresentou dez jogos canônicos, dez mapeamentos, dez partidas e
vinte clubes em cada fornecedor, dez mudanças propostas, nenhum reparo e zero
escrita. Os hashes competitivos permaneceram preservados, o rollback integral
foi aprovado e as reservas registradas foram 7.499/7.500 chamadas diárias e
299/300 chamadas por minuto. O hash do relatório é
`b74a9e33a2d3a9424aa36a22c1fc582c4d6407f2cbf5f4715664657a77525d71`.

### Decisão

- considerar aprovado o preflight operacional da Fase 6C para a rodada 26;
- manter as dez mudanças propostas como plano não persistido, sujeito à política
  já aprovada de manutenção e aos portões seguintes;
- preservar a football-data.org como fonte oficial;
- avançar somente para o planejamento da ativação controlada da Fase 6D.

### Consequências e limites

A decisão não promove campos, não altera código funcional, Supabase, variáveis
do Netlify, fonte oficial, palpites ou pontuação. Ativação, deploy, escrita,
corte e estabilização continuam bloqueados até autorizações humanas próprias.

## DEC-2026-039 — Fase 6D ativa a API-Football com rollback preservado

- Data: 2026-09-03
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto, operacional em produção

### Contexto

O preflight renovado da rodada 26 aprovou novamente dez jogos, dez mapeamentos,
vinte clubes por fornecedor, zero reparos, zero escritas, hashes preservados e
rollback integral. A configuração restrita somente a Functions não estava
disponível no plano atual da Netlify; foi autorizada a aplicação da chave não
secreta em todos os escopos, limitada ao contexto de produção.

O deploy `6a99ce62eddc57abc4c5c7ea` passou a identificar a API-Football como fonte
oficial. A primeira sincronização importou dez jogos, preservou 250 terminais,
ignorou 120 futuros sem mapeamento, manteve os palpites intactos e concluiu sem
reparos ou falhas. O cache específico contém vinte clubes e o diagnóstico
permaneceu em 100/100.

### Decisão

- considerar concluído o corte controlado da Fase 6D;
- manter a API-Football como única fonte esportiva oficial em produção;
- preservar a football-data.org, suas credenciais e seu adaptador para rollback;
- iniciar estabilização supervisionada por uma ou duas rodadas;
- bloquear a remoção do legado até um portão posterior específico.

### Consequências e limites

A sincronização oficial agora pode escrever dados da API-Football somente nos
jogos canônicos elegíveis e mapeados. Identificadores canônicos, palpites,
pontuação, autenticação, RLS e estrutura do Supabase não foram alterados. Falhas
de identidade, escopo, cota, classificação ou integridade exigem o rollback
documentado antes de nova tentativa.

## DEC-2026-040 — Escudos da API-Football passam a ser servidos pelo Bolão

- Data: 2026-09-03
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto, integração esportiva e diagnóstico

### Contexto

Após o corte da Fase 6D, `media.api-sports.io` retornou `NXDOMAIN` em aparelho
real tanto no Wi-Fi quanto na rede móvel. A API esportiva, o Supabase, as
Functions, a sincronização e o cache continuaram saudáveis, permitindo que o
autoteste marcasse `100/100` enquanto os escudos desapareciam. O rollback para
a football-data.org restaurou a interface e preservou os 50 palpites da rodada
26.

Os termos e o guia oficial da API-Football admitem e recomendam baixar os
escudos uma vez e servi-los pelo armazenamento da aplicação.

### Decisão

- manter a API-Football como origem dos vinte escudos;
- publicar cópias validadas como ativos estáticos da mesma origem do Bolão;
- derivar os caminhos pelo ID estável de clube da API-Football;
- impedir que jogos ou classificação exponham `media.api-sports.io`;
- incluir disponibilidade real dos ativos no diagnóstico e no preflight;
- manter a football-data.org oficial até novo corte explicitamente autorizado.

### Consequências e limites

Não há nova tabela, migração, serviço de armazenamento ou alteração
competitiva. A atualização dos arquivos é controlada, versionada e submetida à
suíte completa e à revisão visual. Marcas e escudos são usados somente para
identificação dos clubes e permanecem sujeitos aos direitos de seus titulares.

## DEC-2026-041 — A identidade nominal permanece canônica no Bolão

- Data: 2026-09-03
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto, integração esportiva e identidade dos clubes

### Contexto

Após a reativação da API-Football, a classificação passou a expor diretamente
variações nominais do fornecedor, como `Atletico Paranaense`, `Sao Paulo`,
`RB Bragantino` e `Remo`. Os jogos já preservavam os nomes canônicos gravados
no Bolão, de modo que a divergência alcançava classificação, cadastro de novos
participantes e correspondências usadas por Home, Meu Time e Ranking.

### Decisão

- manter posições, estatísticas e IDs da classificação vindos da API-Football;
- resolver o nome pelo relacionamento entre ID da API-Football e nome canônico
  existente nos jogos, sem manter uma lista manual paralela;
- exigir cobertura exata dos clubes presentes na classificação;
- interromper a atualização diante de ID ausente, inesperado ou nome
  conflitante;
- preservar os nomes armazenados nos jogos e a apresentação já existente para
  `Mineiro` e `Paranaense`.
- aplicar os nomes de exibição em toda saída destinada ao participante ou ao
  administrador, inclusive mensagens e descrições acessíveis, sem alterar os
  valores usados internamente para associação.

### Consequências e limites

A correção não altera esquema, RLS, autenticação, dados competitivos, regras de
pontuação ou o fornecedor oficial. O cache anterior só é substituído depois de
uma resposta integralmente validada; a football-data.org permanece disponível
para rollback operacional.

## DEC-2026-042 — Diagnóstico acompanha a fonte esportiva oficial

- Data: 2026-09-03
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: médio, observabilidade administrativa

### Contexto

Após a ativação da API-Football, o backend passou a informar os dois
fornecedores e a fonte oficial, mas a Central de Diagnóstico continuou exibindo
somente a football-data.org. O estado de espera do rollback era apresentado
como indeterminado, embora o restante do sistema estivesse saudável.

### Decisão

- apresentar como principal apenas o fornecedor oficial configurado;
- inferir seu estado exclusivamente por logs identificados com o mesmo
  fornecedor;
- calcular o identificador esperado do cache pelo namespace do fornecedor;
- exigir os escudos locais na nota de saúde quando a API-Football estiver
  oficial e mantê-los apenas informativos durante rollback;
- preservar os ensaios anteriores como ferramentas avançadas de transição.

### Consequências e limites

A decisão melhora a observabilidade, sem consultar APIs adicionais nem mudar
fonte oficial, sincronização, dados competitivos ou configuração de produção.
Logs antigos sem fornecedor explícito não comprovam a saúde da fonte ativa.

## DEC-2026-043 — Ligas compartilham o palpite único do participante

- Data: 2026-09-04
- Status: aceita
- Responsáveis: manutenção do projeto
- Impacto: alto, arquitetura competitiva, dados e autorização

### Contexto

O plano vigente direcionava temporadas e ligas ao produto independente Bolão
Brasileirão Rigazzo. Essa separação exigia outro Auth, Supabase e Netlify, além
de contratos de transferência, exportação, importação e reconciliação entre os
produtos.

Para o uso pretendido, cada pessoa deve registrar apenas um palpite por partida,
mesmo participando de várias ligas. As ligas precisam diferenciar membros e
rankings, não criar versões concorrentes do mesmo palpite. A estrutura atual já
usa `user_id` e `id_jogo` como identidade natural desse registro.

### Decisão

- evoluir incrementalmente o aplicativo atual para múltiplas ligas;
- criar primeiro a Liga Standard **Brasileirão 2026**, contendo os participantes
  ativos e aprovados atuais;
- manter o palpite único por participante e partida, compartilhado por todas as
  ligas da temporada;
- derivar cada ranking dos membros ativos da liga, dos palpites canônicos e dos
  resultados compartilhados;
- considerar retroativamente todos os palpites válidos da temporada quando uma
  pessoa ingressar em uma liga;
- iniciar por estruturas aditivas e paralelas, sem alteração das tabelas
  centrais nem ativação antes da equivalência;
- preservar o Rigazzo como histórico e possível laboratório, sem sincronização
  ou transferência como dependência desta evolução.

### Consequências e limites

A fundação prevista adicionará temporada, liga e associação de membros, sujeita
a um plano próprio de banco, RLS, rollback e testes. `palpites`, `participantes`,
`participantes_autorizados`, `jogos` e as estruturas privadas de recuperação
permanecem intactas nessa fundação.

O risco continua alto por envolver autorização, privacidade e ranking, mas será
separado entre fundação paralela e ativação funcional. Palpites diferentes ou
pontuações personalizadas por liga, ligas públicas, cobrança e múltiplos
campeonatos ficam fora do escopo inicial. O contrato completo está em
[`LIGAS_COM_PALPITES_COMPARTILHADOS.md`](../architecture/LIGAS_COM_PALPITES_COMPARTILHADOS.md).

## DEC-2026-044 — Administração centralizada das ligas nesta versão

- Data: 2026-09-04
- Status: aceita
- Responsáveis: responsável pelo produto
- Substitui: parcialmente DEC-2026-043 quanto ao limite inicial de criação de ligas
- Impacto: alto

### Contexto

A criação de ligas foi antecipada para a mesma entrega da ativação controlada.
Nesta versão, o responsável pelo produto será o único criador e administrador
de toda liga.

### Decisão

- combinar ativação e criação de ligas na L07;
- reconhecer o gestor central pelo criador da Liga Standard, condicionado à
  autorização global ativa e aprovada;
- criar ligas privadas atomicamente com o gestor como único administrador;
- restringir todos os demais participantes à função de membro;
- manter criação pública, convites e delegação administrativa fora do escopo;
- proteger a Liga Standard contra renomeação e arquivamento.

### Consequências

A autorização local entregue na L06 é centralizada nesta versão. O ciclo de
vida das ligas exige funções protegidas e auditoria própria, mas não altera a
identidade dos palpites nem as tabelas competitivas centrais.

## DEC-2026-045 — Gestão de ligas pertence à Área ADM

- Data: 2026-09-04
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: médio, organização da interface e privacidade administrativa

### Contexto

O seletor de liga ativa acumulava criação, ciclo de vida e gestão de membros no
menu do usuário. A mesma entrada servia, portanto, para escolher o contexto
competitivo e para executar operações administrativas sobre ele.

### Decisão

- manter no menu do usuário somente a escolha da liga ativa;
- concentrar criação, ciclo de vida, membros e auditoria no card expansível
  **Administração de Ligas**, dentro da Área ADM;
- permitir que o gestor selecione uma liga-alvo sem trocar implicitamente o
  contexto competitivo;
- exigir a ação explícita **Usar como liga ativa** para essa troca;
- localizar participantes elegíveis por nome, telefone ou e-mail, exibindo os
  contatos mascarados e permitindo inclusão atômica em lote.

### Consequências

A navegação separa o uso cotidiano da administração e reduz trocas acidentais
de contexto. A autorização continua integralmente validada no banco e restrita
ao gestor central. Palpites, pontuação e histórico competitivo permanecem
compartilhados e inalterados.

## DEC-2026-046 — Designações de ligas pendentes até a consolidação do perfil

- Data: 2026-09-04
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

A aprovação global ocorre antes de existir, em todos os casos, um perfil
competitivo consolidado com `user_id`. Exigir uma segunda ação administrativa
depois do primeiro acesso deixa participantes aprovados temporariamente sem
contexto competitivo.

### Decisão

- escolher uma ou várias ligas durante a aprovação;
- manter a Liga Standard sugerida, sem torná-la obrigatória;
- registrar as escolhas em estrutura privada ligada ao cadastro autorizado;
- efetivar as associações somente após validar e consolidar a identidade;
- repetir o processamento em acessos posteriores de forma idempotente;
- admitir aprovação sem liga apenas como exceção explícita e orientada.

### Consequências

O gestor conclui a decisão em uma única etapa, sem criar antecipadamente uma
identidade competitiva. O participante não pode assumir designações de outro
cadastro, e palpites, jogos, resultados e pontuação permanecem inalterados.

## DEC-2026-047 — Jornada única para convite e cadastro manual

- Data: 2026-09-05
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

O cadastro por convite já permitia designar ligas na aprovação, mas o cadastro
manual autorizava a conta sem definir seu contexto competitivo. A entrada por
convite também apresentava a ação Google antes dos campos e confundia falha de
ativação com ausência intencional de liga.

### Decisão

- exigir ligas ou confirmação sem liga nos dois caminhos de entrada;
- gravar autorização manual e designações em uma única transação;
- derivar a situação administrativa de autorização, perfil, designações e membros;
- permitir inclusão rápida aditiva em ligas;
- acompanhar automaticamente aprovações pendentes;
- interromper o acesso com orientação própria quando o perfil não puder ser consolidado.

### Consequências

O gestor passa a concluir o contexto competitivo no mesmo fluxo em que autoriza
a pessoa. A interface apresenta uma única ação de cadastro e falhas técnicas não
se passam por decisões administrativas válidas. As estruturas competitivas e os
palpites compartilhados permanecem preservados.

## DEC-2026-048 — Lembretes Web Push opt-in com disparo manual

- Data: 2026-09-05
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

O Bolão já identifica participantes com palpites pendentes e prepara mensagens
manuais por WhatsApp. O grupo familiar deseja um aviso mais direto, mas não
necessita de agendamento, campanhas ou histórico de comunicação.

### Decisão

- usar Web Push somente após ativação voluntária em cada aparelho;
- armazenar apenas endpoint e chaves técnicas em tabela aditiva com RLS;
- manter o service worker restrito ao recebimento e abertura da notificação;
- permitir disparo somente manual e confirmado pela Central de Atenção;
- recalcular liga, rodada, pendências e assinaturas elegíveis no servidor;
- não inferir autorização a partir do telefone e não registrar histórico de envios.

### Consequências

O administrador pode avisar os participantes que ainda não concluíram a rodada
sem automatizar comunicações. Cada aparelho precisa ser ativado individualmente,
assinaturas expiradas são desativadas e WhatsApp, dados competitivos e regras do
Bolão permanecem independentes.

## DEC-2026-049 — API-Football consolidada após a Rodada 26 e o mapeamento da Rodada 27

- Data: 2026-09-08
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto, fonte esportiva oficial e operação em produção

### Contexto

A API-Football concluiu a Rodada 26 sem regressão material em resultados,
placares, estados, minutagem, classificação ou sincronização. A migração
`20260908125715_map_api_football_round_27` adicionou dez vínculos preservando o
hash competitivo. A reconciliação posterior confirmou sete horários
concordantes e três valores provisórios no Bolão; a sincronização oficial
corrigiu os três e a Tela de Jogos foi conferida.

### Decisão

- consolidar a API-Football como fonte esportiva adotada e oficial;
- registrar 97% como estimativa humana de confiança operacional, sem apresentá-la
  como indicador automático do sistema;
- dispensar um preflight completo obrigatório a cada rodada;
- monitorar normalmente a primeira partida da Rodada 27 e manter o rollback
  integral disponível durante essa rodada;
- mapear progressivamente os jogos futuros, começando pela Rodada 28;
- tratar a retirada da football-data.org, das comparações em sombra e das
  estruturas de transição em portão posterior específico.

### Consequências

A operação deixa de reaplicar um portão de corte já comprovado e passa ao regime
normal de observabilidade. A dispensa de preflight recorrente não reduz as
validações de identidade, o comportamento fail-closed para jogos sem mapeamento
nem a autoridade exclusiva da fonte oficial sobre os dados esportivos.

## DEC-2026-050 — Mapeamento integral substitui manutenção por rodada e delimita a estabilização

- Data: 2026-09-08
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: operacional e documental; nenhuma mudança funcional nesta decisão

### Contexto

Após a DEC-2026-049, a estratégia progressiva foi substituída por uma única
reconciliação dos 115 vínculos restantes. A migração
`20260908160719_map_api_football_remaining_2026` concluiu 380 de 380 jogos,
incluindo as Rodadas 28–38 e as pendências históricas das Rodadas 15 e 21, sem
alterar o estado competitivo. A exigência de mapear progressivamente a partir
da Rodada 28 deixou de existir.

### Decisão

- não executar novos cadastros, reconciliações, migrações ou preflights
  obrigatórios por rodada na temporada 2026;
- operar as próximas rodadas pelo agendamento e pelo monitoramento normal do
  diagnóstico, horários, estados, relógio, placares, classificação e cotas;
- adotar a Rodada 27 como último ciclo recomendado de estabilização, mantendo o
  rollback integral disponível durante ela;
- considerar a estabilização apta a encerramento após auditoria da Rodada 27 sem
  regressão material, falha recorrente ou consumo anormal de cota;
- tratar a Rodada 28 somente como margem opcional, não como portão obrigatório;
- reservar para uma Fase 8 independente qualquer retirada de sombra,
  football-data.org, caches, credenciais, acionadores ou estruturas de
  transição.

Esta decisão substitui somente o item de mapeamento progressivo da
DEC-2026-049; preserva suas demais decisões e o histórico que levou ao corte.

### Consequências

A manutenção cadastral deixa de fazer parte da preparação das próximas rodadas.
O encerramento da estabilização continua dependendo de evidência operacional e
decisão própria. Nenhum componente legado, dado de auditoria, variável,
credencial ou fornecedor é removido por este registro documental.

## DEC-2026-051 — Lembretes Web Push seletivos com personalização automática

- Data: 2026-09-08
- Status: aceita
- Responsáveis: responsável pelo produto
- Substitui: parcialmente DEC-2026-048 quanto à prévia e ao conteúdo do lembrete
- Impacto: alto

### Contexto

O disparo manual introduzido pela DEC-2026-048 apresentava somente totais,
enviava a mesma mensagem a todos e deixava de funcionar depois do primeiro
fechamento da rodada, mesmo quando partidas posteriores ainda aceitavam
palpites.

### Decisão

- apresentar os participantes elegíveis antes do disparo e permitir seleção
  individual;
- iniciar a prévia com todos os elegíveis selecionados e mostrar separadamente
  quem não ativou notificações;
- gerar automaticamente uma mensagem por participante, sem edição livre,
  contendo primeiro nome, quantidade de palpites ainda disponíveis, rodada e
  próximo fechamento individual;
- considerar somente partidas que ainda aceitam palpites;
- recalcular toda a audiência no servidor e cancelar integralmente o envio
  quando ela mudar entre prévia e confirmação;
- entregar a mesma mensagem individual a todos os aparelhos ativos do
  participante selecionado.

### Consequências

O administrador controla os destinatários e revisa o texto exato antes do
envio. A operação continua manual, limitada a 100 aparelhos e dependente do
opt-in em cada dispositivo. Não são adicionados agendamento, histórico,
tentativas automáticas, integração com WhatsApp ou mudanças em banco, RLS,
autenticação e dados competitivos.

## DEC-2026-052 — Projeção canônica dos eventos para os cards de jogos

- Data: 2026-09-08
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

O adaptador da API-Football já normalizava os eventos recebidos no mesmo pedido
usado pelo sincronismo oficial, mas esses dados permaneciam restritos às
estruturas temporárias da transição. A Tela de Jogos precisava exibir autores e
minutos sem depender desse legado e sem criar consumo adicional de cota.

### Decisão

- manter uma projeção canônica por jogo com a lista normalizada de eventos;
- substituir a projeção somente quando os eventos estiverem disponíveis,
  completos e coerentes com o placar oficial;
- preservar a última projeção válida diante de respostas incompletas;
- tratar eventos exclusivamente como detalhe de apresentação, sem autoridade
  sobre placar, status, fechamento, pontuação ou Ranking;
- exibir no card expandido somente os gols, em duas colunas alinhadas aos clubes;
- separar o backfill histórico até que o formato visual esteja aprovado.

### Consequências

O sincronismo continua usando uma única chamada à API-Football e a atualização
do placar não é bloqueada por indisponibilidade da projeção. Rodadas passadas só
receberão detalhes depois de um backfill aprovado em tarefa própria.

## DEC-2026-053 — Cobertura histórica dos gols inicia na Rodada 26

- Data: 2026-09-08
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

Depois da aprovação visual dos autores e minutos dos gols, foi avaliado um
backfill das rodadas encerradas. Carregar toda a temporada exigiria centenas de
consultas históricas e não é necessário para explicar uma funcionalidade
introduzida durante o campeonato.

### Decisão

- adotar a Rodada 26 como início explícito da cobertura histórica;
- não tratar as Rodadas 1–25 como pendência obrigatória;
- limitar o primeiro backfill aos dez jogos encerrados e mapeados da Rodada 26;
- executar primeiro uma simulação somente leitura, com uma consulta individual
  por partida e manifesto local contendo contagens, fotografias cadastrais e
  hashes;
- exigir aprovação do hash e confirmação literal em uma etapa separada para a
  aplicação;
- bloquear a aplicação se o cadastro mudar, o artefato for alterado ou já
  existir projeção divergente;
- restringir a escrita a `eventos_partida_cache`.

### Consequências

Os cards anteriores à Rodada 26 podem continuar sem autores e minutos, o que é
um limite deliberado da funcionalidade. Placar, status, palpites, fechamento,
pontuação e Ranking permanecem fora da autoridade do backfill. Ampliar a
cobertura histórica exigirá uma nova decisão e novos portões operacionais.

## DEC-2026-054 — Convite contextual preserva o opt-in do Web Push

- Data: 2026-09-09
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: médio

### Contexto

A ativação de notificações estava disponível apenas em Meu Perfil. Participantes
que não visitassem essa tela poderiam desconhecer o recurso, embora o envio
continuasse dependendo de consentimento voluntário por aparelho.

### Decisão

- apresentar na Home uma janela flutuante central somente quando não houver
  aparelho ativo confirmado para o participante;
- não apresentar o convite em navegador incompatível, permissão bloqueada ou
  quando a consulta das assinaturas falhar;
- solicitar a permissão nativa somente após clique humano na ação principal;
- limitar a apresentação a uma vez por sessão e adiar por sete dias neste
  aparelho quando o participante fechar ou escolher **Agora não**;
- reutilizar a ativação existente e preservar o envio manual.

### Consequências

O opt-in ganha visibilidade sem criar assinatura implícita, notificação
automática, nova estrutura de banco ou mudança nos destinatários administrativos.
Meu Perfil continua sendo a área permanente para ativar ou desativar cada
aparelho.

## DEC-2026-055 — Detalhes esportivos permanecem auxiliares e sob demanda

- Data: 2026-09-09
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

Estatísticas e escalações enriquecem a leitura dos jogos, mas têm cobertura e
frequência diferentes do placar e podem tornar o card excessivamente longo no
celular.

### Decisão

- apresentar Estatísticas e Escalações em seções recolhidas e mutuamente
  exclusivas abaixo dos gols;
- persistir os grupos em projeção auxiliar com hashes e momentos de observação
  independentes;
- consultar detalhes agrupados somente para jogos próximos ou ao vivo;
- preservar a última projeção válida diante de resposta ausente ou parcial;
- adotar a Rodada 26 como piloto histórico, mediante manifesto e aplicação
  protegida por aprovação própria.

### Consequências

Os detalhes podem faltar sem comprometer o card nem a sincronização. Eles nunca
definem placar, status, fechamento, palpites, pontuação ou Ranking. Rodadas 1–25
não se tornam pendência e qualquer ampliação exige nova decisão.
## DEC-2026-064 — Detalhes pré-jogo acompanham a janela operacional

- Data: 2026-09-12
- Status: aceita
- Responsáveis: responsável pelo produto
- Impacto: alto

### Contexto

A API-Football pode publicar escalações antes de mudar o estado da partida de `NS` para ao vivo. A elegibilidade anterior encerrava exatamente no horário previsto e podia perder detalhes publicados durante um atraso de status. Reconstruções automáticas dos cards também fechavam áreas que o participante estava consultando.

### Decisão

- manter partidas agendadas elegíveis para detalhes entre 90 minutos antes e quatro horas depois do início previsto;
- preservar card, seção, modo de escalação, banco e resumo de jogador durante reconstruções automáticas;
- manter os detalhes auxiliares incapazes de alterar o estado competitivo da partida.

### Consequências

Escalações já disponíveis podem aparecer mesmo enquanto o provedor ainda informa `NS`. A coleta continua limitada à janela operacional existente e estados visuais sem correspondência nos novos dados são descartados.

## DEC-2026-065 — Destaques transitórios e classificação por rodada

- Data: 2026-09-13.
- Status: plano aprovado; implementação local em revisão, aplicação remota pendente.
- Impacto: alto.
- Complementa: DEC-2026-014, exclusivamente para o modal de Destaques e sua faixa na Home.

A projeção passa a poder alimentar os Destaques pessoais e coletivos transitórios
e o Ranking da rodada no mesmo modal, acessível pela Home e Estatísticas. Pontos
projetados não são gravados nem alimentam indicadores oficiais, históricos,
compartilhamentos ou snapshots. O contrato do Ranking provisório existente é
preservado; uma consulta específica calcula agregados por liga e rodada.

Palpites individuais permanecem protegidos. Acertos exclusivos por partida ao
vivo não são expostos. Movimento geral compara com a posição oficial atual.
Empates da rodada usam pontos, exatos e nome; `user_id` estabiliza igualdade
completa sem mudar o Ranking oficial. A versão e os detalhes operacionais estão
na [nota v6.42.0](../releases/v6.42.0-destaques-ao-vivo.md).


## DEC-2026-066 — Preparação de 2027 no Supabase atual

- Data: 2026-10-07.
- Status: direção aprovada; execução futura não autorizada.
- Impacto: registro documental de baixo risco; preparação e limpeza de alto risco.

### Contexto

Na discussão de 4 de setembro, foi aceita a reutilização do aplicativo com novo cadastro dos participantes e preferência por um Supabase vazio. Em 7 de outubro, o responsável definiu que prefere limpar os dados atuais e reaproveitar o mesmo projeto Supabase e suas tabelas. Esta decisão substitui a alternativa de banco novo e a exigência de histórico de 2026 consultável no aplicativo para esta preparação. Não altera o congelamento do Rigazzo.

### Decisão

- Reutilizar o aplicativo, o projeto Supabase atual e a estrutura de tabelas, funções e políticas, com as adaptações necessárias para 2027.
- Encerrar 2026 antes do corte; produzir backup completo e verificar sua restauração antes de qualquer limpeza. O backup será a preservação de 2026 fora do aplicativo de 2027.
- Exigir novo cadastro dos participantes em 2027; planejar explicitamente a reinicialização da autenticação, autorizações, associações às ligas e cadastro do administrador.
- Iniciar jogos, palpites, resultados, ranking e estatísticas de 2027 zerados.
- Inventariar dados competitivos e operacionais, caches, logs, vínculos, snapshots e checkpoints; definir a ordem de limpeza e o tratamento dos registros protegidos em plano próprio, sem apagar indiscriminadamente a estrutura.
- Atualizar clubes, calendário, mapeamentos e temporada da API-Football, configurações, textos e identificação de caches para 2027.
- Testar cadastro, permissões, sincronização, fechamento, pontuação, ranking e recuperação antes da ativação.

### Preparação do regulamento

A proposta de 1 ponto total por placar exato invertido fica registrada para avaliação no regulamento de 2027, desde a rodada 1 se aprovada. A decisão de alterar a pontuação em 2026 permanece aberta: nem retroatividade nem vigência na rodada 30 estão autorizadas. Manter o cálculo atual dos empates e alinhar sua documentação é a direção discutida, sem alteração funcional nesta entrega.

### Atualização aprovada em 17/10/2026

O responsável aprovou o [plano final de preparação de 2027](../process/PREPARACAO_TEMPORADA_2027.md), fonte das decisões detalhadas, atividades, dependências e evidências. A proposta de placar exato invertido acima passa a regra aprovada para 2027: 1 ponto total, sem acumulação, desde a rodada 1. Nenhuma mudança em 2026 foi autorizada. Foram definidos abertura apenas com a Standard, único administrador, limite de 30 participantes, novo cadastro com aprovação manual e nome Bolão Brasileirão 2027 com endereço sem ano sujeito à disponibilidade. A aprovação atual autoriza registrar o plano; execução operacional e publicação continuam sujeitas aos portões abaixo e ao workflow.

### Limites

Este registro não autoriza exclusão de dados, alteração de Auth, migração SQL, mudança de pontuação, corte de conexão ou publicação. A execução exigirá inventário, plano revisável, backup restaurável e aprovação específica.


## DEC-2026-067 — Avaliação da Home 2.0 pela ADM

- Data: 2026-10-11.
- Status: plano aprovado.
- Impacto: interface experimental; sem alterações de banco ou regras de negócio.

A Home 2.0 começa como tela separada, aberta exclusivamente pelo botão Home 2.0 da Área ADM. Usa os dados do administrador conectado como participante da liga ativa. A Home vigente e a barra de navegação continuam operando normalmente. Sua substituição exige nova aprovação após a avaliação visual e funcional. Escopo e limites na [nota v6.46.0](../releases/v6.46.0-home-2-0-preview-adm.md).

## DEC-2026-068 — Fluxo simplificado para a Central do Participante

- Data: 2026-10-12
- Status: aceita
- Responsáveis: mantenedor e Codex
- Substitui: não se aplica; exceção ao fluxo geral

### Contexto

A inclusão de vídeos na página estática da Central não altera o app. Exigir versão funcional, release, branch e PR para cada inclusão cria etapas desnecessárias no fluxo editorial.

### Decisão

Entregas restritas a `central/` usam validação focada e podem ser publicadas em `main`, sem branch ou PR obrigatórios e sem alterar a versão do app. A publicação depende de autorização explícita e respeita proteções de branch. O procedimento está em [CODEX_WORKFLOW.md](CODEX_WORKFLOW.md#fluxo-simplificado--central-do-participante), com a exceção normativa em [AGENTS.md](../../AGENTS.md#exceção--central-do-participante).

### Consequências

O app mantém o fluxo completo quando afetado. A Central utiliza o deploy Git existente, preservando a integridade do app e o histórico para reversão. A simplificação não concede autorização permanente para publicar.


## DEC-2026-069 — Exclusão controlada de ligas privadas arquivadas

- Data: 2026-10-17.
- Estado: decisão aprovada; implementação em revisão; migração remota aplicada e conciliada em 2026-10-17.
- Contexto: arquivamento preserva dados, mas ligas criadas por engano precisam poder ser removidas pela administração central.
- Decisão: permitir exclusão permanente somente ao gestor central, em liga privada arquivada, com conferência dos registros, ID, nome exato e confirmação explícita. Standard e ligas ativas são protegidas. Designações pendentes bloqueiam a operação; designações resolvidas são mostradas e removidas junto ao histórico.
- Proteção: transação única, revalidação da revisão e bloqueios; exceção de auditoria restrita à liga, usuário, processo e transação por capacidade privada sem escrita para papéis da API. Não desabilitar gatilhos durante a operação.
- Preservações: contas, autorizações globais, palpites, jogos, pontuação e outras ligas.
- Consequência: exclusão não possui desfazer; rollback técnico desativa o recurso, mas recuperação de dados exige backup. Migração deve ser autorizada, aplicada e conciliada antes do merge.
- Fonte: [nota v6.50.0](../releases/v6.50.0-exclusao-controlada-ligas.md).

## DEC-2026-070 — Automação de lembretes e resumo por rodada

- Data: 2026-10-27
- Status: plano aprovado; implementação em revisão; migração aplicada e conciliada em 2026-10-27; ativação pendente.
- Substitui: parcialmente DEC-2026-048 quanto ao envio exclusivamente manual e à ausência de controle persistente; preserva a ativação voluntária por aparelho e o envio manual.
- Decisão: uma preferência única cobre lembretes 12h/2h antes do primeiro jogo, somente para pendências abertas, e resumo genérico após a rodada completa, sem restrição de horário. Sem notificações por liga ou escolha adicional ao tocar; o resumo abre os Destaques na liga selecionada.
- Operação: reutilizar o despertar existente e verificar push a cada 5 minutos, independente da consulta esportiva. Não ampliar a janela ou o consumo da API de futebol. Lembretes aceitam até 15 minutos de atraso.
- Controle: tabela operacional única com baseline, reserva e tentativas por temporada/rodada/aparelho; não registra mensagens nem histórico permanente de comunicação. Preservar marcadores durante a temporada para impedir reenvios e revisar na preparação de 2027.
- Segurança: automação desabilitada por padrão, restrita ao contexto production e ao servidor. Migração remota, envios de teste reais e ativação dependem de autorização específica.
- Fonte: [nota e operação v6.52.0](../releases/v6.52.0-notificacoes-automaticas.md).

## DEC-2026-071 — Consolidados administrativos separados dos envios aos participantes

- Data: 2026-10-27
- Status: aceita; migração aplicada, implementação em revisão
- Responsáveis: mantenedor e Codex
- Substitui: não se aplica; complementa DEC-2026-070
- Decisão: avisar administradores ativos e aprovados sobre a conclusão de cada evento automático de rodada/tipo, com snapshot de contagens e destinatários por aparelho. Preservar preferência única e verificar autorização novamente antes do transporte.
- Controle: separar os marcadores e trabalhos administrativos de push_automaticos, evitando inflação das contagens dos participantes e consolidação recursiva. Não gerar retroativos, avisos por execução/lote ou novo consolidado em retentativas. Preservar os marcadores durante a temporada.
- Limites: consolidar somente trabalhos terminados e tentativas de transporte registradas; lembretes aguardam também o fim da janela de admissão. Inscrições posteriores não recebem eventos já consolidados. Aceite não comprova entrega/leitura e falhas de confirmação podem repetir transporte.
- Fonte: [contrato, aplicação e mitigação v6.54.0](../releases/v6.54.0-consolidados-push-adm.md).

## 2026-11-18 — Marca permanente RIGAZZO

Decisão aprovada: usar o escudo sem ano, com RIGAZZO em maiúsculas, mantendo a temporada nos textos do app. A primeira etapa abrange imagens, ícones, Central e abertura do aplicativo. Os vídeos existentes terão atualização própria. A fonte vigente e os derivados estão definidos em [Diretrizes da marca](../BRAND_GUIDELINES.md). Não antecipa a virada dos dados para 2027.


## DEC-2026-072 — Pontuação pela temporada do jogo

- Data: 2026-12-03.
- Status: entregue na v6.62.0, PR #297 integrado; migração remota conciliada.
- Decisão: preservar a função legada de quatro placares e criar cálculo com nome próprio e temporada explícita. Aplicar 1 ponto total por inversão exata não empatada somente em 2027; manter 5 pontos para empate correto com placar diferente, conforme confirmação humana de 03/12.
- Consequência: consumidores informam a temporada do jogo; a data atual e a seleção da liga não definem a regra. Anos ausentes ou diferentes de 2027 seguem o legado. Não supor vigência em 2028.
- Controle: comparar dados e rankings de 2026, testar todos os consumidores em laboratório isolado e reconciliar a migração remota antes da publicação. Nenhuma limpeza ou alteração de Auth autorizada por esta decisão.
- Fonte: [escopo, evidências e reversão v6.62.0](../releases/v6.62.0-pontuacao-por-temporada.md).


## DEC-2026-073 — Contexto operacional e inicialização de 2027

- Data: 2026-12-04.
- Status: entregue na v6.63.0, PR #298 integrado; migração de preparação aplicada/conciliada, sem inicializar 2027.
- Decisão: obter a temporada operacional no banco e falhar se não existir exatamente uma ativa. Vincular a gestão à Standard dessa temporada, mantendo 2026 até o corte. Em 2027, exigir Standard e no máximo 30 ativos, contando o administrador.
- Inicialização: rotina privada, somente para operação administrativa do banco, com identidade Auth verificada. Recusar dados antigos; repetir sem duplicar; recuperação apenas do criador original da Standard. Nenhuma promoção pelo cadastro público.
- Limites: preparar e testar não autoriza executar corte, limpar dados, excluir contas, revogar sessões ou ativar 2027 em produção. Esses passos dependem do roteiro e de autorização específica.
- Fonte: [escopo, critérios e recuperação v6.63.0](../releases/v6.63.0-temporada-cadastro-2027.md).

## DEC-2026-074 — Contexto anual dos serviços esportivos

- Data: 2026-12-04.
- Status: entregue na v6.64.0, PR #300 integrado e encerrado.
- Decisão: servidor resolve temporada ativa e Standard por leitura com o cliente interno existente, sem ano do relógio, nova migração ou exceção na autorização pública. Aceitar somente o Brasileirão 2026/2027; outros contextos exigem decisão específica.
- Consequência: sincronização, classificação, diagnóstico, agendamento e consumidores anuais de notificações usam o mesmo ano validado. Respostas de outro ano/competição são recusadas antes de persistir; cache e logs não atravessam temporadas.
- Limites: logs antigos sem ano explícito ficam fora da saúde/cadência atuais; o diagnóstico pode ficar sem sincronização conhecida até o primeiro sucesso identificado por ano. O corte continua exigindo suspensão dos produtores, pois validações entre requisições não constituem bloqueio transacional global.
- Fonte: [escopo, critérios e reversão v6.64.0](../releases/v6.64.0-isolamento-anual-servidor.md).

## DEC-2026-075 — Abertura com dados esportivos pendentes

- Data: 2026-12-04.
- Status: entregue na v6.65.0, PR #301 integrado e encerrado.
- Decisão: distinguir espera legítima de classificação de falha de transporte, cota ou resposta inválida; não apresentar dados de outro ano nem construir catálogo a partir de nomes não homologados. Cadastro continua possível sem time favorito.
- Consequência: calendário vazio/catálogo parcial de 2027 não consultam classificação nem gravam tabela vazia; interface recebe espera explícita com o ano. Cache só é usado quando fornecedor, ano e identidade canônica são verificáveis.
- Limites: não confirma cobertura real da API, não inicializa 2027 e não substitui o tratamento de estados persistidos/caches no corte.
- Fonte: [escopo e critérios v6.65.0](../releases/v6.65.0-abertura-sem-calendario.md).

## DEC-2026-076 — Endereço permanente com os dois projetos existentes

- Data: 2026-12-04.
- Status: **superada pela DEC-2026-077** após decisão posterior do responsável em 04/12. Registro original publicado no PR #302; mantido abaixo como histórico, sem execução operacional.
- Decisão: reutilizar o projeto Netlify existente `bolaorigazzo` para o aplicativo em `https://bolaorigazzo.netlify.app/`; preservar `bolaorigazzo2026` e seu nome para redirecionar os links antigos. Não excluir nem renomear os projetos.
- Preservação: conferir e arquivar a publicação antiga v6.1.2 do endereço permanente antes de substituí-la. Manter o projeto Supabase atual; não transportar dados de outro ambiente com base apenas no nome dos sites.
- Consequência: preparar agora e realizar a troca pública na manutenção de 2027, após ensaio. Somente um projeto poderá executar sincronizações e notificações; o anterior deverá operar apenas como entrada de redirecionamento. Novo login, instalação e adesão push devem ser validados por origem.
- Limites: esta decisão não autoriza publicação, cópia/exposição de segredos, alteração de Auth, substituição de deploy, suspensão/ativação de serviços, redirecionamento ou limpeza. Cada implementação/execução exige escopo e autorização específicos. A cópia antiga v6.1.2 é arquivo histórico, não rollback homologado de 2027.
- Fonte histórica: [PR #302](https://github.com/paulorigazzo/bolao-brasileirao-2026/pull/302). A [Fase 12 vigente](../process/PREPARACAO_TEMPORADA_2027.md#fase-12--transição-simplificada-para-o-endereço-permanente) incorpora a decisão posterior.

## DEC-2026-077 — Renomear produção e descontinuar o endereço de 2026

- Data: 2026-12-04.
- Status: decisão final aprovada; atualização documental em revisão, sem operação remota.
- Contexto humano confirmado: campeonato e bolão de 2026 encerrados, vencedor definido e todos comunicados. A tentativa no endereço sem ano foi descontinuada, é descartável e nunca foi acessada por participantes. Não há necessidade de manter acesso à campanha ou aos links de 2026.
- Decisão: liberar `bolaorigazzo` renomeando o projeto descartável e atribuir esse nome ao projeto atual de produção, mantendo seu ID, infraestrutura e banco. Não reconstruir produção no projeto antigo, arquivar sua v6.1.2, criar ponte ou redirecionar/reivindicar novamente o endereço com 2026. Excluir o projeto descartável não é etapa necessária nem implícita; o recorte escolhido usa renomeação.
- Abertura: preparar a manutenção após roteiro e ensaio, sem aguardar calendário completo para liberar cadastros homologados. Convites somente com o link novo, depois da validação; manter novo cadastro, aprovação, time favorito opcional, único administrador, Standard e limite 30. Nova adesão push por aparelho continua obrigatória.
- Controles preservados: suspensão de todos os produtores, neutralização da rotina antiga, backup final verificado de produção e recuperação antes de limpar. Renomear um projeto não desativa funções nem inicializa a temporada; operações de nomes não são atômicas e retorno ao nome anterior não é garantido.
- Limites: esta decisão substitui a DEC-2026-076, mas não autoriza executar renomeações, alterar Auth, suspender serviços, limpar dados, publicar ou enviar convites nesta entrega documental. Cada operação segue plano específico e aprovação de ambiente, alvos e procedimento. Manter a estrutura do Supabase e não restaurar 2026 por cima de dados novos.
- Fonte: [sequência simplificada, critérios e próximos portões](../process/PREPARACAO_TEMPORADA_2027.md#fase-12--transição-simplificada-para-o-endereço-permanente).


## DEC-2026-078 — Identificação pública e estado local por temporada

- Data: 2026-12-04.
- Status: candidata local v6.66.0, branch `feature/identidade-temporada-2027`, sem publicação ou corte.
- Decisão: a candidata identifica publicamente 2027; dados autenticados continuam usando a temporada confirmada pelo banco. Mudança de temporada em uma aba já inicializada exige reabrir o app, sem relabelar dados existentes.
- Estado local: rascunhos de palpites, liga e adiamento do convite push usam participante, ano e ID da temporada. Cadastro anterior ao login usa o ano público da candidata. Não importar nem apagar chaves legadas e não separar palpites por liga.
- Consequências: storage indisponível não autoriza buscar estados antigos; rascunhos ficam apenas em memória. Não limpar tokens, credenciais, armazenamento geral ou dados de outros aplicativos. Inscrição push antiga sem linha ativa no banco exige nova ação de ativação.
- Limites: mantém origem, ícones, scope/start_url e worker sem cache offline. Publicação coordenada ao corte e homologação em aparelhos continuam necessárias.
- Fonte: [contrato e evidências v6.66.0](../releases/v6.66.0-identidade-temporada-2027.md).

## DEC-2026-079 — Carga inicial de 2027 e catálogo anual de clubes

- Status: candidata v6.67.3, branch `feature/carga-inicial-2027`, sem operação de produção.
- Decisão: gerar pacote offline e revisável, com IDs canônicos iniciais iguais aos IDs de fixture da API-Football; validar colisões históricas e temporada ativa dentro da transação. A sincronização existente permanece responsável apenas por atualizar jogos mapeados.
- Segurança operacional: primeira carga exige temporada vazia; repetição com as mesmas identidades é sem alteração, preservando resultados, horários e palpites posteriores. Divergência ou temporada parcial interrompe a carga. Agendamentos entram provisórios e não são confirmados pela mera presença de data na API.
- Clubes: catálogo e diagnóstico separados por temporada, preservando 2026. Os escudos adicionais de 2027 são locais e validados; o JPEG de Novorizontino servido com extensão PNG foi convertido sem alteração visual.
- Limites: ensaio sintético não homologa o calendário real nem autoriza execução, publicação ou remoção posterior de jogos. [Contrato e evidências](../releases/v6.67.3-carga-inicial-2027.md).

## DEC-2026-080 — Avisos Supabase avaliados por acesso efetivo

- Status: implementada na candidata v6.67.4; migração aplicada e conciliada em 21/12/2026, publicação Git pendente.
- Decisão: restringir funções conforme o chamador e os controles internos, usando a autorização canônica para perfil e calendário; cadastro não reativa acesso desativado administrativamente. Preservar RPCs autenticadas necessárias, tabelas internas com negação padrão, índices de recuperação e módulos antigos sem carga.
- Consequência: avisos intencionais podem permanecer; zero avisos não substitui testes negativos, isolamento e preservação de regras/dados. Não enfraquecer o portão de histórico de migrações para publicar uma migração pendente.
- Limites: aplicação operacional autorizada separadamente após backup validado; sem alteração de provedor Auth, plano contratado, pg_net ou cron. [Contrato e evidências](../releases/v6.67.4-seguranca-supabase-2027.md).

## DEC-2026-081 — Convite de cadastro tolerante a formatação de compartilhamento

- Status: implementação aprovada na candidata v6.67.5; publicação pendente.
- Decisão: normalizar somente caracteres invisíveis de formatação e espaços externos do valor de cadastro; aceitar exclusivamente o valor 1 resultante, com interpretador único no HTML e no cliente. Não alterar autorização administrativa, provedores ou sessões.
- Consequência: convite compartilhado em texto simples pela ADM, com links gerados e ano do contexto; operador escolhe o destinatário e envia pelo WhatsApp. A normalização não amplia os valores válidos de cadastro além de artefatos de formatação.
- Limites: não elimina outras causas de falha de ativação nem cria inscrição silenciosa na entrada comum. [Contrato e evidências](../releases/v6.67.5-link-cadastro-2027.md).
## DEC-2026-082 — Apresentação explícita da pré-temporada

- Status: implementação aprovada na candidata v6.67.7; publicação pendente.
- Decisão: identificar a agenda pelo estado canônico existente, sem tratar datas preenchidas na API como confirmação; qualificar a ordem dos clubes enquanto toda a tabela tem zero partidas disputadas. Dicas permanecem no fluxo da tela e a dispensa é persistida quando o armazenamento permite.
- Consequência: confirmação canônica recebida pelo cliente remove a qualificação visual, sem mudar a sincronização, os horários armazenados, o fechamento ou os palpites. A primeira partida contabilizada na classificação encerra o rótulo de pré-temporada.
- Limites: confirmar horários da tabela detalhada é operação separada. Esta entrega não grava dados esportivos nem substitui verificações oficiais. [Escopo e evidências](../releases/v6.67.7-ajustes-pretemporada-2027.md).
