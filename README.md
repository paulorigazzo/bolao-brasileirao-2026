# Bolão Brasileirão

Aplicação web mobile-first para palpites do Campeonato Brasileiro, com login Google, fechamento dos palpites 30 minutos antes de cada partida, ranking, estatísticas, classificação oficial e área administrativa.

## Estado atual

- Versão funcional: `v6.67.1` publicada pelo PR #309. Temporada 2027 inicializada, cadastros abertos, acessos administrativo/comum e envio individual de notificações homologados. Calendário oficial e validação integral de volume pendentes. [Estado consolidado em 08/12](docs/process/PREPARACAO_TEMPORADA_2027.md#consolidação--08122026).
- Prioridade, status e sequência atuais: [`ROADMAP.md`](ROADMAP.md).
- Evolução para Temporadas e Ligas: conduzida incrementalmente neste aplicativo, com palpites compartilhados, contexto competitivo por liga e designações pendentes no fluxo de aprovação. O [plano vigente](docs/architecture/LIGAS_COM_PALPITES_COMPARTILHADOS.md) substitui o Rigazzo como destino exclusivo; o produto independente permanece congelado como histórico e possível laboratório em [sua documentação](docs/architecture/BOLAO_BRASILEIRAO_RIGAZZO.md).
- Tela de Jogos: congelada para evolução ampla, salvo correção crítica ou tarefa explícita.

## Funcionalidades disponíveis

- palpites por rodada com fechamento individual 30 minutos antes de cada partida;
- pontuação, ranking, histórico e estatísticas pessoais;
- destaques pessoais e coletivos por rodada, com resumo controlado na Home e detalhamento acessível;
- explicação determinística das mudanças de posição no Ranking pelos Destaques da Rodada;
- consulta individual de palpites de partidas encerradas pela classificação;
- Ranking provisório agregado durante rodadas em aberto, com consulta permanente pela Área ADM, preview sintético restrito a ambientes de revisão e sem revelar palpites individuais;
- duelo determinístico entre dois participantes, com placar por rodadas, títulos e momento recente;
- disputas paralelas recreativas por eficiência e momento recente, com frases individuais determinísticas e acesso sem competir com o Ranking principal;
- dashboard estatístico com evolução, perfil, recordes, regularidade, comparações e medalhas;
- tabela do Campeonato Brasileiro;
- Meu Time 2.0, com forma, próximo jogo, desempenho pessoal, sintonia e história da temporada;
- tratamento de jogos adiados, cancelados e rodadas parcialmente concluídas;
- calendário mensal interativo com acesso direto à partida mais relevante de cada dia;
- gestão administrativa, diagnóstico, sincronização, auditoria e acompanhamento detalhado da proteção de recuperação, distinguindo alterações registradas de pendências reais;
- snapshots competitivos internos para reconstrução de jogos encerrados, palpites e Ranking;
- cadastro consolidado com nome, telefone opcional e time favorito opcional, seguido de aprovação administrativa;
- preparação manual de mensagens individuais pelo WhatsApp na gestão de participantes e ações compactas de WhatsApp, notificação e consulta dos jogos na Situação da Rodada;
- lembretes Web Push opt-in por aparelho, com convite contextual na Home, seleção administrativa dos destinatários, mensagens individuais automáticas e revalidação antes do envio;
- autores e minutos dos gols nos cards expandidos dos jogos, quando os eventos oficiais estiverem completos e coerentes com o placar; a cobertura histórica começa na Rodada 26;
- estatísticas e escalações em seções compactas dos cards expandidos, com visualizações em lista e campo tático, cartões junto aos jogadores e banco recolhível com substituições; a cobertura histórica piloto começa na Rodada 26;
- manifesto web, ativos de PWA e service worker mínimo para notificações, ainda sem cache offline.

Não há Copiloto, chat ou geração de texto por IA em produção. Os textos inteligentes atuais são produzidos por regras determinísticas no navegador.

## Tecnologias

- HTML, CSS e JavaScript modular;
- Supabase;
- Netlify e Netlify Functions;
- GitHub.

## Desenvolvimento local

```powershell
npm install
netlify dev
```

Abra `http://localhost:8888`.

## Verificações

```powershell
npm run check
```

O comando verifica versões e referências, sintaxe, motor estatístico e política de sincronização.

## Documentação

- [Versão atual](VERSION.md)
- [Changelog oficial](CHANGELOG.md)
- [Roadmap oficial](ROADMAP.md)
- [Estratégia de IA](docs/AI_STRATEGY.md)
- [Visão do produto](docs/PRODUCT_VISION.md)
- [Arquitetura](docs/architecture/OVERVIEW.md)
- [Recuperação competitiva](docs/architecture/RECUPERACAO_COMPETITIVA.md)
- [Bolão Brasileirão Rigazzo — repositório oficial](https://github.com/paulorigazzo/bolao-brasileirao-rigazzo)
- [Rigazzo — decisão histórica e contratos da origem](docs/architecture/BOLAO_BRASILEIRAO_RIGAZZO.md)
- [Fluxo do Codex](docs/ai/CODEX_WORKFLOW.md)
- [Deploy no Netlify](docs/deployment/NETLIFY.md)
- [Notas detalhadas das versões](docs/releases/)

## Fluxo oficial

`branch específica → implementação → validação local → revisão → commit → push → Pull Request → revisão humana → main → Netlify`

## Migrações atuais

As entregas de gestão de participantes e limite configurável dependem das migrações versionadas em [`supabase/migrations/`](supabase/migrations/). A aplicação não executa migrações automaticamente.
