export const PROVISIONAL_SCHEDULE_NOTICE='Horários e locais provisórios — aguardando a tabela detalhada da CBF';
export const PRESEASON_STANDINGS_LABEL='Pré-temporada — ordem provisória';

export function hasProvisionalSchedule(game){
  const status=String(game?.status||'').toLowerCase();
  return game?.situacao_agendamento==='provisorio'
    && !/encerr|finaliz|cancel|anulad|vivo|andamento|intervalo|suspens|adiad/.test(status);
}

export function isPreseasonStandings(standings){
  const rows=standings?.table;
  return Array.isArray(rows) && rows.length>0
    && rows.every(row=>row.playedGames!=null && String(row.playedGames).trim()!=='' && Number(row.playedGames)===0);
}

export function venueDisplayName(value){
  const name=String(value||'').trim();
  const aliases={'barradao':'Barradão','estadio manoel barradas':'Estádio Manoel Barradas','neo quimica arena':'Neo Química Arena','estadio alfredo jaconi':'Estádio Alfredo Jaconi','estadio dr. jorge ismael de biasi':'Estádio Dr. Jorge Ismael de Biasi'};
  const key=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  return aliases[key]||name||'Local a definir';
}
