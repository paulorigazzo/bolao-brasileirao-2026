const $ = id => document.getElementById(id);
const format = value => new Intl.NumberFormat('pt-BR').format(value);
let catalog = [];
let season = null;
let request = 0;

async function readJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error('Dados indisponíveis.');
  return response.json();
}

function validateSeason(data, year) {
  const integer = value => Number.isSafeInteger(value) && value >= 0;
  if (data?.formato !== 1 || data.ano !== year || data.liga !== 'Liga Standard' || data.encerrada !== true || !Array.isArray(data.participantes) || !data.participantes.length) throw new Error('Temporada inválida.');
  const totals = data.totais;
  if (!totals || !['participantes', 'palpites', 'pontos', 'exatos'].every(key => integer(totals[key])) || totals.participantes !== data.participantes.length) throw new Error('Totais inválidos.');
  const ids = new Set();
  for (const [index, person] of data.participantes.entries()) {
    if (typeof person.id !== 'string' || !person.id || ids.has(person.id) || typeof person.nome !== 'string' || !person.nome.trim() || person.posicao !== index + 1 || !['pontos', 'exatos', 'avaliados'].every(key => integer(person[key])) || person.exatos > person.avaliados || person.pontos > person.avaliados * 10 || person.pontos < person.exatos * 10) throw new Error('Participante inválido.');
    ids.add(person.id);
    const previous = data.participantes[index - 1];
    if (previous && (person.pontos > previous.pontos || (person.pontos === previous.pontos && person.exatos > previous.exatos))) throw new Error('Ordem inválida.');
  }
  for (const [total, field] of [['pontos', 'pontos'], ['exatos', 'exatos'], ['palpites', 'avaliados']]) {
    if (data.participantes.reduce((sum, person) => sum + person[field], 0) !== totals[total]) throw new Error('Totais inconsistentes.');
  }
  const period = data.participacao;
  if (!period || !integer(period.primeiraRodada) || period.primeiraRodada < 1 || !integer(period.ultimaRodada) || period.ultimaRodada < period.primeiraRodada) throw new Error('Período inválido.');
  return data;
}

function metrics(target, items) {
  const fragment = document.createDocumentFragment();
  for (const [label, value] of items) {
    const group = document.createElement('div');
    group.className = 'metric';
    const term = document.createElement('dt');
    term.textContent = label;
    const detail = document.createElement('dd');
    detail.textContent = value;
    group.append(term, detail);
    fragment.append(group);
  }
  target.replaceChildren(fragment);
}

function showParticipant() {
  const person = season?.participantes.find(item => item.id === $('participante').value);
  if (!person) return;
  $('participante-titulo').textContent = `${person.nome} · ${person.posicao}º lugar`;
  metrics($('participante-numeros'), [['Posição final', `${person.posicao}º`], ['Pontos', format(person.pontos)], ['Placares exatos', format(person.exatos)], ['Palpites avaliados', format(person.avaliados)]]);
  const average = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', minimumFractionDigits: 1, maximumFractionDigits: 1 });
  $('participante-indicadores').textContent = person.avaliados > 0
    ? `Média de ${average.format(person.pontos / person.avaliados)} pontos por palpite avaliado · ${percent.format(person.exatos / person.avaliados)} de placares exatos`
    : 'Média e percentual de exatos indisponíveis: nenhum palpite avaliado.';
}

function showSeason(data) {
  season = data;
  const champion = data.participantes[0];
  $('campeao').textContent = champion.nome;
  $('campeao-resumo').textContent = `${format(champion.pontos)} pontos · ${format(champion.exatos)} placares exatos`;
  $('season-badge').textContent = `Temporada ${data.ano} · Liga Standard · Encerrada`;
  const rows = document.createDocumentFragment();
  const options = document.createDocumentFragment();
  for (const person of data.participantes) {
    const row = document.createElement('tr');
    for (const [index, value] of [`${person.posicao}º`, person.nome, format(person.pontos), format(person.exatos)].entries()) {
      const cell = document.createElement(index === 1 ? 'th' : 'td');
      if (index === 1) cell.scope = 'row';
      cell.className = index === 0 ? 'position' : index === 2 ? 'numeric points' : index === 3 ? 'numeric' : '';
      cell.textContent = value;
      row.append(cell);
    }
    rows.append(row);
    const option = document.createElement('option');
    option.value = person.id;
    option.textContent = person.nome;
    options.append(option);
  }
  $('classificacao').replaceChildren(rows);
  $('participante').replaceChildren(options);
  showParticipant();
  metrics($('totais'), [['Participantes', format(data.totais.participantes)], ['Palpites avaliados', format(data.totais.palpites)], ['Pontos distribuídos', format(data.totais.pontos)], ['Placares exatos', format(data.totais.exatos)]]);
  $('periodo').textContent = `Palpites registrados entre as rodadas ${data.participacao.primeiraRodada} e ${data.participacao.ultimaRodada}. Os números representam a participação efetiva no bolão.`;
  document.title = `Histórico ${data.ano} | Central do Bolão`;
  $('historico').hidden = false;
}

function setYear(year, replace = false) {
  const url = new URL(location.href);
  url.searchParams.set('ano', year);
  history[replace ? 'replaceState' : 'pushState'](null, '', url);
}

async function loadSeason(year) {
  const current = ++request;
  season = null;
  $('historico').hidden = true;
  $('tentar-novamente').hidden = true;
  document.title = 'Histórico do Bolão | Central do Participante';
  if (!catalog.includes(year)) {
    $('temporada').value = '';
    $('status').textContent = 'Esta temporada não está disponível no histórico. Escolha uma temporada publicada.';
    return;
  }
  $('temporada').value = String(year);
  $('status').textContent = `Carregando a temporada ${year}…`;
  try {
    const data = validateSeason(await readJson(`./dados/${year}.json`), year);
    if (current !== request) return;
    showSeason(data);
    $('status').textContent = `Temporada ${year} · classificação final da Liga Standard.`;
  } catch {
    if (current !== request) return;
    $('historico').hidden = true;
    $('status').textContent = 'Não foi possível carregar os dados completos desta temporada. Tente novamente.';
    $('tentar-novamente').hidden = false;
  }
}

function yearFromUrl() {
  const value = new URL(location.href).searchParams.get('ano');
  return value === null ? catalog[0] : /^\d{4}$/.test(value) ? Number(value) : NaN;
}

async function start() {
  $('temporada').disabled = true;
  $('tentar-novamente').hidden = true;
  $('status').textContent = 'Carregando o histórico…';
  try {
    const data = await readJson('./dados/temporadas.json');
    if (data?.formato !== 1 || !Array.isArray(data.temporadas) || !data.temporadas.length || !data.temporadas.every(year => Number.isInteger(year) && year >= 1900 && year <= 9999) || new Set(data.temporadas).size !== data.temporadas.length) throw new Error('Catálogo inválido.');
    catalog = [...data.temporadas].sort((a, b) => b - a);
    $('temporada').replaceChildren(...catalog.map(year => {
      const option = document.createElement('option');
      option.value = String(year);
      option.textContent = String(year);
      return option;
    }));
    $('temporada').disabled = false;
    const year = yearFromUrl();
    if (!new URL(location.href).searchParams.has('ano')) setYear(year, true);
    await loadSeason(year);
  } catch {
    catalog = [];
    $('status').textContent = 'Não foi possível carregar as temporadas. Tente novamente.';
    $('tentar-novamente').hidden = false;
  }
}

$('temporada').addEventListener('change', () => {
  const year = Number($('temporada').value);
  setYear(year);
  loadSeason(year);
});
$('participante').addEventListener('change', showParticipant);
$('tentar-novamente').addEventListener('click', () => catalog.length ? loadSeason(yearFromUrl()) : start());
window.addEventListener('popstate', () => loadSeason(yearFromUrl()));
start();
