// Identificação da candidata pública; dados autenticados usam o contexto do banco.
export const PUBLIC_SEASON_YEAR = 2027;

export function seasonLabels(context=null) {
  const value=Number(context?.ano);
  const year=Number.isInteger(value) && value>=2000 && value<=2100 ? value : PUBLIC_SEASON_YEAR;
  return {
    year,
    appName:`Bolão Brasileirão ${year}`,
    competition:`Brasileirão ${year}`,
    season:`Temporada ${year}`,
    shortCompetition:`BR ${year}`,
    division:`SÉRIE A ${year}`,
    description:`Bolão Brasileirão ${year} — palpites, ranking e emoção entre amigos.`,
    recordsDescription:`O melhor resultado de cada participante em uma única rodada, comparando o histórico de ${year} da liga selecionada.`,
  };
}

export function applySeasonPresentation(document,context=null) {
  const labels=seasonLabels(context);
  for (const element of document.querySelectorAll('[data-season-label]')) {
    const value=labels[element.dataset.seasonLabel];
    if (typeof value!=='string') continue;
    if (element.tagName==='META') element.setAttribute('content',value);
    else element.textContent=value;
  }
}
