# v6.67.10 — Liga ativa no cabeçalho

- Nome dinâmico da liga ativa restaurado abaixo da versão, preservando o cabeçalho compacto e o perfil na mesma faixa.
- Atualização ao trocar de contexto e ocultação quando não há liga ativa; menu e seletor preservados.
- [Escopo e validação](docs/releases/v6.67.10-liga-no-cabecalho.md).

# v6.67.9 — Cabeçalho mobile compacto

- Identidade e perfil na mesma faixa em celular, com título completo e botão de login acessível.
- Linha redundante da liga retirada do topo; nome e seleção preservados em Liga ativa no menu.
- [Escopo e validação](docs/releases/v6.67.9-cabecalho-mobile-compacto.md).

# v6.67.8 — Refinamentos da pré-temporada 2027

- Dica do time restrita a Meu Time, status recolhido como Pendente e selo separado do estádio no card expandido.
- Datas sem capitalização indevida e estádios das rodadas 1/2 acentuados somente na apresentação.
- [Escopo e validação](docs/releases/v6.67.8-refinamentos-pretemporada-2027.md).

# v6.67.7 — Apresentação da pré-temporada 2027

- Agenda provisória identificada nos cards/calendário e classificação zerada qualificada como ordem provisória.
- Dicas no fluxo da tela, com dispensa persistente; cabeçalho, navegação e Central ajustados para celular.
- Grafia dos estádios na apresentação, capitalização do calendário e estado complementar de estatísticas/escalações.
- [Escopo e validação](docs/releases/v6.67.7-ajustes-pretemporada-2027.md).

# v6.67.6 — Mensagens de instalação e notificações

- Dois modelos na tela de WhatsApp do participante preenchem as instruções aprovadas para revisão e envio manual.
- Instalação Android/iPhone, remoção do ícone de 2026 e ativação por aparelho, com links da Central.
- [Escopo e validação](docs/releases/v6.67.6-mensagens-participantes.md).

# v6.67.5 — Link de cadastro e convite para participantes

- Candidata local: reconhecer o convite mesmo com caracteres invisíveis de formatação, preservando a aprovação administrativa.
- Instruções curtas no cadastro e na espera; botão na ADM para copiar mensagem padrão com link de cadastro e Central do Participante.
- Sem migração, alteração de provedores ou dados; [escopo e evidências](docs/releases/v6.67.5-link-cadastro-2027.md).

# v6.67.4 — Segurança e desempenho do Supabase para 2027

- Candidata local: corrigir autorização de perfil e reativação, restringir funções anônimas, consolidar leitura dos jogos e otimizar RLS e índices dos módulos ativos.
- Migração transacional aplicada em produção e conciliada em 21/12/2026 após backup restaurado e conferido; dados preservados e `npm run check` completo aprovado. Publicação Git pendente.
- [Escopo, evidências e limites](docs/releases/v6.67.4-seguranca-supabase-2027.md).

# v6.67.3 — Preparação da carga inicial de 2027

- Gerador offline de SQL transacional, validando 380 jogos, clubes e rodadas; carga em produção depende de revisão específica.
- Catálogo e quatro escudos de 2027, com diagnóstico por temporada e preservação do catálogo de 2026.
- [Escopo, evidências e limites](docs/releases/v6.67.3-carga-inicial-2027.md).

# v6.67.2 — Listagens administrativas paginadas

- Candidata local: cadastros e designações lidos integralmente em páginas de 500, com total conferido, ordem estável e rejeição de respostas incompletas ou duplicadas.
- Gestão de participantes mostra indisponibilidade quando a consulta não pode ser concluída, sem apresentar amostra ou contagem parcial como completa.
- Corrige A01 do ensaio de volume; sem banco, políticas, dependências ou alteração do limite da API. [Escopo e evidências](docs/releases/v6.67.2-listagens-administrativas-paginadas.md).

# v6.67.1 — Título sem calendário

- Publicação confirmada pelo PR #309, merge `e26337a455743f1ba19eee37d4f352d83be7661d`; HTML e JavaScript de produção conferidos. Em 08/12, plano, roteiro e registros de publicação foram consolidados sem mudança de versão ou código; [situação atual e pendências](docs/process/PREPARACAO_TEMPORADA_2027.md#consolidação--08122026).
- Tela de Jogos mostra “Aguardando calendário” quando não há partidas carregadas, em vez de “Rodada 0”. Com calendário, mantém o número da rodada selecionada, mesmo quando aquela rodada não possui partidas.
- Sem mudança de navegação, dados, pontuação, fechamento ou integração esportiva. [Escopo e validação](docs/releases/v6.67.1-aguardando-calendario.md).

# v6.67.0 — Notificação individual pela ADM

- Candidata local: envio com texto livre em Dados e gestão do participante, com prévia e confirmação. Servidor confere administrador, destinatário aprovado e aparelhos ativos antes de enviar.
- Usa as chaves VAPID existentes na hospedagem, sem extração, jogos fictícios, migração ou mudança dos envios automáticos. Resultados distinguem aceitação pelo serviço, inscrições expiradas e falhas; recebimento exige confirmação no aparelho.
- Sem publicação ou envio real nesta entrega. [Escopo, critérios e validações](docs/releases/v6.67.0-notificacao-individual-adm.md).

# v6.66.0 — Identificação e estados locais de 2027

- Candidata local: identificação pública, manifesto, mensagens e Central preparados para 2027. Textos autenticados seguem a temporada confirmada pelo banco.
- Separa rascunhos de palpites, liga e adiamento push por participante/temporada; cadastro anterior ao login por ano da candidata. Ignora chaves legadas sem apagá-las, preservando pontuação, prazo e fluxo de adesão push.
- Sem publicação, corte de dados ou ativação de 2027 nesta entrega. [Escopo, testes e limites](docs/releases/v6.66.0-identidade-temporada-2027.md).

# v6.65.1 — Preparação do endereço permanente

- Atualiza links compartilhados e instruções da Central para `bolaorigazzo.netlify.app`; aceita prévias do nome novo sem habilitar demonstrações na produção. Não renomeia projetos, altera login remoto ou ativa 2027. Publicação condicionada à liberação e conferência do endereço. [Escopo e validação](docs/releases/v6.65.1-endereco-permanente.md).
- Operação autorizada no PR #305: descartável desativado e renomeado, produção atual renomeada com ID preservado, retornos Supabase ajustados e login Google conferido. Sem exclusão de dados ou contas.

# v6.65.0 — Abertura sem calendário completo

- Publicada pelo PR #301 em 04/12/2026, conforme o roadmap.

- Distingue classificação ainda não publicada de falha da fonte, trata calendário vazio/parcial e mantém cadastro sem time favorito. Recusa tabelas de outro ano e preserva cache válido da mesma temporada. [Escopo e evidências](docs/releases/v6.65.0-abertura-sem-calendario.md).

# v6.64.0 — Isolamento anual dos serviços

- Publicada pelo PR #300. Serviços esportivos e notificações passam a usar a temporada ativa do banco; consultas, respostas, cache e logs isolados por ano. Contexto inválido bloqueia a execução. Sem ativar 2027, carregar jogos ou alterar permissões. [Escopo e evidências](docs/releases/v6.64.0-isolamento-anual-servidor.md).

# v6.63.0 — Preparação de temporada e cadastro

- Prepara contexto anual, Standard obrigatória em 2027, limite de 30 e inicialização/recuperação administrativa restrita. Publicada pelo PR #298, com migração aplicada e conciliada; não executa a virada. [Escopo e evidências](docs/releases/v6.63.0-temporada-cadastro-2027.md).

# v6.62.0 — Pontuação por temporada

- Prepara 1 ponto total por placar exato invertido somente nos jogos de 2027, preservando a regra de 2026 e os empates diferentes de 5 pontos. Alinha cálculos e descrições. Migração conciliada e aplicativo publicado pelo PR #297. [Escopo e validação](docs/releases/v6.62.0-pontuacao-por-temporada.md).

# v6.61.6 — Progresso completo na ADM

- Evita falsas pendências quando a consulta de progresso ultrapassa 1.000 palpites. Confere páginas, total e duplicidades antes de usar os registros. [Escopo e validação](docs/releases/v6.61.6-progresso-adm-paginado.md).

# v6.61.5 — Abertura mais leve

- Prioriza a tela de destino e carrega os detalhes das partidas conforme o uso. [Nota da entrega](docs/releases/v6.61.5-abertura-mais-leve.md).

# v6.61.4 — Logo permanente RIGAZZO

- Atualiza logo, ícones, compartilhamento, Central e vinheta de abertura, mantendo a temporada 2026. [Escopo e validação](docs/releases/v6.61.4-logo-rigazzo.md).

# v6.61.3 — Palpites em aberto na ADM

- Os cards da Situação da rodada mostram quantos jogos abertos ainda precisam de palpite. [Nota da entrega](docs/releases/v6.61.3-adm-palpites-por-palpitar.md).

# v6.61.2 — Terceiro card dos Destaques do Bolão

- Mostra o Recorde por rodada enquanto a projeção carrega ou não há líder com pontuação positiva. [Nota da entrega](docs/releases/v6.61.2-terceiro-card-destaques.md).

# v6.61.1 — Destaque dos números secundários

- Aplica negrito somente aos números dos complementos dos dez novos cards de Estatísticas; preserva cálculos, textos, layout e círculo de eficiência. [Escopo e validação](docs/releases/v6.61.1-estatisticas-numeros-secundarios.md).

# v6.61.0 — Cards de Estatísticas

- Destaca pontos, palpites avaliados e participação em Meu desempenho; preserva o círculo de eficiência.
- Padroniza situação competitiva e recordes; concentra pontos e comparação com a média no cabeçalho, sem duplicar pontuação.
- Preserva cálculos, gráficos, filtros e demais telas. [Escopo e validação](docs/releases/v6.61.0-estatisticas-cards.md).

# v6.60.1 — Posse e escanteios visível

- Mostra os três cards de Posse e escanteios permanentemente, após Disciplina e antes de Evolução recente.
- Remove somente a estrutura expansível, seu estado de abertura e estilos específicos. Preserva cálculos, amostras, filtros, identidade dos cards e Conquistas expansíveis.
- [Escopo e validação](docs/releases/v6.60.1-meu-time-posse-escanteios.md).

# v6.60.0 — Meu Time simplificado

- Concentra pontos, resultados certos e exatos em Meu desempenho; reúne Perfil e Sintonia sem repetir leitura correta.
- Mostra Momentos apenas para acontecimentos concretos, sem repetir os indicadores; recolhe Conquistas inicialmente, preservando seus critérios e progressos.
- Campanha e estatísticas ficam juntas em Seu time em números, com os cards da Home e um único acesso à classificação no cabeçalho.
- Posição, pontos oficiais e saldo de gols ganham três cards no cabeçalho, com botão único Ver classificação abaixo.
- Amostras iguais aparecem uma vez por grupo; diferenças de cobertura continuam explícitas. Preserva filtros esportivos, fontes e regras de pontuação. [Escopo e validação](docs/releases/v6.60.0-meu-time-simplificacao.md).
- Evolução recente adapta a comparação a 5×5 ou 3×3 jogos; com 3 a 5 jogos mostra médias, e com menos dados informa a cobertura. Não preenche lacunas com jogos antigos.

# v6.59.0 — Estatísticas do clube no Meu Time

- Acrescenta ataque, defesa, disciplina e evolução recente com números destacados e gráficos compactos.
- Cada indicador usa o padrão dos cards de Visão Geral da Home, com ícone circular, faixa lateral, número centralizado e amostra abaixo.
- Filtros Geral, Em casa e Fora; posse e escanteios em detalhes expansíveis.
- Amostras por indicador, taxas pelos totais e comparação dos dez jogos mais recentes somente com dados válidos.
- Reaproveita dados carregados, sem novas consultas, migrações ou alterações na pontuação. [Escopo e validação](docs/releases/v6.59.0-meu-time-estatisticas.md).

# v6.58.1 — Destaque dos números no card de pontos

- Confirmados e provisórios destacam somente os números, com rótulos em cor secundária e peso normal.
- Preserva total principal, indicação de Projeção, cálculos, layout e destino Estatísticas.
- [Escopo e validação](docs/releases/v6.58.1-destaque-numeros-home.md).

# v6.58.0 — Pontos projetados na Home

- Card da rodada atual mostra confirmados mais provisórios, com indicação de Projeção e discriminação dos valores.
- Sem palpite associado a placar provisório válido, mantém pontos confirmados e apresentação anterior.
- Reutiliza pontuação e classificação de estados existentes, sem consultas ou gravações adicionais.
- Preserva demais cards, Home 2.0 e destino Estatísticas. [Escopo e validação](docs/releases/v6.58.0-home-pontos-projetados.md).

# v6.57.0 — ADM por tarefa

- Resumo operacional único e navegação por Rodada, Participantes, Ligas e Sistema; a barra filtra as áreas, inicia sem seleção e apresenta cards recolhidos, com status no topo à direita.
- Redistribui ações existentes e identifica o alcance dos indicadores; preserva os contadores da rodada.
- Uniformiza a altura dos cards recolhidos e usa seta discreta no canto inferior direito.
- Mantém alertas de Sistema acessíveis fora da área e preserva expansões durante atualizações.
- Corrige a mensagem sem próximo jogo para partidas ao vivo ou adiadas.
- Sem alteração de consultas, permissões, automações ou cálculos. [Escopo e validação](docs/releases/v6.57.0-reorganizacao-adm.md).

# v6.56.0 — Simplificação visual da ADM

- Destaca o resumo de participantes em dia nos jogos abertos com a identidade visual da ADM e compacta o acompanhamento dos jogos.
- Mantém saúde, sincronização e alertas visíveis; recolhe detalhes técnicos, totais de integridade e indicadores executivos.
- Preserva dados, ações, regras, notificações e controles de recuperação.
- [Escopo e validação](docs/releases/v6.56.0-simplificacao-interface-adm.md).

# v6.55.0 — Destinatários no acompanhamento de notificações

- Filtro Participantes/Administradores com fontes, contadores e última movimentação separados.
- Preserva rodada vigente, entrada pelo aviso em Participantes e demais filtros; a troca do público reinicia a paginação.
- Controles administrativos não contam como envios; a visão ADM explica o momento do consolidado sem usar a agenda dos participantes.
- Sem migração ou alteração dos disparos. [Contrato e validação](docs/releases/v6.55.0-filtro-destinatario-notificacoes.md).

# v6.54.0 — Consolidados dos disparos automáticos ao ADM

- Um aviso consolidado por rodada e tipo aos aparelhos ativos dos administradores, após concluir os lotes e retentativas dos participantes.
- Contagens por participante e aparelho, falhas, destino ao acompanhamento filtrado e controle separado contra duplicidade.
- Migração aditiva aplicada e conciliada no banco. Sem alteração das regras dos avisos aos participantes.
- [Contrato, validação e operação](docs/releases/v6.54.0-consolidados-push-adm.md).

# v6.53.0 — Acompanhamento de notificações na ADM

- Agrupa Enviar lembrete, Avisar por notificação e Acompanhar notificações no topo da Central de Atenção, antes dos filtros, com adaptação em telas estreitas.
- Modal somente de leitura com resumo por aparelho, próximo lembrete previsto, última movimentação, filtros e paginação de participantes/avisos.
- Agrupa aparelhos, separa baseline e distingue aceite pelo serviço de entrega ou leitura no celular.
- Consulta administrativa pelo servidor sem exposição de endpoints, chaves, contatos ou identificadores técnicos; sem migração ou alteração dos disparos.
- Detalhes: [nota da versão](docs/releases/v6.53.0-adm-acompanhamento-notificacoes.md).

# v6.52.0 — Notificações automáticas da rodada

- Prepara lembretes personalizados 12h e 2h antes do primeiro jogo para palpites ainda pendentes e abertos, com tolerância de 15 minutos.
- Prepara resumo genérico de pontos e exatos após a rodada completa, incluindo reagendados, sem restrição de horário e sem duplicação por liga.
- Reutiliza o despertar da sincronização: verificação a cada 5 minutos, independente da consulta esportiva, sem novo cron ou consulta extra à API.
- Controle aditivo com reservas, tentativas limitadas, revalidação e baseline contra resumos antigos. Envios desabilitados por padrão; migração remota aplicada e conciliada; ativação pendente.
- Detalhes: [nota de implementação e operação](docs/releases/v6.52.0-notificacoes-automaticas.md).

# v6.51.10 — Variação de posição na Home

- Card central da rodada anterior destaca posições conquistadas ou perdidas, com seta verde ou vermelha; estabilidade usa indicação neutra.
- Mantém o aproveitamento percentual abaixo, com menor destaque, e abre o Ranking da liga selecionada.
- Compara o histórico acumulado nas rodadas imediatamente anterior e precedente, sem incluir a rodada atual. Sem histórico comparável ou durante atualização dos dados, mostra —.
- Detalhes: [nota da versão](docs/releases/v6.51.10-home-variacao-rodada-anterior.md).

# v6.51.9 — Acesso à evolução pela Home

- Card Rodada anterior abre Estatísticas em Pontuação por rodada, destacando temporariamente a linha correspondente quando disponível.
- Sem linha da rodada, posiciona no título da seção.
- Card central da rodada anterior mostra aproveitamento percentual sobre os jogos avaliados, mantendo acesso aos jogos. Sem jogos avaliados, mostra —.
- Preserva o botão de Destaques e as regras de pontuação.
- Detalhes: [nota da versão](docs/releases/v6.51.9-home-acesso-evolucao.md).

# v6.51.8 — Rodada anterior na Home

- Adiciona três cards informativos da rodada imediatamente anterior entre Visão geral e Destaques do Bolão, com jogos encerrados, palpites, pontos confirmados e exatos daquela rodada.
- Identifica resultados parciais e oculta o resumo na primeira rodada ou sem jogos anteriores.
- Ranking Provisório exige rodada iniciada e não concluída; preserva intervalos entre partidas e reagendados anteriores ao vivo.
- Detalhes: [nota da versão](docs/releases/v6.51.8-home-rodada-anterior.md).

# v6.51.7 — Renovação da classificação na sessão

- Renova a classificação ao abrir a tela com consulta anterior de uma hora ou mais e enquanto ela permanece visível.
- Preserva consulta manual e tabela anterior durante atualização ou falha, evitando requisições simultâneas na sessão.
- Mantém o cache e a consulta do servidor existentes, sem migração.
- Detalhes: [nota da versão](docs/releases/v6.51.7-atualizacao-classificacao.md).

# v6.51.6 — Projeção durante a rodada aberta

- Mantém o acesso ao Ranking Provisório antes e entre jogos da rodada atual, sem exigir placar ao vivo.
- Explica quando a projeção contém apenas pontos oficiais; preserva o tratamento de reagendados ao vivo e o avanço da rodada.
- Detalhes: [nota da versão](docs/releases/v6.51.6-ranking-provisorio-rodada-aberta.md).

# v6.51.5 — Ordenação de participantes na ADM

- Adiciona ordenação por nome (A–Z), atualização mais recente ou mais antiga na Situação da rodada.
- Mantém os grupos e filtros existentes, com participantes sem data ao final nas ordenações por atualização.
- Detalhes: [nota da versão](docs/releases/v6.51.5-adm-ordenacao-palpites.md).

# v6.51.4 — Palpites encerrados completos por liga

- Terceiro destaque da Home e Home 2.0 mostra Recorde por rodada entre rodadas, com acesso ao modal correspondente.

- Pagina a consulta autorizada em lotes de 500 registros, com ordem estável e conferência da quantidade total.
- Corrige o carregamento inicial e as atualizações automáticas, que antes podiam alimentar os indicadores com apenas mil palpites; atualiza também o modal de Disputas Paralelas já aberto.
- Descarta páginas incompletas, repetidas, com falha ou de contexto antigo; aplica somente leituras completas.
- Preserva fórmulas e critérios das Disputas Paralelas, ranking oficial, permissões e dados gravados. Sem migração SQL.
- Detalhes: [nota da versão](docs/releases/v6.51.4-palpites-encerrados-completos.md).

# v6.51.3 — Destaques do Bolão

- Renomeia o cabeçalho da seção nas Homes atual e experimental para Destaques do Bolão.
- Destaca somente o nome da liga selecionada com o mesmo dourado do cabeçalho; mantém a temporada discreta.
- Preserva cards, acessos, dados e cálculos.
- Detalhes: [nota da versão](docs/releases/v6.51.3-home-destaques-bolao.md).

# v6.51.2 — Destaques reunidos na Home

- Move Ver todos os destaques da rodada para abaixo dos três cards de Destaques da liga, identificando a rodada consultada.
- Remove o resumo de Destaques da rodada de Integridade da Rodada, preservando progresso, adiamentos e agenda.
- Mantém o modal completo, disponibilidade e seleção contextual de rodada; preserva Home 2.0 e cálculos.
- Detalhes: [nota da versão](docs/releases/v6.51.2-home-unificar-destaques.md).

# v6.51.1 — Meu Time expansível na Home

- Inicia o card recolhido, com escudo, nome, posição no Brasileirão e pontos visíveis.
- Expande pelo cabeçalho para mostrar todas as informações e acessos existentes.
- Preserva aberto/recolhido durante navegação e atualizações na sessão, sem preferência permanente.
- Mantém o convite para escolher um favorito e preserva Home 2.0, tela Meu Time e cálculos.
- Detalhes: [nota da versão](docs/releases/v6.51.1-home-meu-time-expansivel.md).

# v6.51.0 — Destaques da liga nas Homes

- Adiciona cards compactos para Quem joga, resolve, Tá vindo quente e Líder da rodada, com números grandes, líderes, contexto e acesso aos detalhes existentes.
- Reutiliza as Disputas Paralelas com jogos encerrados e os Destaques agregados com pontos confirmados e provisórios para a liderança atual da liga selecionada.
- Inclui a seção imediatamente abaixo de Visão geral na Home atual, compartilhando apresentação, dados e acessos com a Home 2.0.
- Oculta cards sem dados suficientes; preserva os demais blocos da Home e as regras existentes.
- Detalhes: [nota da versão](docs/releases/v6.51.0-home-v2-destaques-disputas.md).

# v6.50.0 — Exclusão controlada de ligas

- Adiciona Excluir liga à administração central, apenas para ligas privadas arquivadas.
- Exige conferência dos registros, nome exato e confirmação de exclusão permanente; pendências impedem a operação.
- Remove somente a liga, seus membros, auditorias e designações resolvidas. Preserva contas, jogos e palpites compartilhados.
- Operação atômica com validação de permissão, revisão dos dados e proteção da Liga Standard.
- Migração aplicada e conciliada no Supabase; nenhuma liga existente foi excluída.
- Detalhes: [nota da versão](docs/releases/v6.50.0-exclusao-controlada-ligas.md).

# v6.49.1 — Ajuda contextual da Central

- Adiciona links aos guias relacionados nos modais de Disputas Paralelas, Ranking provisório e seleção de liga, em Pontuação por rodada e nas preferências de notificações do perfil.
- Inclui acesso à página inicial da Central no rodapé de Home, Ranking, Jogos, Meu Time e Estatísticas.
- Mantém tratamento discreto, foco visível e abertura em nova aba, preservando a consulta atual.
- Não altera regras, cálculos, permissões de notificações nem o conteúdo da Central.
- Detalhes: [nota da versão](docs/releases/v6.49.1-ajuda-contextual-central.md).

# v6.49.0 — Contexto pessoal na Home 2.0

- Acrescenta comparação com a média anterior por rodada e destaques de recorde pessoal no resultado de rodadas completas, reutilizando os Destaques.
- Inclui chamada pessoal para as Disputas Paralelas e acessos às abas existentes, no contexto da liga ativa.
- Oferece ajuda contextual e acesso à Central do Participante, sem iniciar vídeos automaticamente.
- Mantém a Home 2.0 experimental e restrita à ADM; preserva a Home atual e as regras de pontuação.
- Detalhes: [nota da versão](docs/releases/v6.49.0-home-v2-contexto-pessoal.md).

# v6.48.0 — Recordes por rodada

- Adiciona Recordes por rodada às Disputas Paralelas, comparando as maiores pontuações em rodadas completas de 2026 da liga selecionada.
- Mostra participante, pontos e rodada; mostra somente o melhor resultado de cada participante. Desempata por placares exatos, acertos de 5 e de 3 pontos; compartilha a posição quando todos os critérios forem iguais.
- Remove o pódio redundante da tela Ranking e o bloco explicativo longo dos recordes.
- Preserva cálculo de pontos, classificação completa e as duas disputas atuais.
- Detalhes: [nota da versão](docs/releases/v6.48.0-recordes-por-rodada.md).

# v6.47.1 — Vinheta na abertura

- Exibe a vinheta aprovada, sem som, enquanto o aplicativo inicia.
- Libera o acesso assim que a inicialização termina, mesmo antes do fim do vídeo.
- Mantém logo estático ao terminar, em falha de reprodução ou com movimento reduzido.
- Detalhes: [nota da versão](docs/releases/v6.47.1-vinheta-abertura.md).

# v6.47.0 — Central do Participante

- Adiciona a Central ao menu do usuário, abrindo em nova aba.
- Disponibiliza apresentação, funcionalidades, regras, dúvidas, busca, tutoriais e guias visuais em `/central/`.
- Detalhes: [nota da versão](docs/releases/v6.47.0-central-participante.md).

# v6.46.4 — Meu time mais compacto

- Reduz espaços internos e entre seções do card Meu time na Home, preservando fontes, informações e áreas de toque.
- Detalhes: [nota da versão](docs/releases/v6.46.4-home-meu-time-compacto.md).

# v6.46.3 — Classificação pelos últimos jogos

- Abre a classificação no clube favorito e expande seu card no celular.
- Detalhes: [nota da versão](docs/releases/v6.46.3-home-ultimos-jogos-classificacao.md).

# v6.46.2 — Favorito em um único card

- Integra dados do clube e desempenho dos palpites na Home, preservando as informações relevantes.
- Mantém ações específicas de Campanha, Jogos e Meu Time.
- Detalhes: [nota da versão](docs/releases/v6.46.2-home-favorito-unificado.md).

# v6.46.1 — Cards da Visão Geral

- Alinha títulos, números e textos nos três cards da Home atual.
- Destaca pontuação e situação dos palpites com as cores existentes.
- Detalhes: [nota da versão](docs/releases/v6.46.1-home-visao-geral.md).

# v6.46.0 — Home 2.0 experimental na ADM

- Adiciona tela contextual para avaliação pelo administrador como participante.
- Preserva a Home atual; reutiliza consultas e cálculos existentes.
- Detalhes: [nota da versão](docs/releases/v6.46.0-home-2-0-preview-adm.md).

# v6.45.3 — Rodada recente nos Destaques da Home

- Usa a rodada anterior mais recente com resultados quando a atual ainda não possui destaques.
- Preserva acesso às rodadas antigas nas Estatísticas e os cálculos existentes.
- Detalhes: [nota da versão](docs/releases/v6.45.3-home-destaques-rodada-recente.md).

# v6.45.2 — Momento com dados nas Estatísticas

- Mostra somente a média de pontos por jogo e o total de rodadas do participante no bloco de momento, com mínimo de 3 rodadas e sem tendência clara.
- Oculta o bloco em históricos menores e em tendências de alta ou queda, preservando Título atual e o restante das Estatísticas.
- Usa todos os pontos e jogos analisados do histórico; preserva o cálculo de tendência.
- Detalhes: [nota da versão](docs/releases/v6.45.2-momento-estatisticas-com-dados.md).

# v6.45.1 — Clareza da variação nas Estatísticas

- Identifica a variação da média com setas e unidade pts/jogo, além de “Média estável” e “Sem comparação anterior”.
- Explica a comparação com a rodada anterior disponível e adapta o espaço do indicador no mobile.
- Preserva os cálculos de médias e pontuação.
- Detalhes: [nota da versão](docs/releases/v6.45.1-clareza-variacao-estatisticas.md).

# v6.45.0 — Campanha dos clubes

- Adiciona modal de campanha com seletor de clube, resumo oficial e as rodadas até a atual com pontos por jogo e acumulado.
- Integra “Ver campanha” à Classificação e ao primeiro card de Meu Time, preservando o favorito do Perfil e o acesso ao próximo jogo.
- Indica dados ausentes e diferenças entre resultados calculados e classificação oficial.
- Detalhes: [nota da versão](docs/releases/v6.45.0-modal-campanha-clube.md).

# v6.44.6 — Prioridade da rodada atual nos Destaques da Home

- Prioriza os destaques da rodada atual no card principal da Home quando disponíveis.
- Mantém rodadas antigas pendentes como alternativa apenas quando a atual ainda não tem destaques e preserva seu acesso separado nas Estatísticas.
- Adiciona testes da prioridade da rodada atual e das alternativas anteriores.
- Detalhes: [nota da versão](docs/releases/v6.44.6-destaques-home-rodada-atual.md).

# v6.44.5 — Prazo de palpites no cabeçalho da rodada atual

- Mostra “Fecha em…” no card recolhido dos jogos futuros da rodada atual, inclusive com palpite salvo, e “Palpites encerrados” após o fechamento.
- Preserva os cards das outras rodadas, todos os estados já existentes e o conteúdo expandido.
- Atualiza o indicador pelo relógio existente e adiciona testes da renderização, fechamento e mudança de rodada.
- Detalhes: [nota da versão](docs/releases/v6.44.5-prazo-palpites-cabecalho.md).

# v6.44.4 — Rodada atual durante partidas em andamento

- Corrige o avanço prematuro para a rodada seguinte enquanto a rodada atual ainda tem jogos regulares pendentes.
- Mantém o contexto de pendências da ADM alinhado à rodada em andamento e preserva o acompanhamento separado de partidas antigas reagendadas.
- Adiciona testes de regressão da transição 29 → 30 e da consulta administrativa de palpites.
- Detalhes: [nota da versão](docs/releases/v6.44.4-rodada-atual-em-andamento.md).

# v6.44.3 — Seletor de rodadas com rolagem horizontal

- Exibe todas as rodadas registradas em uma faixa horizontal rolável nas telas Jogos e Palpites do participante.
- Mantém setas, botão Rodada Atual, seleção por teclado e o seletor nativo acessível.
- Alinha a rodada selecionada sem deslocar verticalmente a página.
- Detalhes: [nota da versão](docs/releases/v6.44.3-seletor-rodadas-horizontal.md).

# v6.44.2 — Contexto das rodadas e jogos reagendados

- Mantém a rodada principal do campeonato estável durante partidas reagendadas da Rodada 21.
- Expõe os jogos antigos pendentes, seus palpites e Destaques nos acessos da Home, Estatísticas, Jogos, Calendário e ADM.
- Separa pendências acionáveis de lacunas históricas no painel ADM e remove o horário antigo de partidas sem nova data.
- Migração versionada de confirmação CBF aplicada no Supabase; histórico remoto e registro canônico reconciliados.
- Detalhes: [nota da versão](docs/releases/v6.44.2-contexto-jogos-reagendados.md).

# v6.44.1 — Sincronização contínua de jogos adiados

- Mantém partidas adiadas elegíveis na manutenção periódica da API-Football.
- Reconhece nova data, retorno ao vivo ou resultado final sem preservar incorretamente `adiado_sem_data`.
- Mantém jogos encerrados e cancelados fora da manutenção e preserva horários oficialmente confirmados pela CBF.
- Prepara a atualização direcionada das quatro partidas pendentes da Rodada 21 após a publicação.
- Detalhes: [nota da versão](docs/releases/v6.44.1-sincronizacao-jogos-adiados.md).

# v6.44.0 — Eventos de substitutos no Campo

- Mantém a formação inicial e sinaliza no Campo os gols marcados por jogadores que entraram durante a partida.
- Identifica o substituto, a entrada, o gol e uma eventual saída no detalhe acionado pela camisa do titular.
- Preserva na Lista cada evento junto ao seu verdadeiro autor e suporta mais de uma troca na mesma posição inicial.
- Mantém API-Football, Supabase, cache, placares, palpites, pontuação e Ranking inalterados.
- Detalhes: [nota da versão](docs/releases/v6.44.0-eventos-substitutos-campo.md).

# v6.42.1 — Avatar no Ranking da Rodada

- Em revisão local: emblema por participante, linhas alinhadas ao Ranking oficial e liga selecionada em dourado.
- Detalhes: [nota da versão](docs/releases/v6.42.1-avatar-ranking-rodada.md).

# v6.42.0 — Destaques ao vivo e Ranking da rodada

- Integrado pelo PR #232; migração aplicada e Data API validada em produção.
- Mantém os acessos pela Home e Estatísticas e acrescenta classificação por rodada no mesmo modal.
- Apresenta fatos agregados provisórios, atualização automática, aviso de falha e transição para resultados consolidados.
- Preserva palpites individuais, Ranking oficial, históricos e resumos administrativos.
- Detalhes e validação: [nota da versão](docs/releases/v6.42.0-destaques-ao-vivo.md).

# v6.41.1 — Movimentação confiável do Ranking

- Calcula no Supabase a variação entre as duas rodadas mais recentes com resultados computáveis.
- Usa o identificador único de cada participante e os mesmos critérios de pontuação e desempate do ranking oficial.
- Elimina a dependência da lista de palpites retornada ao navegador, evitando setas incorretas quando o volume ultrapassa o limite de resposta.
- Mantém neutra a indicação de quem permaneceu na mesma posição.

# v6.41.0 — Estabilidade dos detalhes dos jogos

- Preserva card, seção de detalhes, modo Lista ou Campo, banco e resumo do jogador durante as atualizações automáticas.
- Mantém partidas próximas elegíveis para coleta e releitura de escalações quando a API ainda informa `NS/agendado` após o horário previsto.
- Mantém status, placar, relógio, palpites, pontuação e Ranking independentes dos detalhes auxiliares.

# v6.40.0 — Detalhes dos jogadores no Campo

- Simplifica os indicadores permanentes do Campo para mostrar somente os ícones de gols, cartões e substituições.
- Exibe nomes, tipos de evento e respectivos minutos em um resumo compacto ao acionar a camisa do jogador.
- Mantém apenas um resumo aberto, com fechamento por novo toque, toque externo ou tecla Escape.
- Prepara o resumo para receber futuramente estatísticas individuais, sem integrar novos dados nesta versão.
- Completa as marcações do campo com as pequenas áreas e as meias-luas.
- Preserva a visualização em Lista, o banco, as posições, os eventos esportivos e as integrações existentes.

# v6.39.9 — Refinamentos visuais das escalações

- Reforça as camisas do Atlético-MG em preto e branco e do Athletico-PR em vermelho e preto.
- Mantém os eventos na posição lateral validada e torna seu fundo mais transparente.
- Corrige defensivamente nomes externos com sequências UTF-8 interpretadas incorretamente, preservando textos já válidos.
- Mantém intactos o cache do Supabase, a API, as formações, os placares, os palpites e a pontuação.

# v6.39.8 — Gols nas escalações

- Identifica os autores dos gols ao lado dos nomes nas visualizações Lista e Campo e no banco de reservas.
- Exibe minuto, acréscimos e marcações compactas de pênalti e gol contra.
- Torna mais transparente o fundo dos eventos sobre o campo, preservando a leitura dos indicadores.
- Reutiliza os eventos já carregados da API-Football, sem novas consultas ou alterações no Supabase.

# v6.39.7 — Refinamentos de ranking e escalações

- Exibe o Ranking provisório aos participantes somente enquanto houver jogo oficialmente ao vivo com placar disponível.
- Reconhece o nome canônico `Paranaense` no tema rubro-negro das camisas do Athletico-PR.
- Organiza o banco de reservas com o mesmo padrão bilateral de nomes e eventos dos titulares.
- Afasta jogadores das bordas do campo e direciona os eventos laterais para dentro da área visível.
- Preserva cálculos, dados, Supabase, placares, palpites e pontuação.

# v6.39.6 — Eventos próximos aos jogadores na Lista

- Agrupa cartões, minutos e substituições junto ao nome do jogador na visualização em Lista.
- Mantém ícone e minuto como uma unidade, inclusive para cartões vermelhos em acréscimos.
- Preserva as escalações lado a lado e permite acomodação em uma segunda linha nas telas estreitas.
- Não altera API, Supabase, formação inicial, placares, palpites ou pontuação.

# v6.39.5 — Autores dos gols ao vivo

- Corrige a projeção de eventos quando a consulta geral da API-Football não inclui autores dos gols.
- Reaproveita a consulta detalhada já realizada durante a janela do jogo, sem aumentar o número de chamadas.
- Mantém o cache anterior quando os eventos estiverem ausentes, incompletos ou incompatíveis com o placar.
- Preserva placar, relógio, escalações, estatísticas e regras competitivas.

# v6.39.4 — Limpeza parcial da transição na Área ADM

- Remove da interface administrativa a reconciliação de mapeamentos, dispensada após o vínculo integral dos 380 jogos de 2026.
- Retira da visualização cotidiana a coleta histórica em sombra e o ensaio de corte e rollback.
- Preserva diagnóstico, sincronização, cache, cota e exportação de logs.
- Mantém intactos Functions, tabelas, evidências e mecanismos temporários de rollback até o encerramento formal da estabilização.

# v6.39.3 — Lembrete individual e clareza na Home

- Acrescenta a ação individual de notificação ao lado de WhatsApp e Ver jogos na Situação da Rodada.
- Reutiliza o modal seletivo existente com somente o participante acionado inicialmente marcado.
- Mantém a ação indisponível quando o participante não possui notificações ativas ou não tem palpites pendentes.
- Esclarece que a quantidade de placares exatos exibida na Home é acumulada no campeonato.
- Preserva backend, Supabase, regras competitivas e o fluxo coletivo de lembretes.

# v6.39.2 — Status geral de comunicação dos participantes

- Exibe na gestão de participantes quem ativou notificações e quantos aparelhos estão aptos.
- Distingue telefones informados e ausentes sem depender das pendências da rodada.
- Resume a cobertura de Web Push e celular entre os participantes ativos e aprovados.
- Protege a consulta por autorização administrativa e nunca envia endpoints ou chaves das assinaturas ao navegador.
- Preserva o fluxo seletivo de lembretes e não altera banco, RLS ou regras competitivas.

# v6.39.1 — Liga ativa no cabeçalho

- Exibe o nome da liga ativa logo abaixo da versão no cabeçalho global.
- Atualiza o identificador imediatamente após a troca de liga.
- Mantém o nome oculto antes da confirmação de um contexto de liga válido.
- Preserva o seletor no menu do usuário como único ponto de troca e não altera dados competitivos.

# v6.39.0 — Cartões, banco e substituições nas escalações

- Mantém os titulares originais nas visualizações Lista e Campo durante toda a partida.
- Exibe cartões amarelos, vermelhos e segundos amarelos junto aos jogadores identificados pela API-Football.
- Acrescenta um banco recolhível com os reservas dos dois times lado a lado e indica entradas e saídas com seus minutos.
- Atualiza eventos e detalhes durante jogos ao vivo, sem usar nomes para inferir associações ausentes.
- Preserva placares, palpites, pontuação, Ranking e estrutura do Supabase.

# v6.38.0 — Camisas dos clubes no campo tático

- Aplica às camisas vetoriais cores e padrões simplificados de cada clube.
- Representa clubes tricolores com combinações de três cores em listras ou faixas.
- Completa a cobertura visual dos 20 participantes atuais e mantém fallback neutro para clubes futuros.
- Preserva escalações, coordenadas, dados esportivos, placares, palpites e pontuação.

# v6.37.0 — Campo tático das escalações

- Adiciona o seletor `Lista | Campo` dentro da seção expansível de Escalações, mantendo a lista como visualização inicial.
- Posiciona os 22 titulares em um campo vertical a partir das coordenadas táticas oficiais da API-Football.
- Representa os jogadores com camisas vetoriais numeradas e nomes compactos, sem depender de fotografias.
- Mantém a visualização em lista quando as coordenadas estiverem ausentes, duplicadas ou inválidas.
- Preserva estatísticas, gols, placares, palpites, pontuação, sincronização e estrutura do Supabase.

# v6.36.0 — Estatísticas e escalações nos cards

- Adiciona seções expansíveis e mutuamente exclusivas de Estatísticas e Escalações abaixo dos gols.
- Normaliza posse, finalizações, chutes no gol, escanteios, impedimentos, faltas e cartões, além de formação, treinador e titulares.
- Prepara coleta detalhada agrupada para jogos próximos e ao vivo, preservando a última projeção válida.
- Cria carga protegida da Rodada 26 com manifesto e hash antes de qualquer escrita.
- Mantém os novos dados isolados de placar, status, palpites, pontuação e Ranking.

# v6.35.0 — Convite contextual para notificações

- Apresenta na Home uma janela central de ativação somente para participantes sem aparelhos habilitados.
- Solicita a permissão nativa exclusivamente após o clique em “Ativar notificações”.
- Permite adiar o convite por sete dias neste aparelho e limita sua abertura a uma vez por sessão.
- Oculta o convite em navegadores incompatíveis, com permissão bloqueada ou quando o estado das assinaturas não pôde ser confirmado.
- Reutiliza o opt-in existente sem alterar banco, disparos administrativos ou regras competitivas.

# v6.34.1 — Backfill protegido dos gols da Rodada 26

- Delimita a cobertura histórica dos autores e minutos dos gols à Rodada 26, sem criar pendência para as Rodadas 1–25.
- Prepara uma simulação somente leitura com dez consultas individuais e manifesto local verificável antes de qualquer escrita.
- Mantém a aplicação separada e protegida por hash aprovado, confirmação explícita, revalidação cadastral e bloqueio de conflitos.
- Restringe qualquer gravação à projeção de eventos, preservando jogos, placares, palpites, pontuação e Ranking.
- Distingue cobranças de pênalti perdidas dos gols efetivos na validação e na apresentação dos cards.
- Aplica no cache canônico os 187 eventos dos dez jogos da Rodada 26, com 25 gols efetivos e hashes integralmente conferidos.

# v6.34.0 — Autores e minutos dos gols nos cards

- Exibe os gols abaixo do placar no card expandido, em colunas alinhadas aos respectivos clubes.
- Identifica pênaltis e gols contra, preserva a ordem cronológica e mantém nomes longos legíveis no celular.
- Grava uma projeção normalizada dos eventos já recebidos pelo sincronismo oficial, sem nova consulta à API-Football.
- Mantém a última projeção válida quando os eventos vierem ausentes ou incoerentes e nunca usa eventos para definir placar, status ou pontuação.
- Mantém o backfill das rodadas passadas fora desta entrega, para execução posterior à aprovação do formato visual.

# v6.33.0 — Lembretes Web Push seletivos e personalizados

- Apresenta na Área ADM os participantes elegíveis antes do envio e permite selecionar os destinatários.
- Gera uma mensagem individual automática com nome, quantidade de palpites disponíveis, rodada e próximo fechamento.
- Revalida a audiência no servidor e interrompe o envio quando a situação muda desde a prévia.
- Mantém os lembretes disponíveis para partidas posteriores mesmo depois que o primeiro jogo da rodada fecha.
- Preserva o opt-in por aparelho, o limite de 100 dispositivos, a remoção de assinaturas expiradas e o envio exclusivamente manual.

# v6.32.1 — Mapeamento final da temporada na API-Football

- Consolida em uma única migração protegida os 115 jogos ainda sem vínculo com a API-Football.
- Usa rodada, mando e clubes como identidade; diferenças de horários provisórios permanecem fora da gravação cadastral.
- Exige a transição exata de 265 para 380 vínculos, unicidade das fixtures e preservação integral do estado competitivo.
- Inclui auditoria, rollback específico e teste executável do conjunto reconciliado.

# v6.32.0 — Ações de atualização mais claras

- Distingue recarga de dados do Supabase, consulta da classificação oficial, diagnóstico e sincronização esportiva.
- Renomeia as ações conforme o efeito real e informa no painel administrativo que a recarga não consulta a fonte esportiva.
- Remove da Área ADM a ação redundante de atualização do Ranking.
- Preserva as operações existentes, a sincronização automática e as regras competitivas.

# v6.31.3 — Mapeamento da API-Football para a Rodada 27

- Prepara a migração incremental dos dez vínculos aprovados pelo relatório de reconciliação.
- Protege a escrita com hash, contagens, bloqueio transacional, auditoria e hash competitivo.
- Inclui rollback específico e preserva agenda, resultados, palpites e pontuação.
- Mantém o último relatório de reconciliação visível durante a sessão administrativa.

# v6.31.2 — Reconciliação protegida da Rodada 27

- Acrescenta à Área ADM uma reconciliação administrativa e somente leitura por rodada.
- Compara identidades, mando e horários e produz dez candidatos auditáveis sem gravar mapeamentos.
- Sinaliza diferenças superiores à tolerância padrão de 30 minutos para revisão humana.
- Expõe cobertura, ambiguidades, cota, hashes e prova de zero escrita antes da migração incremental.

# v6.31.1 — Estabilização da API-Football após a Rodada 26

- Trata a manutenção sem jogos futuros mapeados como execução saudável sem chamada à API-Football.
- Preserva a última informação de cota conhecida e registra os jogos terminais e não mapeados ignorados.
- Mantém sincronizações explícitas bloqueadas quando algum jogo solicitado não possui mapeamento completo.
- Acrescenta recorte por rodada à reconciliação somente leitura e diagnóstico seguro de respostas recusadas pelo fornecedor.
- Registra a conclusão íntegra da Rodada 26 e mantém o mapeamento e o preflight da Rodada 27 como portões independentes.

# v6.31.0 — Lembretes manuais por Web Push

- Permite que cada participante ative ou desative lembretes no próprio aparelho, mediante autorização do navegador.
- Adiciona uma tabela isolada por RLS para assinaturas Web Push, sem derivar autorização do telefone e sem alterar dados competitivos.
- Acrescenta à Central de Atenção um disparo administrativo manual, com prévia dos destinatários e seleção recalculada no servidor.
- Mantém o WhatsApp manual, não agenda envios, não registra histórico e não adiciona cache offline.

# v6.30.0 — Jornada unificada de novos participantes

- Unifica o cadastro manual e a aprovação por convite com seleção explícita de ligas.
- Reorganiza a entrada por convite com uma única ação Google após os campos, validação com foco e time favorito recolhido.
- Exibe estados administrativos derivados de perfil, designações e associações e oferece inclusão rápida em ligas.
- Atualiza automaticamente a espera por aprovação e separa falha de ativação da decisão válida sem liga.

# v6.29.0 — Aprovação com designações pendentes de ligas

- Permite escolher uma ou várias ligas durante a aprovação global de um participante, mantendo a Liga Standard apenas como sugestão.
- Registra a intenção de forma privada e aplica as associações somente depois que a identidade competitiva estiver consolidada.
- Processa novamente designações pendentes em cada acesso, sem duplicar membros ou auditoria, e preserva a exceção explícita de aprovação sem liga.
- Exibe um estado orientativo para participantes aprovados sem associação ativa, preservando palpites, jogos, resultados e pontuação.

# v6.28.0 — Administração de ligas e diretório de participantes

- Move criação e administração de ligas para um card expansível exclusivo da Área ADM; o menu do usuário mantém somente o seletor da liga ativa.
- Permite administrar qualquer liga sem trocar silenciosamente o contexto competitivo e oferece uma ação explícita para torná-la ativa.
- Adiciona busca protegida por nome, telefone ou e-mail, com contatos mascarados, seleção múltipla e inclusão ou reativação atômica de até 50 participantes.
- Mantém o gestor central como único administrador, registra cada associação na auditoria e preserva palpites, pontuação e histórico.

# v6.27.0 — Ativação e criação centralizada de ligas

- Torna o contexto da liga ativa a leitura competitiva oficial, com falha fechada e contingência explícita.
- Permite somente ao gestor central criar, renomear, arquivar e reativar ligas privadas.
- Mantém o gestor como único administrador de todas as ligas e restringe participantes à função de membro.
- Audita o ciclo de vida das ligas sem alterar palpites, jogos, resultados ou regras de pontuação.

# v6.26.0 — Gestão auditável de membros da liga

- Permite aos administradores locais adicionar participantes existentes, reativar ou inativar associações e atribuir funções dentro da própria liga.
- Registra as alterações em histórico privado, imutável pela API e acessível somente aos administradores ativos da liga.
- Protege a última administração ativa, impede alterações na própria função ou associação e serializa operações concorrentes por liga.
- Preserva contas, palpites compartilhados, resultados, pontuação e o histórico competitivo ao inativar uma associação.

# v6.25.0 — Contexto de liga na interface

- Adiciona a Liga ativa ao menu do usuário e preserva a escolha por conta.
- Oferece aos administradores locais a entrada **Administrar liga**, identificando a gestão de membros e funções como continuidade da L06.
- Faz Home, Ranking, Estatísticas, destaques, duelos e indicadores competitivos da Área ADM usarem membros e consultas protegidas da liga selecionada.
- Mantém partidas e palpites próprios compartilhados, sem adicionar `liga_id` ao salvamento da Tela de Jogos.
- Impede fallback para dados globais quando a troca de liga falha e descarta respostas assíncronas obsoletas.

# v6.24.8 — Diagnóstico da fonte esportiva oficial

- Faz a Central de Diagnóstico apresentar dinamicamente a API-Football ou a football-data.org conforme a fonte oficial ativa.
- Infere disponibilidade e última sincronização somente pelos logs do fornecedor selecionado, incluindo a identificação do fornecedor em novas falhas.
- Valida o namespace de cache correto, apresenta as cotas da API-Football e torna a exigência dos escudos compatível com o rollback.
- Reclassifica os ensaios anteriores como ferramentas avançadas de transição e cobre operação normal, rollback e ausência de evidência em testes.

# v6.24.7 — Nomes de clubes uniformes em toda a interface

- Apresenta `Mineiro` como `Atlético-MG` e `Paranaense` como `Athletico-PR` em todas as superfícies visíveis do aplicativo.
- Abrange Home, Meu Time, Perfil, Jogos, Ranking, Estatísticas, calendário, destaques e Área ADM, incluindo mensagens e descrições acessíveis.
- Preserva os nomes internos usados em armazenamento, busca, preferências, identidade e associações competitivas.
- Amplia a regressão automatizada para detectar novas exposições diretas dos nomes internos.

# v6.24.6 — Identidade visual uniforme dos clubes

- Exibe `Atlético-MG` e `Athletico-PR` também na Classificação, preservando os nomes internos `Mineiro` e `Paranaense` para associações.
- Uniformiza os nomes no cartão móvel, tabela desktop e ação expandida de consulta aos jogos do clube.
- Registra os 20 pares reais entre IDs, nomes, siglas e escudos da API-Football em uma fixture de regressão.
- Valida a assinatura dos vinte PNGs para detectar automaticamente arquivos trocados.

# v6.24.5 — Nomes canônicos na classificação da API-Football

- Mantém posições, estatísticas e IDs da classificação vindos da API-Football, mas apresenta os nomes canônicos já usados pelo Bolão.
- Deriva o catálogo dos mapeamentos dos 380 jogos, sem criar uma segunda lista manual de clubes.
- Impede a publicação de classificação com clube ausente, inesperado ou associado a nomes conflitantes.
- Uniformiza classificação, cadastro, Home, Meu Time e Ranking sem alterar os nomes armazenados nos jogos.

# v6.24.4 — Escudos locais da API-Football

- Armazena os 20 escudos do Brasileirão recebidos da API-Football como ativos estáticos do próprio Bolão.
- Faz jogos e classificação da API-Football usarem URLs locais, sem dependência do DNS de `media.api-sports.io` no navegador dos participantes.
- Impede o preflight de aprovar o corte quando a cobertura ou a disponibilidade dos 20 escudos locais estiver incompleta.
- Acrescenta ao diagnóstico a verificação real de formato, resolução e resposta HTTP dos ativos publicados.
- Registra o rollback de 2026-09-03 e mantém a football-data.org como fonte oficial até novo corte autorizado.

# v6.24.3 — Preflight enxuto do corte para API-Football

- Restringe a manutenção periódica da API-Football aos jogos não terminais, evitando regravação ampla do histórico encerrado.
- Preserva a verificação explícita por IDs usada nas janelas ao vivo e em operações administrativas controladas.
- Mantém os jogos sem mapeamento fora da escrita e informa quantos jogos terminais foram preservados.
- Prepara o preflight somente leitura da rodada 26 sem alterar variável, fonte oficial, Supabase ou produção.

# v6.24.2 — Acionador administrativo do ensaio 6B

- Adiciona à Central de Diagnóstico um acionador autenticado para o ensaio somente leitura da Fase 6B.
- Mantém o JWT encapsulado no cliente, exige confirmação humana e não o exibe nem registra.
- Apresenta cobertura das duas fontes, cota, hashes competitivos, zero escrita, rollback e hash do relatório.
- Mantém a football-data.org oficial e não executa automaticamente o ensaio, deploy ou corte.

# v6.24.1 — Ensaio protegido do corte para API-Football

- Adiciona um ensaio administrativo, explicitamente confirmado e somente leitura para comparar rodada e classificação nas duas fontes.
- Reutiliza o plano oficial da API-Football sem persistência e valida os dez mapeamentos, identidades, estados e reservas de cota.
- Comprova por hashes antes/depois que jogos e palpites competitivos permanecem intactos.
- Simula em memória a sequência de corte e rollback integral, mantendo a football-data.org oficial.
- Não realiza chamadas reais, escritas no Supabase, alteração de variável, deploy ou corte nesta entrega.

# v6.24.0 — Fundação do corte controlado para API-Football

- Adiciona seleção protegida e fail-closed da fonte esportiva oficial, mantendo a football-data.org como padrão.
- Prepara a API-Football para sincronizar jogos e classificação por meio dos IDs canônicos já mapeados.
- Separa o cache de classificação por fornecedor e identifica a fonte oficial em logs e diagnóstico.
- Bloqueia mapeamentos incompletos, conflitos de identidade, estados desconhecidos e consumo da reserva de cota.
- Mantém a ativação, o deploy de corte, o ensaio operacional e qualquer escrita real pela API-Football fora desta entrega.

# v6.23.3 — Momentos e marcos ativos de Meu Time

- Mantém o título “Momentos com o seu time” e substitui a lista de partidas por um comentário curto, contextual e bem-humorado.
- Deriva o comentário deterministicamente de palpites, acertos, confiança, sequência e fase recente do clube, sem IA ou chamada externa.
- Exibe desde o início os cinco marcos pessoais, distinguindo conquistas desbloqueadas e progresso pendente.
- Acrescenta o marco de participação “Primeiro capítulo” e preserva os critérios competitivos existentes.
- Mantém Supabase, sincronização esportiva, palpites, resultados e pontuação inalterados.

# v6.23.2 — Agendamentos divergentes

- Distingue horários confirmados, datas provisórias e adiamentos sem nova data.
- Prepara correção atômica e auditável do horário de Remo x Palmeiras sem alterar resultados ou IDs.
- Impede que a sincronização sobrescreva um horário confirmado pela CBF.

# v6.23.1 — Frases individuais nas disputas paralelas

- Acrescenta uma frase de efeito própria a cada participante nos dois rankings recreativos.
- Deriva cada texto deterministicamente de posição, proximidade, eficiência, acertos e tamanho da amostra.
- Mantém repertórios diferentes para eficiência e momento recente, com humor leve e não depreciativo.
- Preserva cálculos, ordenação, critérios, Ranking principal, palpites e Supabase.

# v6.23.0 — Disputas paralelas

- Adiciona à Tela de Ranking uma provocação compacta, sem alongar a classificação principal.
- Abre em modal os rankings recreativos “Quem joga, resolve” e “Tá vindo quente”.
- Compara eficiência com mínimo de 20 palpites e momento recente em três rodadas elegíveis.
- Usa frases determinísticas bem-humoradas e destaca o participante atual.
- Preserva integralmente Ranking oficial, pontuação, palpites, Supabase e demais telas.

# v6.22.7 — Calendário na Tela de Jogos

- Adiciona ao cabeçalho da Tela de Jogos um acesso direto ao calendário mensal existente.
- Mantém o acionador na mesma linha de “Jogos” e da rodada selecionada, reutilizando o padrão visual da Home.
- Preserva a seleção da rodada e a expansão da partida prioritária ao escolher uma data.
- Mantém palpites, filtros, pontuação, Supabase e sincronização inalterados.

# v6.22.6 — Jogo ao vivo expandido pela Home

- Faz cada confronto destacado no card Ao Vivo abrir sua rodada com o jogo correspondente expandido.
- Mantém o botão “Ver jogos” como acesso independente à Tela de Jogos completa.
- Reutiliza a navegação direta por partida e preserva foco, teclado, filtros, placares e atualização ao vivo.

# v6.22.5 — Link nas mensagens do WhatsApp

- Acrescenta o endereço oficial do bolão aos quatro modelos de mensagem individual do WhatsApp.
- Inclui o mesmo link no lembrete coletivo de palpites pendentes.
- Reutiliza a URL oficial configurada no aplicativo e preserva a edição e o envio manual das mensagens.

# v6.22.4 — Início estimado pelo horário programado

- Assume visualmente o início da partida quando o horário programado é atingido e a fonte ainda mantém o jogo como agendado.
- Exibe o relógio com `~` e limita a estimativa do primeiro tempo a `45+15`.
- Oculta o palpite no resumo retraído enquanto o placar oficial estiver indisponível, evitando que ele seja confundido com resultado ao vivo.
- Mantém o status oficial armazenado, placares, pontuação, Ranking e liberação de palpites dependentes exclusivamente dos dados confirmados.
- Faz estados oficiais posteriores prevalecerem imediatamente sobre a estimativa local.
- Corrige a interpretação de placares nulos e registra diagnóstico seguro da permissão, status, placar, minuto e gols recebidos na janela ao vivo.
- Separa disponibilidade técnica da API e atualidade dos dados, alertando jogos ainda agendados 30 minutos após o início.
- Corrige “posições”, esclarece as métricas de palpites e apresenta Atlético-MG e Athletico-PR sem alterar dados persistidos.
- Formaliza a contingência manual por duas fontes, IDs, precondições, transação e auditoria posterior.

# v6.22.3 — Atualização dos palpites encerrados

- Recarrega os palpites públicos quando uma partida passa a encerrada com placar válido.
- Atualiza imediatamente Ranking, Estatísticas, Home e o modal individual já aberto.
- Repete automaticamente a consulta após falhas temporárias, preservando os dados anteriores.
- Evita consultas adicionais enquanto não houver novos palpites liberados.
- Mantém protegidos os palpites de partidas futuras, ao vivo, adiadas ou canceladas.

# v6.22.2 — Recuperação segura do início tardio

- Usa o horário programado como referência auxiliar quando a API demora para declarar uma partida ao vivo.
- Limita a recuperação inicial a 15 minutos para proteger partidas que realmente começaram atrasadas.
- Mantém a referência contínua após a inicialização e não reaplica o horário programado no segundo tempo.
- Preserva minuto oficial, calibração por gols, limites de segurança e todas as regras competitivas.

# v6.22.1 — Relógio estimado sem deriva

- Preserva a referência temporal contínua entre sincronizações do relógio estimado.
- Evita o descarte repetido de segundos que aumentava progressivamente a defasagem.
- Mantém calibrações por minuto oficial ou gol somente quando elas avançam o relógio.
- Registra separadamente gols recebidos e gols com minuto aproveitável no diagnóstico da sincronização.
- Preserva banco, placares, palpites, pontuação, Ranking e limites de segurança existentes.

# v6.22.0 — Relógio estimado de baixo custo

- Mantém o minuto oficial como fonte prioritária e usa um relógio estimado, identificado por `~`, somente quando a API não fornece esse dado.
- Inicia a estimativa na primeira observação do jogo ao vivo, pausa no intervalo e retoma no segundo tempo.
- Permite que eventos de gol avancem a referência sem jamais fazer o relógio retroceder.
- Limita a exibição a `~45+15'` e `~90+15'`; depois disso, retorna ao estado seguro “AO VIVO”.
- Adiciona estado mínimo e aditivo no Supabase, além de indicadores operacionais no relatório da sincronização.
- Preserva placares, palpites, fechamento, pontuação, Ranking e demais regras competitivas.

# v6.21.6 — Relógio oficial pelo detalhe da partida

- Mantém a consulta compacta em lista para status e placares na janela ao vivo.
- Complementa partidas efetivamente em andamento ou no intervalo pelo recurso individual da football-data.org.
- Registra quantos detalhes foram consultados, falharam, ficaram fora do limite e retornaram minuto oficial.
- Preserva o limite de oito chamadas por sincronização, o fallback “AO VIVO” e todas as regras competitivas.

# v6.21.5 — Estado de intervalo preservado

- Preserva como `intervalo` o status `PAUSED` recebido da fonte esportiva.
- Exibe “INTERVALO” sem minuto estimado durante a pausa entre os tempos.
- Sincroniza minuto e acréscimos oficiais da fonte esportiva, sem cálculo baseado no horário de início.
- Mantém placar parcial, Ranking provisório e sincronização por minuto ativos durante o intervalo.
- Não altera banco, pontuação, fechamento de palpites ou estados terminais.

# v6.21.4 — Indicador único no card Ao Vivo

- Remove a seta branca residual dos jogos ao vivo exibidos na Home.
- Mantém somente a seta verde circular como indicação de navegação.
- Preserva placar, clubes, estado ao vivo, botão “Ver jogos” e ação do card.

# v6.21.3 — Entrada direta de placares

- Posiciona o foco no primeiro campo vazio quando um jogo editável é aberto pelo participante.
- Reforça nos celulares a solicitação de teclado numérico para os dois campos do placar.
- Mantém a abertura automática da tela sem acionar foco ou teclado.
- Preserva rascunhos, salvamento, avanço automático, limites e fechamento dos palpites.

# v6.21.2 — Assinatura luminosa dos heroes

- Leva aos heroes de Ranking, Estatísticas e Meu Time a iluminação verde lateral inspirada na Home.
- Mantém a Home como referência mais luminosa e preserva as identidades próprias de cada tela.
- Aplica o efeito internamente, sem alterar dimensões, conteúdo ou comportamento responsivo dos cards.
- Preserva cálculos, dados, Supabase, Tela de Jogos e demais componentes.

# v6.21.1 — Progresso compacto na Tela de Jogos

- Substitui os quatro blocos fixos por uma leitura única de palpites preenchidos.
- Adiciona barra proporcional e situação objetiva da rodada selecionada.
- Exibe jogos adiados, fechados e rodada parcial somente quando relevantes.
- Mantém navegação, filtros, cards, edição, fechamento e salvamento dos palpites inalterados.

# v6.21.0 — Hero híbrido de Meu Time

- Reorganiza o topo de Meu Time em identidade do clube, situação no campeonato, momento recente e próximo compromisso.
- Incorpora o próximo jogo ao rodapé interno do hero e remove o card duplicado abaixo dele.
- Separa os acessos à classificação e à Tela de Jogos em ações explícitas e acessíveis.
- Mantém o Índice de Sintonia como primeiro aprofundamento, agora em largura total.
- Preserva cálculos, dados, Supabase, palpites, pontuação e demais telas.

# v6.20.5 — Hero do Ranking harmonizado

- Aplica ao card principal do Ranking a mesma lógica estrutural do hero da Home.
- Cria no computador um painel lateral dedicado ao troféu e à pontuação, com divisor visual.
- Transforma esse painel em uma composição compacta no celular, preservando espaço e legibilidade.
- Faz “Para subir” e “Vantagem” ocuparem toda a faixa inferior do card.
- Mantém tamanho e acabamento do troféu, cálculos, Pódio, classificação, dados e Supabase inalterados.

# v6.20.4 — Topo consolidado do Ranking

- Incorpora “Para subir” e “Vantagem” ao card principal da Tela de Ranking.
- Remove o card separado “Sua posição” e reduz a repetição de posição e pontos antes da classificação completa.
- Mantém inalterada a presença decorativa do troféu no card principal.
- Preserva Pódio, setas de movimentação, Pontos e Palpites, Ranking provisório, pontuação, dados e Supabase.

# v6.20.3 — Movimentação legível no Ranking

- Remove o indicador circular do estado estável no Pódio e na Classificação completa.
- Exibe somente subida ou queda, com quantidade no computador e apenas seta no celular.
- Reconstrói a movimentação entre as duas últimas rodadas disponíveis, sem depender de armazenamento no navegador.
- Reorganiza Pontos e Palpites no celular para eliminar a sobreposição entre rótulos e valores.
- Preserva pontuação, ordenação oficial, Ranking provisório, dados, Supabase e demais telas.

# v6.20.2 — Harmonia do resumo das Estatísticas

- Reorganiza o card inicial em uma área objetiva de desempenho e um rodapé interno de largura total.
- Impede que momento, título e círculo de eficiência disputem a mesma coluna no celular.
- Restaura de forma permanentemente visível a explicação do significado do título atual.
- Mantém eficiência, pontos, participação, momento e título no mesmo card, com hierarquia mais clara.
- Preserva cálculos estatísticos, pontuação, dados, Supabase e demais telas.

# v6.20.1 — Consolidação da tela de Estatísticas

- Reúne “Meu desempenho” e “Seu momento” em um único card inicial mais compacto.
- Mantém eficiência, participação, leitura do momento e título atual sem repetir um card completo.
- Ordena o Histórico do Ranking da rodada mais recente para a mais antiga.
- Substitui a classificação duplicada por um acesso à tela completa de Ranking.
- Move ressalvas informativas para o final da tela e mantém alertas de dados inválidos no topo.
- Preserva cálculos estatísticos, pontuação, dados, Supabase e demais telas.

# v6.20.0 — Detalhes da recuperação competitiva

- Explica cada ocorrência no card administrativo com jogo, rodada, valores preservados e atuais e uma descrição curta e determinística.
- Separa alterações posteriores registradas, pendências de conferência e impactos em checkpoints, evitando tratar toda diferença histórica como problema atual.
- Permite registrar a conferência administrativa somente nas pendências reais, com identificação do administrador e horário preservados em área privada.
- Mantém jogos, palpites, snapshots, pontos e posições inalterados; não introduz restauração automática.
- Restringe leitura e conferência detalhadas a administradores ativos e aprovados e não retorna palpites individuais ou dados pessoais.

# v6.19.3 — Harmonia visual dos cards administrativos

- Uniformiza largura, preenchimento, cantos e espaçamento vertical dos cards da Central de Atenção ao Dashboard executivo.
- Padroniza escala dos títulos, alinhamento dos cabeçalhos, textos introdutórios e retorno à navegação rápida.
- Harmoniza o acabamento dos cards recolhidos sem impor alturas fixas ao conteúdo dinâmico.
- Preserva funcionalidades, ordem, conteúdo, identidade visual, Supabase e demais telas.

# v6.19.2 — Ranking provisório permanente na Área ADM

- Adiciona às Ações rápidas administrativas um acesso permanente ao modal existente do Ranking provisório.
- Permite ao administrador consultar a projeção da rodada atual mesmo sem jogos ou resultados em andamento.
- Preserva o critério de disponibilidade da Home e da Tela de Ranking para participantes comuns.
- Mantém cálculo, dados agregados, Supabase, pontuação oficial e demais experiências do modal inalterados.

# v6.19.1 — Preview sintético do Ranking provisório

- Permite abrir uma demonstração do modal com `?preview=ranking-provisorio` em localhost e Deploy Previews da Netlify.
- Usa somente participantes, placares e posições fictícios, sem autenticação ou consulta ao Supabase.
- Identifica visualmente o conteúdo como demonstração sintética e permite reabrir o modal após fechá-lo.
- Explicita em cada linha a comparação entre posição oficial e provisória, além da variação já indicada por setas.
- Ignora explicitamente o parâmetro no domínio oficial de produção.

# v6.19.0 — Ranking provisório

- Adiciona um modal compartilhado entre Home e Ranking para projetar a classificação durante uma rodada em aberto.
- Considera resultados encerrados, placares ao vivo e partidas suspensas com placar válido; jogos futuros ou adiados sem placar contribuem com zero temporário.
- Calcula a projeção em uma RPC agregada que não revela palpites individuais nem persiste pontos provisórios.
- Mantém Ranking oficial, Estatísticas, Destaques, histórico, compartilhamentos e snapshots isolados da projeção.

# v6.18.2 — Autorização centralizada no Supabase

- Fixa o Supabase JS em `2.110.9` no pacote e no carregamento pelo CDN.
- Remove do cliente a lista fixa de participantes e o e-mail administrativo de compatibilidade.
- Faz a primeira carga administrativa usar o cadastro individual ativo e aprovado retornado pelo Supabase.
- Remove a exceção `ADMIN_EMAILS` das Netlify Functions; ações administrativas exigem cadastro ativo, aprovado e marcado como administrador.
- Mantém tabelas, migrações, RLS, dados, regras de palpites e pontuação inalterados.

# v6.18.1 — Contratos e rastreabilidade

- Formaliza o fechamento dos palpites 30 minutos antes de cada partida, alinhando as fontes oficiais ao comportamento existente no cliente e no Supabase.
- Registra a restauração das siglas de três letras abaixo dos escudos nos cards recolhidos da Tela de Jogos.
- Renova o identificador de cache dos ativos para distribuir a correção visual integrada pelo PR #114.
- Substitui orientações SQL antigas por mensagens operacionais baseadas no diagnóstico e nas migrações versionadas.
- Preserva fechamento, pontuação, banco, autenticação, sincronização e demais comportamentos funcionais.

# v6.18.0 — Sincronização ao vivo por minuto

- A função agendada passa a verificar a janela de jogos a cada minuto.
- Durante a janela, a football-data.org recebe somente os IDs das partidas próximas ainda não terminais.
- A sincronização completa permanece disponível para manutenção a cada seis horas e para a ação administrativa manual.
- Sessões abertas passam a reler o Supabase a cada minuto, sem chamar automaticamente a API externa.
- Logs distinguem o modo ao vivo do modo completo e registram quantas partidas foram solicitadas.

# v6.17.6 — Fallback de resultado final

- Corrige a URL usada para consultar o detalhe de uma partida encerrada sem placar completo na listagem da competição.
- O fallback passa a reutilizar explicitamente a base oficial configurada para a football-data.org.
- Adiciona teste direto para a composição da URL de detalhe.
- Frequência, janela, fornecedor, banco e política de gravação permanecem inalterados.

# v6.17.5 — Centralização da sincronização automática

- A sincronização automática com a fonte esportiva passa a pertencer exclusivamente ao agendamento do Netlify.
- Sessões comuns e administrativas continuam relendo os jogos no Supabase sem chamar automaticamente a API externa.
- O botão administrativo de sincronização manual permanece disponível como contingência autenticada.
- Frequência do agendamento, Functions, Supabase, fornecedor e regras competitivas permanecem inalterados.

# v6.17.4 — Atualização de jogos em sessões abertas

- O navegador passa a reler o Supabase perto do horário das partidas, sem depender de já conhecer um jogo como ao vivo.
- A Home acompanha as mudanças de status e placar recebidas pela atualização silenciosa.
- O retorno a uma aba visível verifica imediatamente se os jogos precisam ser atualizados.
- Requisições simultâneas de atualização são bloqueadas na mesma sessão.
- A API externa, as Netlify Functions, o Supabase e as regras competitivas permanecem inalterados.

# v6.17.3 — Ações alinhadas nos cards dos participantes

- Posiciona o botão compacto de WhatsApp à esquerda e o acesso aos jogos à direita, na mesma linha.
- Mantém a correção de recorte do frame superior introduzida na `v6.17.2`.
- Preserva cards externos, modal, modelos de mensagem, dados e demais telas.

# v6.17.2 — Correção do recorte nos detalhes dos participantes

- Impede que o botão invisível de detalhes recorte o ícone, o nome e o contador de palpites.
- Restringe a correção à Situação da Rodada na Central de Atenção administrativa.
- Preserva cards, posições, botão WhatsApp e demais telas do aplicativo.

# v6.17.1 — Ajustes visuais no WhatsApp e cadastro

- Reduz o arredondamento somente do botão de WhatsApp exibido na Situação da Rodada.
- Garante contraste consistente para texto, cursor, placeholder e preenchimento automático nos campos do cadastro inicial.
- Preserva os cards, os demais botões e o fluxo funcional de cadastro.

# v6.17.0 — WhatsApp na Situação da Rodada

- Adiciona o botão individual de WhatsApp aos cards dos participantes na Central de Atenção.
- Reutiliza o mesmo modal, os mesmos modelos e a mesma confirmação existentes na Lista de Participantes.
- Mantém o acesso aos detalhes dos palpites como ação independente no restante do card.
- Desabilita a ação quando não há celular válido e preserva o envio exclusivamente manual.

# v6.16.0 — Proteção de recuperação no painel ADM

- Adiciona um card administrativo entre Integridade dos Dados e Dashboard executivo.
- Exibe status, última captura, cobertura de jogos e palpites, checkpoint e divergências.
- Mantém o schema privado inacessível diretamente e libera somente um resumo agregado para administradores ativos e aprovados.
- Não executa restauração automática nem substitui o backup integral do Supabase.

# v6.15.2 — Acesso consistente aos perfis no Ranking

- Substitui a autorização legada por lista fixa por uma verificação dinâmica de participante ativo e aprovado.
- Corrige perfis duplicados, palpites zerados e ausência de escudos para participantes comuns no Ranking.
- Preserva pontos, posições, perfis, palpites e resultados existentes.

# v6.15.1 — Time favorito consistente no Ranking

- Exibe no Ranking o time favorito informado durante a solicitação, mesmo antes do primeiro acesso após a aprovação.
- Prioriza o perfil consolidado e usa o cadastro de autorização como fallback por identidade normalizada.
- Mantém Ranking e ADM consistentes sem alterar pontos, posições, palpites ou dados do Supabase.

# v6.15.0 — Recuperação competitiva

- Preserva o primeiro placar final válido e a identificação mínima de cada jogo encerrado.
- Preserva os palpites vinculados ao jogo na mesma transação do snapshot.
- Registra alterações posteriores de status ou placar sem bloquear a sincronização.
- Cria baseline da implantação e checkpoints de pontuação e posições quando uma rodada fica integralmente encerrada.
- Mantém os dados de recuperação em schema privado, imutável para o fluxo normal e sem exposição pela aplicação.

# v6.14.2 — Preservação de resultados encerrados

- Impede que uma regressão isolada da fonte externa apague o status e o placar de uma partida já encerrada.
- Registra a divergência nos logs da sincronização para revisão administrativa.
- Mantém a remoção automática de placares incompatíveis em partidas que nunca estiveram encerradas.
- Versiona a restauração auditável dos oito resultados confirmados da rodada 20.
- Preserva palpites, regras de pontuação, rodadas 19 e 21, autenticação, RLS e interface.

# v6.14.1 — Time do coração na gestão de participantes

- Mostra o escudo e o nome do time do coração de cada participante na Área ADM.
- Usa o perfil atual como fonte prioritária e preserva a escolha feita durante uma solicitação ainda pendente.
- Mantém as iniciais e informa claramente quando o time do coração não foi escolhido.
- Preserva ações administrativas, dados, permissões, Ranking, Home, Meu Time e Jogos.

# v6.14.0 — Explicação da movimentação no Ranking

- Explica por que o participante subiu ou caiu após uma rodada.
- Identifica participantes ultrapassados ou que passaram à frente e compara a pontuação da rodada.
- Trata empates pelos critérios oficiais e limita a quantidade de nomes para preservar a leitura no celular.
- Reutiliza o fato existente no modal de Destaques, sem criar card, tela ou serviço externo.
- Preserva integralmente a classificação oficial, a Home, Jogos, Área ADM e Supabase.

# v6.13.0 — Calendário Interativo de Partidas

## Adicionado

- Calendário mensal acessível pela Home, com quantidade de jogos por dia e indicação do time favorito.
- Navegação de um toque para a rodada e a partida mais relevante da data selecionada.
- Tratamento específico para partidas adiadas que aguardam nova data.
- Motor determinístico e testes para agrupamento por data, fuso horário e prioridade do destino.

## Preservado

- Estrutura visual da Tela de Jogos, regras de palpites, pontuação, Área ADM e Supabase.
- Organização original das partidas por rodada.

# v6.12.0 — Acesso histórico aos Destaques da Rodada

## Adicionado

- Acesso aos Destaques da Rodada diretamente pelo histórico de pontuação nas Estatísticas.
- Identificação visual e acessível de cada rodada como ação disponível.
- Cobertura automatizada para impedir mistura de jogos e resultados entre rodadas históricas.

## Preservado

- O mesmo modal, motor determinístico e tratamento de rodadas consolidadas ou com jogos adiados.
- Home, Tela de Jogos, Área ADM, Supabase e regras de pontuação permanecem inalterados.

# v6.11.3 — Contexto dos jogos adiados nas Estatísticas

- O card “Qualidade das Estatísticas” explicita que a contagem abrange a temporada.
- Lista cada partida adiada com seu confronto e sua rodada original.
- Mantém inalteradas as regras de classificação e os cálculos estatísticos.

# v6.11.2 — Refinamentos de layout desktop

- Organiza cada rodada do duelo em uma faixa de contexto e outra de confronto no desktop.
- Alinha os placares recentes às mesmas três colunas dos indicadores oficiais.
- Mantém os cinco destinos da barra flutuante em uma única linha no computador.
- Preserva cálculos, resultados, navegação e experiência mobile.

# v6.11.1 — Refinamentos de layout mobile

- Mantém os cinco destinos da barra flutuante organizados em uma linha no modo paisagem.
- Reequilibra identidade e indicadores nos cards da classificação completa.
- Separa contexto e placar nas últimas rodadas do duelo em telas estreitas.
- Preserva navegação, regras, dados e padrões visuais existentes.

# v6.11.0b — Rodadas do duelo em destaque

- Aplica à seção “Últimas Rodadas” a mesma linguagem visual dos indicadores oficiais.
- Adiciona selo de rodada, placares maiores, selo VS e destaque do vencedor.
- Integra o histórico completo ao card e mantém empates e rodadas parciais claramente identificados.

# v6.11.0a — Refinamento visual do duelo

- Reforça a comparação lado a lado com avatares, ícones, números maiores e selo VS.
- Evidencia o melhor resultado de cada indicador e apresenta um resumo compacto das vantagens.
- Mantém regras, dados e estrutura geral do Duelo entre participantes inalterados.

# v6.11.0 — Duelo entre participantes

## Adicionado

- Aba “Comparar comigo” no modal de palpites do Ranking.
- Placar recreativo por rodadas vencidas, empates e indicadores oficiais lado a lado.
- Títulos temporários, frase divertida e momento do duelo produzidos por regras determinísticas.
- Histórico recente e expansão das rodadas comparáveis.
- Motor independente e testes automatizados para o confronto.

## Segurança e experiência

- Somente partidas oficialmente encerradas e palpites públicos entram nos cálculos.
- Rodadas com apenas jogos adiados são identificadas como parciais.
- Home, Tela de Jogos, Área ADM, Supabase e regras de pontuação permanecem inalterados.

# v6.10.0d — Resumo administrativo da rodada

## Adicionado

- Prévia editável do resumo coletivo da rodada com até três Destaques e Top 3.
- Identificação consolidada ou provisória, com quantidade de jogos considerados e adiados.
- Ações para restaurar, copiar e compartilhar manualmente o texto.

## Alterado

- “Compartilhar classificação” foi substituído por “Compartilhar resumo da rodada”, evitando ações redundantes.

## Preservado

- A funcionalidade é exclusiva da Área ADM; a Home e o modal dos participantes não foram alterados.
- Não há envio automático, persistência de mensagens ou integração externa nova.

# v6.10.0c — Destaques em rodada com jogos adiados

## Corrigido

- Rodadas parcialmente concluídas não retrocedem para a rodada anterior quando restam apenas jogos adiados.
- Quando a Home já avançou para uma rodada futura, os Destaques localizam primeiro a rodada parcial elegível mais recente.
- A Home e o modal identificam o caráter provisório dos destaques e quantos jogos foram considerados.
- Fatos variáveis recebem a qualificação “até agora”.

## Preservado

- Jogos adiados continuam excluídos do cálculo.
- Rodadas ao vivo ou ainda normalmente em aberto continuam sem narrativa parcial.

# v6.10.0b — Destaques da Rodada na Home

## Adicionado

- Faixa compacta com até dois destaques no card de Integridade da Rodada.
- Modal com desempenho pessoal, impacto no ranking, destaques coletivos e origem dos dados.
- Chamada contextual para a última rodada após seu encerramento ou durante pausas superiores a sete dias.

## Segurança e experiência

- Destaques completos aparecem somente para rodadas consolidadas.
- Palpites futuros, ao vivo e adiados permanecem protegidos.
- Ordem, Hero, Visão Geral, partidas ao vivo, Top 3 e Meu Time permanecem inalterados.

# v6.10.0a — Motor de Destaques da Rodada

## Adicionado

- Motor puro e determinístico de fatos pessoais e coletivos por rodada.
- Evidências rastreáveis para pontuação, ranking, movimentos, placares exatos e contexto individual.
- Tratamento explícito de empates, jogos não pontuáveis, dados insuficientes e rodadas provisórias.
- Cobertura automatizada dos principais cenários do motor.

## Preservado

- Home, Tela de Jogos e demais interfaces.
- Regras de pontuação, Supabase, Netlify Functions e dados históricos.
- Ausência de IA generativa e de compartilhamento automático.

# v6.9.0e — Ranking Mobile sem Sobreposição

## Corrigido

- Elimina a sobreposição entre pontos e a ação de palpites na classificação mobile.
- Reserva uma faixa horizontal exclusiva para os indicadores à direita.
- Limita nomes longos ao espaço disponível com reticências, sem aumentar a altura dos cards.

## Preservado

- Classificação e ação no desktop.
- Modal, pontuação, sigilo dos palpites e infraestrutura.

# v6.9.0d — Densidade e Descoberta no Ranking Mobile

## Ajustado

- Reduz a altura dos cards da classificação completa no celular.
- Mantém pontos e acesso aos palpites na mesma faixa vertical à direita.
- Transforma `Palpites`, quantidade e olho em uma única cápsula visualmente clicável.
- Preserva área de toque mínima de 44 pixels, foco e rótulo acessível.

## Preservado

- Classificação e ação no desktop.
- Modal, pontuação, sigilo dos palpites e infraestrutura.

# v6.9.0c — Harmonia do Ranking Mobile

## Ajustado

- Reorganiza a ação de consulta dos palpites na classificação mobile.
- Exibe **Palpites**, quantidade e ícone de visualização de forma compacta abaixo dos pontos.
- Remove o texto repetitivo **Ver palpites** dos cards no celular.
- Reduz a altura ocupada pela ação sem comprometer a área de toque.

## Preservado

- Classificação e ação no desktop.
- Modal, acessibilidade, regras de pontuação e proteção dos palpites.

# v6.9.0b — Alinhamento e Destaque dos Palpites

## Ajustado

- Centraliza o placar apostado exatamente abaixo do resultado da partida.
- Exibe em verde as pontuações de 1, 3 e 5 pontos.
- Preserva em dourado a pontuação de 10 pontos e o selo **Placar exato**.
- Mantém a pontuação zero com apresentação neutra.

# v6.9.0a — Refinamento do Modal de Palpites

## Ajustado

- Exibe os escudos dos clubes ao lado dos respectivos nomes nos confrontos.
- Substitui o seletor simples pelo padrão visual da tela Jogos.
- Acrescenta navegação por setas, faixa numérica e botão **Rodada Atual**.

## Preservado

- Rodada inicial com partidas oficialmente encerradas.
- Sigilo dos palpites ainda protegidos e regras de pontuação.
- Tela de Jogos e seu estado de rodada independente.

# v6.9.0 — Transparência dos Palpites

## Adicionado

- Ação de consulta na coluna **Palpites** da classificação.
- Modal individual com seletor de rodada, resultado, palpite e pontos.
- Visualização adaptada aos cards da classificação no celular.
- Visão segura do Supabase restrita a partidas oficialmente encerradas.

## Preservado

- Sigilo dos palpites em jogos futuros, ao vivo, adiados ou cancelados.
- Fechamento, edição, pontuação e identidade canônica por `user_id`.
- Tela de Jogos, comparação coletiva e gamificação das Estatísticas.

# v6.8.0 — Cadastro Consolidado

## Adicionado

- Formulário de cadastro integrado à tela inicial do convite.
- Nome de exibição obrigatório antes do login Google.
- Telefone com WhatsApp opcional e normalizado.
- Time favorito opcional selecionado na lista oficial de clubes.
- Persistência temporária dos dados durante o redirecionamento OAuth.
- RPCs versionadas para solicitar participação e criar o perfil completo após a aprovação.

## Preservado

- E-mail originado exclusivamente da conta Google.
- Aprovação administrativa e limite configurável de participantes.
- Privacidade do telefone, identidade por `user_id` e dados históricos.
- Regras de palpites, pontuação, ranking e Tela de Jogos.

# v6.7.1b — Indicação Visual no Card Meu Time 2.0

## Corrigido
- Restaura o chevron permanente no card principal da tela Meu Time.
- Mantém clique, toque, foco por teclado e navegação para a tabela do campeonato.
- Nenhum outro card, regra de negócio ou fluxo foi alterado.

# v6.7.1a — Atualização de Versionamento

- Identificadores oficiais do aplicativo sincronizados em `v6.7.1a`.
- Nenhuma alteração funcional.

# v6.7.1 — Limite Configurável de Participantes

## Adicionado
- Configuração administrativa do número máximo de participantes ativos.
- RPCs seguras para consultar e atualizar o limite no Supabase.
- Contador de vagas e estado de limite atingido na Área ADM.
- Feedback de processamento, sucesso e erro no fluxo de aprovação.

## Ajustado
- A regra fixa de 10 participantes é substituída por validação configurável no banco.
- Aprovações concorrentes são serializadas para preservar o limite.
- Botão Aprovar é desabilitado quando não há vagas.

## Corrigido
- Erros de `event.target.closest is not a function` nas microinterações de ponteiro.

# v6.7.0b — Consolidação da Integridade da Rodada

## Adicionado
- Apresentação centralizada dos estados da rodada a partir de `roundLifecycleSummary()`.
- Card Integridade da Rodada na Home, evoluindo o componente já existente.
- Segmentos e contagens próprias para partidas adiadas e canceladas.
- Selo de integridade na tela de Estatísticas.
- Resumo operacional da integridade na Área ADM.

## Ajustado
- Jogos adiados deixam de compor a contagem de partidas futuras na Home.
- Próximo jogo ignora partidas adiadas e canceladas.
- Mensagens de dados provisórios são exibidas somente quando aplicáveis.

# v6.7.0a-r2 — Correção dos Escudos no Card de Jogos Adiados

- Normaliza os escudos no card expansível da Área ADM.
- Limita largura e altura dos escudos em desktop e celular.
- Mantém proporção com `object-fit: contain` e evita que imagens ultrapassem o card.

# v6.7.0a — Gestão Inteligente de Jogos Adiados

## Adicionado
- Card expansível na Área ADM com detalhamento das partidas adiadas, incluindo confrontos, programação original e local.
- Estado consolidado de rodada com status parcial e indicador provisório.
- Filtro de partidas adiadas.
- Comunicação específica nos cards, Ranking e Administração.

## Corrigido
- Jogos adiados deixam de ser contados como fechados ou próximos.
- Jogos adiados não são abertos automaticamente para palpite.
- Palpites permanecem bloqueados após o adiamento, inclusive quando a API alterar a data.

# v6.6.0 — Projeto JARVIS

- Nova identidade visual oficial baseada na Série 4.1.
- Marca aplicada ao cabeçalho, carregamento, apresentação, favicon e PWA.
- Ativos vetoriais, ícones e imagem social adicionados.
- Nenhuma alteração nas regras de negócio.

# v6.5.3 — Comunicação individual via WhatsApp

- Adiciona botão **WhatsApp** à gestão de cada participante com celular válido.
- Inclui modelos de lembrete de palpites, fechamento da rodada, aprovação e boas-vindas.
- Permite editar livremente a mensagem antes de abrir o WhatsApp.
- Mantém o envio individual, manual e sob confirmação do administrador.
- Não cria histórico, automações, disparos em massa ou novos campos de consentimento.

# v6.5.2 — Simplificação do menu do usuário

## 6.5.2 — Auditoria de identidade dos participantes

- Ranking e identificação do usuário atual priorizam `user_id`.
- Contagens de palpites mantêm identidade canônica após salvamento.
- Fallback por nome fica restrito à compatibilidade com registros legados.
- Redução do risco de duplicação após alteração do nome de exibição.


- remove a opção redundante “Meu time” do menu da conta;
- mantém “Meu perfil” como acesso aos dados pessoais e preferências;
- preserva “Meu Time” na navegação principal inferior, onde permanece a experiência esportiva completa.

## [6.5.1] - 2026-07-28

### Adicionado
- Botão **Deletar** ao lado da ação de ativação/desativação na gestão de participantes.
- Confirmação em duas etapas, incluindo digitação exata do nome do participante.
- Função segura no Supabase para apagar perfil, autorização e palpites do participante.

### Segurança
- A exclusão é restrita ao administrador autenticado.
- O administrador não pode excluir o próprio cadastro nem outro administrador por essa tela.
- A conta Google/Supabase Auth não é apagada; apenas os dados do usuário dentro do bolão.

## [6.5.0e] - 2026-07-28

### Corrigido
- Consolida nomes históricos e atuais pelo `user_id`, evitando participantes duplicados após renomear o perfil.
- Reassocia palpites públicos, contagens, ranking, Home, estatísticas e demais cards ao nome canônico atual.
- Mantém apenas uma identidade por participante sem alterar palpites encerrados no banco.

## [6.5.0e] - 2026-07-28

### Corrigido
- Remove a atualização retroativa da coluna `usuario` em palpites encerrados, que acionava a proteção de prazo e abortava a alteração do nome.
- Mantém os palpites históricos intactos e resolve o nome atual do participante pelo `user_id`.
- Normaliza, após cada carregamento, os nomes usados em Ranking, Home, Estatísticas e demais telas.
- Preserva a alteração de celular e a confirmação real da persistência no Supabase.

## v6.4.0b — Meu Time 2.0

- Nova tela dedicada **Meu Time** na navegação principal.
- Contexto compartilhado do clube favorito com classificação, forma e próximo jogo.
- Estatísticas pessoais completas nos jogos do clube.
- Índice de Sintonia e Perfil do Torcedor.
- História da Temporada e conquistas contextuais.
- Card da Home passa a direcionar para a experiência Meu Time.
- Personalização permanece informativa e não altera pontuação ou vantagem competitiva.

## v6.3.0 — Final — Polimento da Experiência

- Novo card Momento do Participante.
- Títulos dinâmicos conforme o desempenho.
- Recomendações personalizadas e linguagem mais humana.
- Regularidade apresentada com leitura visual por estrelas.
- Insights analíticos complementares movidos para área expansível.
- Refinamentos visuais, responsivos e de acessibilidade.

# Changelog

## [6.3.0f1] — Reestruturação visual da Tela de Estatísticas

- Reorganização da tela por prioridade de leitura.
- Painel executivo reduzido aos quatro indicadores essenciais.
- Evolução por rodada promovida e inclusão da maior evolução.
- Remoção visual de comparações e sequências redundantes.
- Recordes e medalhas consolidados em um único bloco com abas.
- Insights limitados aos três cartões prioritários já existentes.
- Nenhuma alteração nas regras de pontuação ou nas demais telas.


Todas as alterações relevantes do projeto são registradas aqui. Os relatórios detalhados de cada entrega permanecem em `docs/releases/`.

## [6.3.0f1] — Dashboard Analítico

### Adicionado
- painel executivo com posição, distância para o líder, percentil e regularidade;
- recordes pessoais e sequências;
- comparação direta com participantes próximos;
- medalhas automáticas com estados conquistado e bloqueado;
- novos insights interpretativos calculados localmente;
- estados vazios e layout responsivo.

### Preservado
- Tela de Jogos e demais áreas fora de Estatísticas;
- regras de pontuação, Supabase e Netlify Functions.

## [6.3.0e] — Histórico do Ranking

### Adicionado
- posição acumulada após cada rodada encerrada;
- melhor e pior colocação;
- maior subida e maior queda;
- pontos acumulados e comparação com os demais participantes;
- estados vazios seguros e refinamento mobile.

### Preservado
- Tela de Jogos congelada funcionalmente na `v6.3.0d5`;
- Home, Ranking principal, ADM, login, navegação e regras de pontuação.

## [6.3.0d5] — Refinamentos da Tela de Jogos

### Adicionado
- botão contextual `Salvar e próximo →` ou `Salvar palpite`;
- avanço automático para o próximo jogo sem palpite;
- exibição do local em até duas linhas.

## [6.3.0d1–d4] — Estabilidade e salvamento dos palpites

- preservação de rascunhos;
- atualização leve sem recolher cards;
- salvamento individual e salvamento em lote;
- avanço automático entre jogos.

## [6.3.0d] — Perfil inteligente

- desempenho por tipo de resultado;
- clubes de maior pontuação e maior dificuldade;
- painéis analíticos e testes específicos.

## [6.3.0c] — Evolução e insights

- evolução por rodada;
- tendência recente;
- insights automáticos;
- hotfix de auditoria e integridade de placares.

## [6.3.0a–b] — Base estatística

- reconstrução e validação dos indicadores;
- melhoria de clareza, eficiência e confiabilidade.

## [6.2.x] — Administração e integridade

- Centro de Controle;
- pendências da rodada;
- refinamento da Área ADM;
- diagnóstico e integridade dos dados.

## [6.1.x] — Interface premium

- componentes base;
- identidade visual premium;
- tema do torcedor;
- correções de build do Netlify.

## Histórico anterior

O histórico detalhado das versões anteriores permanece documentado nos relatórios existentes e no histórico Git.

## [6.5.0] - 2026-07-28

### Adicionado
- Tela de edição dos dados do participante, com nome e celular opcional.
- Link público de cadastro com aprovação posterior do administrador.
- Estados de solicitação pendente, aprovada, recusada e inativa.
- Ações de aprovação e recusa na Área ADM.
- Migração SQL em formatos SQL e TXT.

### Segurança
- Usuários pendentes não acessam as telas internas nem os palpites.
- Celular não é carregado nas telas públicas do aplicativo.
- Alterações de nome são vinculadas ao `user_id`.


### v6.6.0 — Correção de fidelidade da marca JARVIS
- Substituição da reconstrução vetorial incorreta pelo PNG oficial aprovado.
- Aplicação direta no cabeçalho, carregamento e apresentação.
- Derivação técnica de favicon e ícones PWA sem alteração do desenho da marca.
# v6.43.0 — Encerramento da transição para API-Football

- Consolida a API-Football como única fonte operacional de jogos e classificação.
- Remove o fallback para football-data.org e as Functions temporárias de sombra, ensaio e reconciliação.
- Preserva cache, snapshots, auditorias, migrações, mapeamentos e proteções contra regressão.
- Registra a auditoria saudável da Rodada 27 e mantém a retirada das variáveis antigas da Netlify como etapa pós-deploy.
- Detalhes: [nota da versão](docs/releases/v6.43.0-encerramento-transicao-api-football.md).

# v6.43.1 — Rodada atual no diagnóstico ADM

- A Central de Diagnóstico mostra a rodada atual do Bolão calculada dos jogos carregados, sem depender do campo ausente na classificação da API-Football.
- O roadmap registra a transição para API-Football como encerrada após a validação em produção e a remoção das variáveis antigas da Netlify.
