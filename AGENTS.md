# AGENTS.md

# Bolão Brasileirão 2026

## Objetivo

Aplicação web mobile-first para gerenciamento de bolão do Campeonato Brasileiro.

## Tecnologias

- HTML;
- CSS;
- JavaScript modular;
- Supabase;
- Netlify;
- GitHub.

## Aplicação destas regras

Estas instruções se aplicam a todo o repositório e a qualquer agente de IA que atue nele.

Em caso de divergência, prevalece a seguinte ordem:

1. instrução humana explícita para a tarefa atual;
2. este `AGENTS.md`;
3. `docs/ai/CODEX_WORKFLOW.md`;
4. documentação oficial relacionada ao escopo;
5. contexto externo ou histórico de conversas.

Uma instrução humana não autoriza implicitamente ações destrutivas, exposição de segredos, merge automático ou mudanças fora do escopo.

## Fonte da verdade

Antes de implementar, consultar como núcleo obrigatório:

- este `AGENTS.md`;
- as partes aplicáveis de `docs/ai/CODEX_WORKFLOW.md`;
- a especificação aprovada para a tarefa;
- os arquivos diretamente relacionados ao escopo.

Expandir a leitura conforme o tipo de tarefa, o impacto e o risco. Usar
`docs/ai/CONTEXT_INDEX.md` somente para descobrir as fontes oficiais aplicáveis,
sem tratá-lo como nova fonte normativa. Entre essas fontes estão, quando
relacionadas ao trabalho:

- `README.md`, para visão e operação geral do projeto;
- `ROADMAP.md`, para prioridade e status;
- `VERSION.md`, `CHANGELOG.md` e `docs/releases/`, para versão e histórico;
- `docs/architecture/`, para decisões e contratos arquiteturais;
- `docs/process/`, para processo;
- `docs/ai/DEVELOPMENT_PRINCIPLES.md`, para princípios permanentes;
- `docs/ai/CODEX_PROMPT.md`, para estruturar solicitações ao Codex;
- `docs/ai/DECISION_LOG.md`, para decisões anteriores relacionadas;
- a documentação específica do módulo, serviço ou domínio afetado.

Em históricos extensos, preferir localizar o assunto e ler primeiro o trecho
relevante, ampliando para a seção ou o documento completo quando necessário.
Quanto maior o risco, maior pode e deve ser o contexto consultado. Em tarefas de
risco alto, economia de contexto não é prioridade.

Diante de dúvida material sobre a necessidade de uma fonte adicional, conflito
entre fontes ou impacto incerto, expandir o contexto antes de implementar.

O repositório prevalece sobre pacotes antigos, arquivos locais externos e memória de conversas.

A leitura mínima por tipo de tarefa e os detalhes de aplicação destas fontes estão definidos em `docs/ai/CODEX_WORKFLOW.md`.

## Modos de execução

Toda solicitação deve usar, quando aplicável, um destes modos:

- **Planejamento:** analisar o repositório e propor um plano, sem modificar arquivos.
- **Implementação:** executar alterações previamente aprovadas e validá-las.
- **Publicação:** realizar somente as ações Git ou de entrega explicitamente autorizadas.
- **Recuperação:** diagnosticar e restaurar um estado seguro após falha, regressão ou interrupção.
- **Encerramento:** após merge confirmado, atualizar o estado local e remover por padrão as branches local e remota já integradas.

Os modos não substituem os portões de aprovação. Em especial, Implementação não autoriza Publicação, Publicação nunca autoriza merge automático e Encerramento depende de aprovação explícita para ser iniciado.

Cada modo deve terminar com o contrato de saída definido em `docs/ai/CODEX_WORKFLOW.md`. No modo Encerramento, as ações já previstas no plano aprovado podem ser executadas sem autorizações individuais adicionais; qualquer ampliação do escopo exige nova aprovação.

As fases operacionais devem usar o padrão de cabeçalho `## Fase N — Nome da fase`. Este arquivo estabelece regras obrigatórias; sequências, comandos, evidências e demais detalhes operacionais pertencem a `docs/ai/CODEX_WORKFLOW.md`.

## Portões obrigatórios

### Antes de modificar arquivos

1. Verificar a branch e o Git status.
2. Interromper se o working tree não estiver limpo.
3. Ler as fontes da verdade relacionadas.
4. Identificar objetivo, escopo, exclusões, critérios de aceite e classificar o risco da tarefa.
5. Apresentar um plano com os arquivos potencialmente afetados e propor o nome da branch.
6. Aguardar aprovação humana explícita.
7. Criar a branch aprovada com prefixo `feature/*`, `fix/*`, `docs/*` ou `hotfix/*`, conforme a tarefa.

### Durante a implementação

- Implementar somente o escopo aprovado.
- Manter alterações pequenas, focadas e reversíveis.
- Preservar áreas não relacionadas.
- Não ampliar o escopo sem nova aprovação.
- Parar diante de conflito, dependência ausente, risco não previsto ou alteração externa no working tree.
- Não registrar segredos, tokens, chaves ou dados pessoais em código, documentação, logs ou respostas.

## Fidelidade à especificação

- Tratar objetivo, escopo, exclusões, critérios de aceite e restrições aprovados como contrato da tarefa.
- Implementar todos os requisitos aprovados sem omissões, substituições silenciosas ou interpretações que alterem seu sentido.
- Não adicionar comportamentos, arquivos ou decisões não solicitados, mesmo que pareçam melhorias.
- Validar cada critério de aceite com evidência proporcional ao risco.
- Diante de ambiguidade material, conflito ou impossibilidade técnica, interromper e solicitar decisão humana.
- Registrar no encerramento qualquer desvio autorizado, limitação ou item não atendido.

### Antes da entrega para revisão

1. Revisar o diff completo.
2. Confirmar que somente arquivos aprovados foram alterados.
3. Executar as validações proporcionais ao escopo.
4. Informar arquivos alterados, resumo por arquivo, áreas preservadas, testes, limitações e critérios de aceite.
5. Aguardar revisão humana antes de commit, push, Pull Request ou merge, salvo autorização explícita e específica para cada etapa.

## Fluxo de desenvolvimento

1. Partir da `main` atualizada.
2. Criar uma branch específica.
3. Implementar apenas o escopo aprovado.
4. Executar `npm run check` quando houver alteração que possa ser validada pelo projeto.
5. Testar localmente com `netlify dev` quando houver impacto funcional ou visual.
6. Atualizar documentação de versão quando aplicável.
7. Mostrar o diff e aguardar revisão.
8. Após autorização, realizar commit, push e abrir Pull Request para `main`.
9. Nunca fazer merge automaticamente.
10. Não excluir a branch durante o merge.
11. Após o merge confirmado, iniciar o modo Encerramento somente quando autorizado; nesse modo, remover por padrão as branches local e remota integradas, salvo solicitação explícita para preservá-las.

O procedimento detalhado está em `docs/ai/CODEX_WORKFLOW.md`.

## Exceção — Central do Participante

Para tarefas restritas a `central/`, aplicar o fluxo simplificado definido em [CODEX_WORKFLOW.md](docs/ai/CODEX_WORKFLOW.md#fluxo-simplificado--central-do-participante). Esta exceção prevalece sobre as exigências gerais de branch, PR, versionamento e validação integral do app.

- Não exigir branch, PR, nova versão do app, changelog ou nota de release.
- Validar somente a Central e os recursos afetados, com evidências proporcionais à mudança.
- Manter revisão e autorização explícita para publicação; a implementação não autoriza commit ou push automaticamente.
- Se qualquer mudança alcançar o app, dependências, configuração de hospedagem, Functions, banco, autenticação ou regras de negócio, aplicar o fluxo geral.

## Regras de negócio protegidas

Não alterar sem tarefa específica, critérios de aceite e testes:

- fechamento dos palpites 30 minutos antes do horário do jogo;
- 10 pontos para placar exato;
- 5 pontos para vencedor e saldo de gols;
- 3 pontos para vencedor;
- 5 pontos para empate correto com placar diferente, conforme decisão de 03/12/2026;
- 1 ponto total por placar exato invertido não empatado somente em 2027, sem acumulação;
- dados históricos e resultados oficiais;
- estrutura e políticas do Supabase;
- compatibilidade mobile-first;
- identidade visual e Design System existentes.

## Áreas sensíveis

- Não alterar autenticação, políticas RLS, migrações ou estrutura do Supabase sem revisão específica.
- Não alterar Netlify, Functions, deploy ou variáveis de ambiente sem tarefa explícita.
- Migrações devem ser aditivas sempre que possível e documentar rollback ou mitigação.
- Não executar operações destrutivas em produção.
- Não editar a Tela de Jogos enquanto estiver congelada, salvo correção crítica ou tarefa explícita.

## Convenções de implementação

- Evitar refatorações não solicitadas.
- Reutilizar componentes, funções e tokens existentes.
- Não duplicar regras de negócio.
- Não introduzir dependências sem justificativa e aprovação explícitas.
- Preservar acessibilidade, responsividade e desempenho.
- Adotar os princípios de `docs/ai/DEVELOPMENT_PRINCIPLES.md`.
- Registrar decisões duradouras de engenharia e governança em `docs/ai/DECISION_LOG.md`.

## Versionamento e documentação

- Atualizar `VERSION.md` e `CHANGELOG.md` quando houver entrega funcional, mudança de versão ou necessidade explícita de registro oficial.
- Criar ou atualizar notas em `docs/releases/` quando aplicável.
- Atualizar `ROADMAP.md` somente quando o status ou o escopo de uma entrega mudar.
- Não duplicar documentação; preferir links para a fonte oficial.
- Alterações exclusivamente documentais não exigem automaticamente nova versão.

## Validação proporcional

- Toda implementação deve ser classificada como risco baixo, médio ou alto, com justificativa.
- Risco baixo é restrito a documentação e mudanças comprovadamente não funcionais; alterações de código ou interface são no mínimo risco médio.
- Mudanças funcionais ou operacionais em áreas protegidas, dados, segurança, produção e estruturas são sempre risco alto. Documentação, referências, metadados, identificadores de versão ou a mera localização do arquivo não elevam o risco por si só.
- Alterações mistas adotam o maior risco do comportamento efetivamente modificado. Em caso de dúvida real sobre o impacto, prevalece o maior nível.
- Alteração de código: executar `npm run check` e testes específicos.
- Alteração funcional ou visual: também validar com `netlify dev`.
- Alteração exclusivamente documental: revisar estrutura, links, consistência, ortografia e diff; executar `npm run check` quando o comando também validar documentação ou quando solicitado.
- Informar claramente qualquer validação não executada e o motivo.

Os critérios de classificação, as evidências exigidas e os cenários visuais aplicáveis estão definidos em `docs/ai/CODEX_WORKFLOW.md`.

## Prioridade atual

A versão, o estado e a prioridade oficiais devem ser confirmados em `VERSION.md`, `ROADMAP.md`, `CHANGELOG.md` e nas notas mais recentes de `docs/releases/`. Não assumir como atual uma prioridade registrada apenas em conversas ou documentos auxiliares.
