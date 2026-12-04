import { participantSeasonKey } from "./season-storage.js";

const DEFAULT_STORAGE_PREFIX = "bolao-active-league";

const leagueId = league => String(league?.liga_id || league?.id || "").trim();

export function leaguePreferenceKey(userId, prefix = DEFAULT_STORAGE_PREFIX, seasonContext = null) {
  if (seasonContext) return participantSeasonKey('active-league',userId,seasonContext);
  const id = String(userId || "").trim();
  return id ? `${prefix}:${id}` : prefix;
}

export function chooseActiveLeague(leagues = [], { userId, storage, seasonContext } = {}) {
  const available = leagues.filter(league => leagueId(league));
  if (!available.length) return null;
  let saved = "";
  const key=leaguePreferenceKey(userId,DEFAULT_STORAGE_PREFIX,seasonContext);
  try { saved = key ? String(storage?.getItem?.(key) || "") : ""; } catch (_error) {}
  return available.find(league => leagueId(league) === saved)
    || available.find(league => String(league?.liga_tipo || league?.tipo || "") === "standard")
    || available[0];
}

export function persistActiveLeague(league, { userId, storage, seasonContext } = {}) {
  const id = leagueId(league);
  if (!id) return false;
  try {
    const key=leaguePreferenceKey(userId,DEFAULT_STORAGE_PREFIX,seasonContext);
    if (!key) return false;
    storage?.setItem?.(key, id);
    return true;
  } catch (_error) {
    return false;
  }
}

export function createLeagueRequestGate() {
  let current = 0;
  return {
    issue() { current += 1; return current; },
    capture() { const captured=current; return ()=>captured===current; },
    isCurrent(requestId) { return requestId === current; }
  };
}

export function activeLeagueName(league) {
  return String(league?.liga_nome || league?.nome || "Liga indisponível").trim();
}

export function filterProfilesByMembers(profiles = [], members = []) {
  const ids = new Set(members.map(member => String(member?.user_id || "")).filter(Boolean));
  return profiles.filter(profile => ids.has(String(profile?.user_id || "")));
}
