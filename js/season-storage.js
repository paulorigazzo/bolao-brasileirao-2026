// Não importar estados legados sem identificação de participante/temporada.
const validYear = year => Number.isInteger(Number(year)) && Number(year)>=2000 && Number(year)<=2100;
const segment = value => encodeURIComponent(String(value || '').trim());

export function publicSeasonKey(feature, year) {
  return feature && validYear(year) ? `bolao:${segment(feature)}:year:${Number(year)}` : null;
}

export function participantSeasonKey(feature, userId, context) {
  if (!feature || !String(userId || '').trim() || typeof context?.temporada_id!=='string'
      || !context.temporada_id.trim() || !validYear(context.ano)) return null;
  return `${publicSeasonKey(feature,context.ano)}:season:${segment(context.temporada_id)}:user:${segment(userId)}`;
}

export function browserStorage(storageName, environment=globalThis) {
  try { return environment[storageName] || null; } catch { return null; }
}

export function readStoredValue(storageName, key, fallback=null, environment=globalThis) {
  if (!key) return fallback;
  try { return environment[storageName]?.getItem(key) ?? fallback; } catch { return fallback; }
}

export function writeStoredValue(storageName, key, value, environment=globalThis) {
  if (!key) return false;
  try {
    const storage=environment[storageName];
    if (!storage) return false;
    if (value===null) storage.removeItem(key);
    else storage.setItem(key,String(value));
    return true;
  } catch { return false; }
}
