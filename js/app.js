import { hasProvisionalSchedule, isPreseasonStandings, venueDisplayName, PROVISIONAL_SCHEDULE_NOTICE, PRESEASON_STANDINGS_LABEL } from "./preseason-presentation.js";
import { PUBLIC_SEASON_YEAR, seasonLabels, applySeasonPresentation } from "./season-presentation.js";
import { isRegistrationInvite, buildRegistrationLink, buildRegistrationInvitation } from "./registration-link.js";
import { buildInstallationMessage, buildNotificationsMessage } from "./participant-messages.js";
import { publicSeasonKey, participantSeasonKey, browserStorage, readStoredValue, writeStoredValue } from "./season-storage.js";
import { loadSeasonContext, leaguesForSeason, standardRequired, approvalLeagueIds } from "./season-context.js";
import { loadLeaguePublicPicks } from "./league-public-picks.js";
import { loadAuthorizedParticipants, loadLeagueAssignments } from "./admin-participant-data.js";
import { createAdminNotificationsController } from "./admin-notifications.js";
import { createIndividualPushController } from "./individual-push.js";
import { buildHomeV2Model, buildHomeV2PersonalContext, buildHomeV2LeagueHighlights, buildHomeV2RoundLeader, buildHomeV2RoundRecord } from "./home-v2.js";
import { finishStartupIntro } from "./startup-intro.js";
import { buildTeamCampaign, campaignPositionTrend } from "./team-campaign.js";
import { CONFIG } from "./config.js";
import { MOTION, installMotionTokens, installMotionInteractions, installFirstVisitTips, animateTabEntry, prefersReducedMotion } from "./motion.js";
import { analyzeAdvancedStatistics, analyzePredictionProfile, analyzeRankingHistory, analyzeRoundPerformance, buildStatisticsDashboardModel, classifyStatisticsGames } from "./statistics-engine.js";
import { buildRoundHighlightsModel, isPostponedRoundHighlightsEligible, selectLatestRoundHighlightsCandidate } from "./round-highlights-engine.js";
import { buildRoundLiveHighlightsModel, createRoundHighlightsLoader } from "./round-live-highlights-engine.js";
import { buildAdminRoundSummary } from "./admin-round-share.js";
import { buildParticipantDuelModel } from "./participant-duel-engine.js";
import { buildMatchCalendarModel } from "./match-calendar-engine.js";
import { resolveParticipantFavoriteTeam } from "./participant-team.js";
import { buildRecoveryProtectionModel, recoveryOccurrenceModel, recoveryOriginLabel } from "./recovery-protection.js";
import { appendPoolLinkToWhatsAppMessage, normalizeParticipantEmail, resolveAttentionWhatsAppParticipant } from "./admin-whatsapp.js";
import { hasNewlyRevealablePublicPicks, shouldRefreshGameDetails, shouldRefreshGamesFromSupabase } from "./live-game-refresh-policy.js";
import { buildParticipantDirectory, isAdministrator, membershipStatus } from "./access-control.js";
import { buildTemporaryRankingModel, temporaryRankingAvailability, temporaryRankingGameState } from "./temporary-ranking-engine.js";
import { buildTemporaryRankingSyntheticFixture, isTemporaryRankingSyntheticPreview } from "./temporary-ranking-preview.js";
import { buildRankingMovementFromHistory, buildRankingMovementFromRows, rankingMovementKey } from "./ranking-movement-engine.js";
import { buildGamesProgressModel } from "./games-progress.js";
import { liveMatchMinute } from "./live-match-minute.js";
import { isScheduledLiveEstimate, scheduledLiveLabel } from "./scheduled-live-estimate.js";
import { buildFriendlyRankingsModel } from "./friendly-rankings-engine.js";
import { adminRoundGameIds, loadAdminPickProgress } from "./admin-pick-progress.js";
import { buildMyTeamAchievements, buildMyTeamMoment } from "./my-team-moments.js";
import { renderMyTeamParticipant, renderMyTeamCampaignSummary, renderMyTeamAchievements, renderMyTeamStandings } from "./my-team-view.js";
import { buildMyTeamStatistics, renderMyTeamStatistics } from "./my-team-statistics.js";
import { activeLeagueName, chooseActiveLeague, createLeagueRequestGate, filterProfilesByMembers, persistActiveLeague } from "./league-context.js";
import { createPushSubscription, currentPushSubscription, subscriptionRow, supportsWebPush } from "./web-push.js";
import { isPushActivationPromptPreview, nextPushActivationPromptDate, PUSH_ACTIVATION_PROMPT_DELAY_MS, shouldOfferPushActivation } from "./push-activation-prompt.js";
import { buildGameGoalEventsModel } from "./game-goal-events.js";
import { buildGameGoalEventsRoundPreview, isGameGoalEventsPreview } from "./game-goal-events-preview.js";
import { buildGameDetailsModel } from "./game-details.js";
import { buildLineupPitchModel } from "./lineup-pitch.js";
import { lineupShirtTheme } from "./lineup-shirt-themes.js";
import { buildLineupMatchEventsModel } from "./lineup-match-events.js";
import { competitionRound, legacyPendingRounds } from "./round-context.js";

const APP_VERSION = "6.67.10";
installMotionTokens();
installMotionInteractions();
installFirstVisitTips();

const sb = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
const TEMPORARY_RANKING_SYNTHETIC_PREVIEW=isTemporaryRankingSyntheticPreview(window.location);
const TEMPORARY_RANKING_PREVIEW_FIXTURE=TEMPORARY_RANKING_SYNTHETIC_PREVIEW?buildTemporaryRankingSyntheticFixture():null;
const GAME_GOAL_EVENTS_PREVIEW=isGameGoalEventsPreview(window.location);
const state = { seasonContext:null, user:null, participant:null, participants:[], games:[], gameEventProjections:[], gameDetailProjections:[], ownPicks:[], publicPicks:[], pickCounts:[], ranking:[], leagueRanking:[], leagueRankingMovement:[], leagues:[], activeLeague:null, leagueContextStatus:"idle", leagueManagedMembers:[], leagueMemberAudit:[], leagueLifecycleAudit:[], leagueManager:false, administeredLeagues:[], adminTargetLeague:null, leagueDirectory:[], leagueAssignments:[], participantSituations:[], participantApprovalTarget:null, participantApprovalMode:"approve", standings:null, gameFilter:"all", selectedFavoriteTeam:null, selectedRegistrationTeam:null, registrationTeams:[], registrationTeamsPending:false, rankingMovement:{}, adminSnapshot:null, adminPickProgress:[], authorizedParticipants:[], adminCommunicationStatus:null, participantLimit:10, membership:null, openGameId:null, gameAutoOpenContext:null, lastSyncReport:null, pickDrafts:{}, pushRegistration:null, pushSubscription:null, pushActiveDeviceCount:0, pushSubscriptionStatusKnown:false };
const COMPETITIVE_READ_MODE="league"; // "legacy" é mantido apenas para uma publicação de contingência.
const leagueRequestGate=createLeagueRequestGate();
let leagueSelectorReturnFocus=null;
let leagueAdminReturnFocus=null;
let selectedLeagueDirectoryUsers=new Set();
let selectedParticipantApprovalLeagues=new Set();
let selectedManualParticipantLeagues=new Set();
let membershipStatusTimer=null;
let membershipStatusRefreshBusy=false;
let matchClockRefreshTimer=null;
let liveScoreRefreshTimer=null;
let liveScoreRefreshInFlight=false;
let publicPicksRefreshPending=false;
let rankingPicksParticipant=null;
let rankingPicksReturnFocus=null;
let rankingPicksModalView="picks";
let roundHighlightsReturnFocus=null;
let roundHighlightsModel=null;
let roundHighlightsSession=0;
let roundHighlightsSelection=null;
const roundHighlightsLoader=createRoundHighlightsLoader(async params=>{
  const {data,error}=await sb.rpc("obter_destaques_rodada_liga",params);
  if(error) throw error;
  buildRoundLiveHighlightsModel(data,state.user?.id);
  if(String(data.leagueId)!==String(params.p_liga_id)||Number(data.round)!==params.p_rodada) throw new Error("Contexto divergente.");
  return data;
});
let adminRoundShareOriginalText="";
let adminRoundShareReturnFocus=null;
let matchCalendarReturnFocus=null;
let teamCampaignReturnFocus=null;
let matchCalendarModel=null;
let friendlyRankingsModel=null;
let friendlyRankingsReturnFocus=null;
let friendlyRankingsView="efficiency";
let matchCalendarMonthKey=null;
let temporaryRankingReturnFocus=null;
let temporaryRankingAllowUnavailable=false;
let adminPushReminderReturnFocus=null;
const $ = id => document.getElementById(id);
const show = (id, visible=true) => $(id)?.classList.toggle("hidden", !visible);
const REGISTRATION_DRAFT_KEY=publicSeasonKey("registration-draft",PUBLIC_SEASON_YEAR);
const REGISTRATION_INTENT_KEY=publicSeasonKey("registration-intent",PUBLIC_SEASON_YEAR);
let pickDraftScope=null;
applySeasonPresentation(document);

let pushPromptShownThisSession=false;
let pushPromptTimer=null;
let pushPromptReturnFocus=null;
if ($("appVersion")) $("appVersion").textContent = `v${APP_VERSION}`;
const initials = name => String(name||"?").split(/\s+/).map(x=>x[0]).join("").slice(0,3).toUpperCase();
const escapeHtml = value => String(value ?? "").replace(/[&<>'"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[c]));
const formatDate = value => new Date(value).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
const normalizedStatus = game => String(game?.status || "").trim().toLowerCase();

function gameTimingState(game, now=Date.now()){
  const kickoff=new Date(game?.inicio).getTime();
  if(!Number.isFinite(kickoff)) return {started:false,inLiveWindow:false,elapsed:NaN};
  const elapsed=now-kickoff;
  return {started:elapsed>=0,inLiveWindow:elapsed>=0 && elapsed<=4*60*60*1000,elapsed};
}

function isFinished(game){
  const status=normalizeTeamKey(game?.status || "");
  if(status.includes("cancel") || status.includes("anulad")) return true;
  if(status.includes("encerr") || status.includes("finaliz") || status.includes("awarded")) return true;
  // O placar pode existir durante a partida; ele sozinho não significa jogo encerrado.
  return false;
}

function isCancelled(game){
  const status=normalizeTeamKey(game?.status || "");
  return status.includes("cancel") || status.includes("anulad");
}

function hasScoreValue(value){
  // Number(null), Number("") e Number("   ") resultam em 0 no JavaScript.
  // Portanto, primeiro exigimos que o campo realmente esteja preenchido.
  if(value === null || value === undefined) return false;
  if(typeof value === "string" && value.trim() === "") return false;
  return Number.isFinite(Number(value));
}

function hasValidScore(game){
  return hasScoreValue(game?.gols_casa) && hasScoreValue(game?.gols_fora);
}

function isScorableGame(game){
  return Boolean(game) && isFinished(game) && !isCancelled(game) && hasValidScore(game);
}

function gameStatusDisplay(game){
  const status=normalizeTeamKey(game?.status || "");
  const cancelled=status.includes("cancel") || status.includes("anulad");
  const postponed=status.includes("adiad") || status.includes("postpon") || status.includes("suspens");
  const finished=!cancelled && !postponed && (status.includes("encerr") || status.includes("finaliz") || status.includes("awarded"));
  const explicitlyLive=!cancelled && !postponed && !finished && (
    status.includes("vivo") ||
    status.includes("andamento") ||
    status.includes("intervalo") ||
    status.includes("1-tempo") ||
    status.includes("2-tempo") ||
    status.includes("in-play") ||
    status.includes("paused")
  );

  // O horário previsto não é suficiente para afirmar que uma partida está ao vivo.
  // A API pode manter jogos atrasados, adiados ou ainda não iniciados com horário já
  // ultrapassado. Por isso, todos os contadores e badges usam exclusivamente o
  // status oficial sincronizado.
  if(cancelled) return {key:"cancelled",label:"Cancelada",icon:"❌"};
  if(postponed) return {key:"postponed",label:"Adiada",icon:"🟠"};
  if(finished) return {key:"finished",label:"Finalizada",icon:"🏁"};
  if(explicitlyLive) return {key:"live",label:"Ao vivo",icon:"🟢"};
  return {key:"future",label:"Futura",icon:"📅"};
}

function participantDirectory(){
  return buildParticipantDirectory(state.participants,[]);
}

const TEAM_THEMES = {
  "athletico-pr": ["#c8102e", "#111111", "#ffffff"],
  "atletico-mg": ["#111111", "#ffffff", "#ffffff"],
  "bahia": ["#0057a8", "#d71920", "#ffffff"],
  "botafogo": ["#111111", "#ffffff", "#ffffff"],
  "bragantino": ["#d71920", "#ffffff", "#ffffff"],
  "ceara": ["#111111", "#ffffff", "#ffffff"],
  "corinthians": ["#111111", "#ffffff", "#ffffff"],
  "cruzeiro": ["#17479e", "#ffffff", "#ffffff"],
  "flamengo": ["#c52613", "#111111", "#ffffff"],
  "fluminense": ["#7a1731", "#006341", "#ffffff"],
  "fortaleza": ["#134b9b", "#e31b23", "#ffffff"],
  "gremio": ["#1e9bd7", "#111111", "#ffffff"],
  "internacional": ["#d71920", "#ffffff", "#ffffff"],
  "juventude": ["#178447", "#ffffff", "#ffffff"],
  "mirassol": ["#f2c500", "#17753c", "#102318"],
  "palmeiras": ["#006437", "#ffffff", "#ffffff"],
  "santos": ["#111111", "#ffffff", "#ffffff"],
  "sao-paulo": ["#e2231a", "#111111", "#ffffff"],
  "sport": ["#d71920", "#111111", "#ffffff"],
  "vasco-da-gama": ["#111111", "#ffffff", "#ffffff"],
  "vasco": ["#111111", "#ffffff", "#ffffff"],
  "vitoria": ["#d71920", "#111111", "#ffffff"]
};

const normalizeTeamKey = name => String(name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

const CLUB_DIRECTORY = [
  {sigla:"ACG", aliases:["atletico-go", "atletico-goianiense", "atletico-clube-goianiense"]},
  {sigla:"AME", aliases:["america-mg", "america-mineiro", "america-futebol-clube-mg"]},
  {sigla:"CAP", aliases:["athletico-pr", "athletico-paranaense", "atletico-pr", "atletico-paranaense", "club-athletico-paranaense", "paranaense", "cap", "par"]},
  {sigla:"CAM", aliases:["atletico-mg", "atletico-mineiro", "clube-atletico-mineiro", "mineiro", "cam", "min"]},
  {sigla:"BAH", aliases:["bahia", "ec-bahia", "esporte-clube-bahia"]},
  {sigla:"BOT", aliases:["botafogo", "botafogo-rj", "botafogo-de-futebol-e-regatas"]},
  {sigla:"RBB", aliases:["bragantino", "red-bull-bragantino", "rb-bragantino"]},
  {sigla:"CEA", aliases:["ceara", "ceara-sc", "ceara-sporting-club"]},
  {sigla:"CHA", aliases:["chapecoense", "associacao-chapecoense-de-futebol"]},
  {sigla:"COR", aliases:["corinthians", "sc-corinthians", "sport-club-corinthians-paulista"]},
  {sigla:"CFC", aliases:["coritiba", "coritiba-fc", "coritiba-foot-ball-club"]},
  {sigla:"CRI", aliases:["criciuma", "criciuma-ec", "criciuma-esporte-clube"]},
  {sigla:"CRU", aliases:["cruzeiro", "cruzeiro-mg", "cruzeiro-esporte-clube"]},
  {sigla:"CUI", aliases:["cuiaba", "cuiaba-ec", "cuiaba-esporte-clube"]},
  {sigla:"FLA", aliases:["flamengo", "cr-flamengo", "clube-de-regatas-do-flamengo"]},
  {sigla:"FLU", aliases:["fluminense", "fluminense-fc", "fluminense-football-club"]},
  {sigla:"FOR", aliases:["fortaleza", "fortaleza-ec", "fortaleza-esporte-clube"]},
  {sigla:"GOI", aliases:["goias", "goias-ec", "goias-esporte-clube"]},
  {sigla:"GRE", aliases:["gremio", "gremio-fbpa", "gremio-foot-ball-porto-alegrense"]},
  {sigla:"INT", aliases:["internacional", "sc-internacional", "sport-club-internacional"]},
  {sigla:"JUV", aliases:["juventude", "ec-juventude", "esporte-clube-juventude"]},
  {sigla:"MIR", aliases:["mirassol", "mirassol-fc", "mirassol-futebol-clube"]},
  {sigla:"NOV", aliases:["novorizontino", "gremio-novorizontino"]},
  {sigla:"PAL", aliases:["palmeiras", "se-palmeiras", "sociedade-esportiva-palmeiras"]},
  {sigla:"PON", aliases:["ponte-preta", "associacao-atletica-ponte-preta"]},
  {sigla:"REM", aliases:["remo", "clube-do-remo"]},
  {sigla:"SAN", aliases:["santos", "santos-fc", "santos-futebol-clube"]},
  {sigla:"SAO", aliases:["sao-paulo", "sao-paulo-fc", "sao-paulo-futebol-clube"]},
  {sigla:"SPO", aliases:["sport", "sport-recife", "sport-club-do-recife"]},
  {sigla:"VAS", aliases:["vasco", "vasco-da-gama", "cr-vasco-da-gama", "clube-de-regatas-vasco-da-gama"]},
  {sigla:"VIT", aliases:["vitoria", "ec-vitoria", "esporte-clube-vitoria"]}
];

const TEAM_ABBREVIATIONS = Object.fromEntries(
  CLUB_DIRECTORY.flatMap(club=>club.aliases.map(alias=>[alias,club.sigla]))
);

const CLUB_MATCH_RULES = [
  {sigla:"CAM", test:key=>key==="mineiro" || key==="min" || key==="cam" || (/(^|-)(atletico)(-|$)/.test(key) && /(^|-)(mg|mineiro)(-|$)/.test(key))},
  {sigla:"CAP", test:key=>key==="paranaense" || key==="par" || key==="cap" || (/(^|-)(athletico|atletico)(-|$)/.test(key) && /(^|-)(pr|paranaense)(-|$)/.test(key))},
  {sigla:"ACG", test:key=>/(^|-)(atletico)(-|$)/.test(key) && /(^|-)(go|goianiense)(-|$)/.test(key)},
  {sigla:"REM", test:key=>/(^|-)remo(-|$)/.test(key)},
  {sigla:"RBB", test:key=>/(red-bull.*bragantino|rb-bragantino|(^|-)bragantino(-|$))/.test(key)},
  {sigla:"CFC", test:key=>/(^|-)coritiba(-|$)/.test(key)},
  {sigla:"SPO", test:key=>/(^|-)sport(-|$)/.test(key) && !/(sporting)/.test(key)},
  {sigla:"VAS", test:key=>/(^|-)(vasco)(-|$)/.test(key)}
];

function getClubInfo(name){
  const key=normalizeTeamKey(name);
  const exact=TEAM_ABBREVIATIONS[key];
  if(exact) return {sigla:exact,key};

  // As APIs podem acrescentar estado, cidade, SAF ou o nome completo do clube.
  // As regras abaixo identificam o clube por palavras inteiras, sem depender
  // das três primeiras letras do nome recebido.
  const matchedRule=CLUB_MATCH_RULES.find(rule=>rule.test(key));
  if(matchedRule) return {sigla:matchedRule.sigla,key};

  // Tenta localizar um alias oficial dentro de nomes mais longos recebidos da API.
  const aliasMatch=Object.entries(TEAM_ABBREVIATIONS)
    .sort((a,b)=>b[0].length-a[0].length)
    .find(([alias])=>key===alias || key.startsWith(`${alias}-`) || key.endsWith(`-${alias}`) || key.includes(`-${alias}-`));
  if(aliasMatch) return {sigla:aliasMatch[1],key};

  const words=String(name||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().match(/[A-Z0-9]+/g)||[];
  const relevant=words.filter(word=>!["DA","DE","DO","DAS","DOS","FC","EC","SAF"].includes(word));
  let sigla="---";
  if(relevant.length>=3) sigla=relevant.slice(0,3).map(word=>word[0]).join("");
  else if(relevant.length===2) sigla=`${relevant[0].slice(0,2)}${relevant[1][0]}`.slice(0,3);
  else sigla=(relevant[0]||"---").slice(0,3);
  return {sigla,key};
}

function teamAbbreviation(name){
  return getClubInfo(name).sigla;
}

function teamDisplayName(name){
  const canonical={CAM:"Atlético-MG",CAP:"Athletico-PR"}[teamAbbreviation(name)];
  return canonical || String(name||"");
}

function teamNamesDisplayText(value){
  return String(value||"")
    .replace(/\bMineiro\b/g,"Atlético-MG")
    .replace(/\bParanaense\b/g,"Athletico-PR");
}

function availableTeams(){
  const teams=new Map();
  state.games.forEach(game=>{
    [[game.time_casa,game.time_casa_logo],[game.time_fora,game.time_fora_logo]].forEach(([name,logo])=>{
      if(!name) return;
      const key=normalizeTeamKey(name);
      const current=teams.get(key);
      if(!current || (!current.logo && logo)) teams.set(key,{key,name,logo:logo||""});
    });
  });
  return [...teams.values()].sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
}

function renderTeamOptions(grid,teams,selectedTeam,onSelect){
  if(!grid) return;
  grid.innerHTML=teams.map(team=>{
    const selected=normalizeTeamKey(selectedTeam)===team.key;
    const image=team.logo
      ? `<img src="${escapeHtml(team.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span class="team-fallback">${initials(teamDisplayName(team.name)).slice(0,3)}</span>`;
    return `<button class="favorite-team-option ${selected?"selected":""}" type="button" role="radio" aria-checked="${selected}" data-team="${escapeHtml(team.name)}">${image}<strong>${escapeHtml(teamDisplayName(team.name))}</strong></button>`;
  }).join("");
  grid.querySelectorAll(".favorite-team-option").forEach(button=>button.onclick=()=>{
    grid.querySelectorAll(".favorite-team-option").forEach(item=>{
      const selected=item===button;
      item.classList.toggle("selected",selected);
      item.setAttribute("aria-checked",String(selected));
    });
    onSelect(button.dataset.team);
  });
}

function findTeam(name){
  const key=normalizeTeamKey(name);
  return availableTeams().find(team=>team.key===key) || (name ? {key,name,logo:""} : null);
}

function favoriteTeamMatchData(game){
  const favoriteName=state.participant?.time_favorito || "";
  const favoriteKey=normalizeTeamKey(favoriteName);
  if(!favoriteKey) return {isFavoriteMatch:false,favoriteKey:"",homeFavorite:false,awayFavorite:false,colors:["#35dc83","#ffffff","#ffffff"]};
  const homeKey=normalizeTeamKey(game?.time_casa);
  const awayKey=normalizeTeamKey(game?.time_fora);
  const homeFavorite=homeKey===favoriteKey;
  const awayFavorite=awayKey===favoriteKey;
  return {
    isFavoriteMatch:homeFavorite||awayFavorite,
    favoriteKey,
    homeFavorite,
    awayFavorite,
    colors:TEAM_THEMES[favoriteKey] || ["#35dc83","#ffffff","#ffffff"]
  };
}

function favoriteHeartBadge(teamName){
  const displayName=teamDisplayName(teamName);
  return `<span class="favorite-heart-badge" title="${escapeHtml(displayName)} é seu time favorito" aria-label="Jogo do seu time favorito: ${escapeHtml(displayName)}"><span aria-hidden="true">♥</span></span>`;
}

function setAvatar(element, team, fallback){
  if(!element) return;
  element.innerHTML=team?.logo
    ? `<img src="${escapeHtml(team.logo)}" alt="" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent='${escapeHtml(fallback)}'">`
    : escapeHtml(fallback);
}

function applyFavoriteTeamIdentity(){
  const favorite=state.participant?.time_favorito || null;
  const team=findTeam(favorite);
  const fallback=initials(state.participant?.nome).slice(0,2);
  const colors=TEAM_THEMES[team?.key] || ["#173d28","#0d2519","#f5fff8"];
  const themed=Boolean(team && TEAM_THEMES[team.key]);

  setAvatar($("headerAvatar"),team,fallback);
  setAvatar($("avatar"),team,initials(state.participant?.nome).slice(0,1));

  const summary=$("favoriteTeamSummary");
  if(summary){
    summary.textContent=team ? `Time do coração: ${teamDisplayName(team.name)}` : "Time do coração: não escolhido";
    summary.classList.toggle("has-fan-theme",themed);
  }

  const chip=$("userMenuBtn");
  const headerUser=$("headerUser");
  const profileAvatar=$("avatar");
  [chip,headerUser,profileAvatar,summary].forEach(element=>{
    if(!element) return;
    element.style.setProperty("--team-primary",colors[0]);
    element.style.setProperty("--team-secondary",colors[1]);
    element.style.setProperty("--team-text",colors[2]);
  });
  chip?.classList.toggle("has-fan-theme",themed);
  headerUser?.classList.toggle("has-fan-theme",themed);
  profileAvatar?.classList.toggle("has-fan-theme",themed);
  if(chip){
    chip.dataset.teamTheme=team?.key || "default";
    chip.setAttribute("aria-label",team ? `Abrir menu do usuário. Tema do torcedor: ${teamDisplayName(team.name)}` : "Abrir menu do usuário");
    chip.title=team ? `Tema do Torcedor: ${teamDisplayName(team.name)}` : "Menu do usuário";
  }
}

function renderFavoriteTeamSelector(){
  const teams=availableTeams();
  state.selectedFavoriteTeam=state.participant?.time_favorito || null;
  const grid=$("favoriteTeamGrid");
  if(!grid) return;
  renderTeamOptions(grid,teams,state.selectedFavoriteTeam,team=>{
    state.selectedFavoriteTeam=team;
    $("favoriteTeamStatus").textContent=`Selecionado: ${teamDisplayName(team)}. Toque em “Salvar escolha”.`;
  });
}

async function saveFavoriteTeam(){
  const button=$("saveFavoriteTeamBtn");
  button.disabled=true; button.textContent="Salvando…";
  try{
    const value=state.selectedFavoriteTeam || null;
    const {data,error}=await sb.from("participantes").update({time_favorito:value}).eq("user_id",state.user.id).select("*").single();
    if(error) throw error;
    state.participant=data;
    applyFavoriteTeamIdentity();
    renderFavoriteTeamSelector();
    renderHome();
    $("favoriteTeamStatus").textContent=value ? `Time do coração salvo: ${teamDisplayName(value)}.` : "Preferência removida.";
    message("Time do coração atualizado com sucesso.");
  }catch(err){
    $("favoriteTeamStatus").textContent="Não foi possível salvar o time favorito. Consulte o diagnóstico administrativo e as migrações versionadas do Supabase.";
    message(err.message||"Não foi possível salvar o time do coração.",true);
  }finally{button.disabled=false;button.textContent="Salvar escolha";}
}

function currentRoundNumber(games=state.games){
  return competitionRound(games,Date.now(),game=>gameStatusDisplay(game).key);
}

function pendingEarlierRounds(){
  return legacyPendingRounds(state.games,currentRoundNumber(),Date.now(),game=>gameStatusDisplay(game).key);
}

const message = (text, error=false) => {
  $("message").textContent = text;
  $("message").className = `message${error ? " error" : ""}`;
  show("message", true);
  clearTimeout(message.timer);
  message.timer=setTimeout(()=>show("message",false),4500);
};
const clearMessage = () => show("message", false);

function calculatePredictionPoints(pick, game){
  if(!pick || !hasValidScore(game)) return 0;
  const ph=Number(pick.gols_casa), pa=Number(pick.gols_fora), gh=Number(game.gols_casa), ga=Number(game.gols_fora);
  if(ph===gh && pa===ga) return 10;
  const ps=Math.sign(ph-pa), gs=Math.sign(gh-ga);
  if(Number(game.temporada)===2027 && gh!==ga && ph===ga && pa===gh) return 1;
  if(ps!==gs) return 0;
  if(ph-pa===gh-ga) return 5;
  if(gs===0) return 1;
  return 3;
}

function points(pick, game){
  if(!pick || !isScorableGame(game)) return 0;
  return calculatePredictionPoints(pick,game);
}

function predictionResultLabel(earned,{live=false}={}){
  if(earned===10) return live?"Placar exato até o momento":"Placar exato";
  if(earned===5) return live?"Saldo exato ou empate correto até o momento":"Saldo exato ou empate correto";
  if(earned===3) return live?"Acertando o vencedor":"Acertou o vencedor";
  if(earned===1) return live?"Placar invertido até o momento":"Placar invertido";
  return live?"Resultado diferente no momento":"Não pontuou";
}

function resultPanel(pick, earned){
  if(!pick){
    return `<div class="result-strip result-none" role="status">
      <span class="result-icon" aria-hidden="true">—</span>
      <div class="result-copy"><strong>Nenhum palpite registrado</strong><span>Esta partida não gerou pontuação.</span></div>
    </div>`;
  }

  const prediction=`${pick.gols_casa} × ${pick.gols_fora}`;
  const states={
    10:{className:"result-exact",icon:"🎯",title:"Placar exato"},
    5:{className:"result-difference",icon:"🏅",title:"Saldo exato ou empate correto"},
    3:{className:"result-winner",icon:"✓",title:"Acertou o vencedor"},
    1:{className:"result-draw",icon:"✓",title:"Placar invertido"},
    0:{className:"result-miss",icon:"×",title:"Não pontuou"}
  };
  const state=states[earned] || states[0];
  return `<div class="result-strip ${state.className}" role="status">
    <span class="result-icon" aria-hidden="true">${state.icon}</span>
    <div class="result-copy"><strong>${state.title}</strong><span>Seu palpite: ${prediction}</span></div>
    <strong class="earned-points">${earned > 0 ? "+" : ""}${earned} ${earned===1?"ponto":"pontos"}</strong>
  </div>`;
}

function isPostponed(game){
  return gameStatusDisplay(game).key==="postponed";
}

function isUndatedPostponement(game){
  return isPostponed(game) && game.situacao_agendamento==="adiado_sem_data";
}

function locked(game){
  const status=gameStatusDisplay(game).key;
  // Sem nova data o palpite fica preservado; com novo início vale o novo prazo.
  if(["finished","cancelled","postponed"].includes(status)) return true;
  const kickoff=new Date(game.inicio).getTime();
  if(!Number.isFinite(kickoff)) return true;
  return Date.now() >= kickoff - CONFIG.lockMinutesBefore*60000;
}

function deadlineText(game){
  if(isPostponed(game)) return "Palpite preservado • nova data a definir";
  if(locked(game)) return "Palpites encerrados";
  const closeAt = new Date(game.inicio).getTime() - CONFIG.lockMinutesBefore*60000;
  const diff = closeAt - Date.now();
  const hours = Math.floor(diff/3600000), minutes=Math.max(0,Math.floor(diff%3600000/60000));
  if(hours >= 24) return `Fecha em ${Math.ceil(hours/24)} dia${hours>=48?"s":""}`;
  if(hours > 0) return `Fecha em ${hours}h ${minutes}min`;
  return `Fecha em ${minutes} min`;
}

function isRegistrationLink(){
  return isRegistrationInvite(location.search) || readStoredValue("sessionStorage",REGISTRATION_INTENT_KEY)==="1";
}

function readRegistrationDraft(){
  try{
    const parsed=JSON.parse(readStoredValue("sessionStorage",REGISTRATION_DRAFT_KEY)||"{}");
    return {
      name:String(parsed?.name||"").trim(),
      phone:normalizeBrazilPhone(parsed?.phone||""),
      favoriteTeam:String(parsed?.favoriteTeam||"").trim() || null
    };
  }catch(_){
    return {name:"",phone:"",favoriteTeam:null};
  }
}

function collectRegistrationDraft(){
  return {
    name:String($("registrationNameInput")?.value||"").trim(),
    phone:normalizeBrazilPhone($("registrationPhoneInput")?.value),
    favoriteTeam:state.selectedRegistrationTeam || null
  };
}

function validateRegistrationDraft(draft,{showStatus=true}={}){
  let error="",invalidField=null;
  if(!draft.name || draft.name.length<2){error="Informe um nome com pelo menos 2 caracteres.";invalidField=$("registrationNameInput");}
  else if(draft.phone && (draft.phone.length<12 || draft.phone.length>13)){error="Confira o DDD e o número do celular.";invalidField=$("registrationPhoneInput");}
  else if(draft.favoriteTeam && state.registrationTeams.length && !state.registrationTeams.some(team=>team.key===normalizeTeamKey(draft.favoriteTeam))) error="Escolha o time favorito na lista oficial.";
  const nameError=invalidField===$("registrationNameInput")?error:"";
  const phoneError=invalidField===$("registrationPhoneInput")?error:"";
  if($("registrationNameError")) $("registrationNameError").textContent=nameError;
  if($("registrationPhoneError")) $("registrationPhoneError").textContent=phoneError;
  $("registrationNameInput")?.setAttribute("aria-invalid",String(Boolean(nameError)));
  $("registrationPhoneInput")?.setAttribute("aria-invalid",String(Boolean(phoneError)));
  if(showStatus && $("registrationFormStatus")) $("registrationFormStatus").textContent=(error && !invalidField)?error:"";
  if(showStatus&&invalidField){invalidField.focus();invalidField.scrollIntoView({behavior:"smooth",block:"center"});}
  return !error;
}

function persistRegistrationDraft(){
  const draft=collectRegistrationDraft();
  writeStoredValue("sessionStorage",REGISTRATION_DRAFT_KEY,JSON.stringify(draft));
  return draft;
}

function renderRegistrationTeamSelector(){
  const grid=$("registrationFavoriteTeamGrid");
  if(!grid) return;
  if(!state.registrationTeams.length){
    grid.innerHTML=state.registrationTeamsPending
      ? '<p class="muted-note">A lista de clubes desta temporada ainda não está disponível. Você pode continuar sem escolher um time.</p>'
      : '<p class="muted-note">Não foi possível carregar a lista agora. Você pode continuar sem escolher um time.</p>';
    return;
  }
  renderTeamOptions(grid,state.registrationTeams,state.selectedRegistrationTeam,team=>{
    state.selectedRegistrationTeam=team;
    persistRegistrationDraft();
    if($("registrationFormStatus")) $("registrationFormStatus").textContent=`Time selecionado: ${teamDisplayName(team)}.`;
  });
}

async function loadRegistrationTeams(){
  state.registrationTeamsPending=false;
  try{
    const response=await fetch("/.netlify/functions/classificacao-brasileirao",{headers:{Accept:"application/json"},cache:"default"});
    const result=await response.json();
    if(!response.ok || !result.ok || !standingsMatchSeason(result)) throw new Error(result.error||"Classificação indisponível.");
    state.registrationTeamsPending=result.availability==="pending";
    if(!result.table.length) state.selectedRegistrationTeam=null;
    state.registrationTeams=result.table
      .map(row=>({name:String(row.team||"").trim(),key:normalizeTeamKey(row.team),logo:row.crest||""}))
      .filter(team=>team.name && team.key)
      .sort((a,b)=>a.name.localeCompare(b.name,"pt-BR"));
  }catch(error){
    console.warn("Não foi possível carregar os clubes no cadastro.",error);
    state.registrationTeams=[];
    state.selectedRegistrationTeam=null;
  }
  renderRegistrationTeamSelector();
}

function prepareRegistrationForm(){
  if(!isRegistrationLink()) return;
  show("loginBtn",false);
  show("registrationInviteHint",true);
  show("registrationForm",true);
  const draft=readRegistrationDraft();
  state.selectedRegistrationTeam=draft.favoriteTeam;
  if($("registrationNameInput")) $("registrationNameInput").value=draft.name;
  if($("registrationPhoneInput")) $("registrationPhoneInput").value=formatBrazilPhone(draft.phone);
  if($("heroLoginBtn")) $("heroLoginBtn").textContent="Continuar com Google e enviar cadastro";
  loadRegistrationTeams();
}

async function login(){
  clearMessage();
  const registration=isRegistrationLink();
  let draft=null;
  if(registration){
    draft=persistRegistrationDraft();
    if(!validateRegistrationDraft(draft)) return;
    writeStoredValue("sessionStorage",REGISTRATION_INTENT_KEY,"1");
  }
  if(registration && state.user){
    const button=$("heroLoginBtn");
    button.disabled=true;
    button.textContent="Enviando cadastro…";
    try{
      state.membership=await requestMembership(state.user.email,draft);
      writeStoredValue("sessionStorage",REGISTRATION_DRAFT_KEY,null);
      writeStoredValue("sessionStorage",REGISTRATION_INTENT_KEY,null);
      renderMembershipStatus();
    }catch(error){
      if($("registrationFormStatus")) $("registrationFormStatus").textContent=error.message||"Não foi possível enviar o cadastro.";
    }finally{
      button.disabled=false;
      button.textContent="Continuar com Google e enviar cadastro";
    }
    return;
  }
  const redirectUrl=new URL(CONFIG.redirectTo || location.origin,location.origin);
  if(registration) redirectUrl.searchParams.set("cadastro","1");
  const { error } = await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:redirectUrl.toString()}});
  if(error) message(error.message, true);
}
function stopMembershipStatusPolling(){if(membershipStatusTimer){clearInterval(membershipStatusTimer);membershipStatusTimer=null;}}
async function logout(){resetRoundHighlightsContext();stopMembershipStatusPolling();await sb.auth.signOut(); location.reload(); }

async function requestMembership(email,draft=readRegistrationDraft()){
  if(!validateRegistrationDraft(draft,{showStatus:false})) throw new Error("Complete o nome antes de enviar o cadastro.");
  const {data,error}=await sb.rpc("solicitar_participacao_v2",{
    p_nome:draft.name,
    p_celular:draft.phone||null,
    p_time_favorito:draft.favoriteTeam||null
  });
  if(error) throw error;
  return Array.isArray(data)?data[0]:data;
}

async function loadParticipant(){
  const email=String(state.user.email||"").toLowerCase();
  let authorization=null;
  try{
    const {data,error}=await sb.from("participantes_autorizados")
      .select("id,nome,email,celular,time_favorito,ativo,administrador,status,solicitado_em,aprovado_em")
      .eq("email",email).maybeSingle();
    if(error) throw error;
    authorization=data;
  }catch(err){
    console.error("Consulta dinâmica de autorização indisponível.",err);
    throw new Error("Não foi possível validar seu acesso ao bolão. Tente novamente em instantes.");
  }

  if(!authorization){
    if(!isRegistrationLink()) throw new Error("Esta conta ainda não está autorizada. Use o link de cadastro enviado pelo administrador.");
    authorization=await requestMembership(email);
    writeStoredValue("sessionStorage",REGISTRATION_DRAFT_KEY,null);
  }

  if(authorization){
    const status=membershipStatus(authorization);
    state.membership={...authorization,status};
    if(status!=="approved" || authorization.ativo===false){
      state.participant={nome:authorization.nome || state.user.user_metadata?.full_name || email.split("@")[0],email,user_id:state.user.id,celular:authorization.celular||"",time_favorito:authorization.time_favorito||null};
      return;
    }
  }

  const {data,error}=await sb.from("participantes").select("*").eq("user_id",state.user.id).maybeSingle();
  if(error) throw error;
  if(data){ state.participant=data; return; }
  try{
    const {data:created,error:createError}=await sb.rpc("registrar_meu_perfil_consolidado",{});
    if(createError) throw createError;
    state.participant=Array.isArray(created)?created[0]:created;
  }catch(err){
    console.warn("Criação automática de perfil indisponível.",err);
    throw new Error("Não foi possível consolidar seu perfil competitivo.",{cause:err});
  }
}
function normalizeBrazilPhone(value){
  const digits=String(value||"").replace(/\D/g,"");
  if(!digits) return "";
  return digits.startsWith("55") ? digits : `55${digits}`;
}

function formatBrazilPhone(value){
  let digits=String(value||"").replace(/\D/g,"");
  if(digits.startsWith("55")) digits=digits.slice(2);
  digits=digits.slice(0,11);
  if(digits.length<=2) return digits;
  if(digits.length<=6) return `(${digits.slice(0,2)}) ${digits.slice(2)}`;
  if(digits.length<=10) return `(${digits.slice(0,2)}) ${digits.slice(2,6)}-${digits.slice(6)}`;
  return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`;
}

function renderEditableProfile(){
  const nameInput=$("profileNameInput");
  const phoneInput=$("profilePhoneInput");
  if(nameInput) nameInput.value=state.participant?.nome||"";
  if(phoneInput) phoneInput.value=formatBrazilPhone(state.participant?.celular||state.membership?.celular||"");
  if($("profileName")) $("profileName").textContent=state.participant?.nome||"Participante";
  if($("profileEmail")) $("profileEmail").textContent=state.user?.email||"";
}

async function saveOwnProfile(event){
  event?.preventDefault();
  event?.stopPropagation();
  event?.stopImmediatePropagation?.();
  if(saveOwnProfile.busy) return;

  const name=$("profileNameInput")?.value.trim();
  const phone=normalizeBrazilPhone($("profilePhoneInput")?.value);
  const status=$("profileFormStatus");
  const button=$("saveProfileBtn");
  if(!name || name.length<2){ if(status) status.textContent="Informe um nome com pelo menos 2 caracteres."; return; }
  if(phone && (phone.length<12 || phone.length>13)){ if(status) status.textContent="Confira o DDD e o número do celular."; return; }

  saveOwnProfile.busy=true;
  button.disabled=true;
  button.textContent="Salvando…";
  if(status) status.textContent="Salvando seus dados…";

  try{
    const previousName=state.participant?.nome || "";
    const {data,error}=await sb.rpc("atualizar_meu_perfil_v2",{p_nome:name,p_celular:phone||null});
    if(error) throw error;

    const updated=Array.isArray(data)?data[0]:data;
    if(!updated?.user_id) throw new Error("O servidor não confirmou a gravação do perfil. Execute a migração v6.5.0d no Supabase.");

    const {data:confirmed,error:confirmError}=await sb.from("participantes")
      .select("*")
      .eq("user_id",state.user.id)
      .single();
    if(confirmError) throw confirmError;
    if(String(confirmed?.nome||"").trim()!==name) throw new Error("A alteração não foi persistida no banco. Execute novamente a migração v6.5.0d no Supabase.");

    state.participant={...state.participant,...confirmed,nome:name,celular:phone};
    state.membership={...state.membership,nome:name,celular:phone};
    state.participants=state.participants.map(item=>String(item.user_id)===String(state.user.id)?{...item,...confirmed,nome:name,celular:phone}:item);
    state.ownPicks=state.ownPicks.map(item=>({...item,usuario:name}));
    state.publicPicks=state.publicPicks.map(item=>String(item.user_id)===String(state.user.id)?{...item,usuario:name}:item);
    state.pickCounts=state.pickCounts.map(item=>item.usuario===previousName?{...item,usuario:name}:item);

    renderEditableProfile();
    $("headerUserName").textContent=name.split(/\s+/)[0];
    $("userMenuBtn").setAttribute("aria-label",`Perfil de ${name}. Abrir menu da conta`);
    $("userMenuBtn").setAttribute("title",name);
    applyFavoriteTeamIdentity();
    renderRanking(); renderHome(); renderStats(); renderMyTeam();
    if(isAdminUser()) renderAdminParticipants();
    if(status) status.textContent="Dados atualizados e confirmados no banco.";
    message("Seu perfil foi atualizado com sucesso.");
  }catch(err){
    console.error("Falha ao salvar perfil",err);
    const detail=err?.message||"Não foi possível atualizar seus dados.";
    if(status) status.textContent=detail;
    message(detail,true);
  }finally{
    saveOwnProfile.busy=false;
    button.disabled=false;
    button.textContent="Salvar dados";
  }
}

function renderPushPreferences(){
  const status=$("pushPreferenceStatus");
  const enable=$("enablePushBtn");
  const disable=$("disablePushBtn");
  if(!status || !enable || !disable) return;
  const supported=supportsWebPush(window);
  const active=Boolean(state.pushSubscription);
  enable.disabled=!supported || Notification.permission==="denied";
  show("enablePushBtn",!active);
  show("disablePushBtn",active);
  if(!supported) status.textContent="Este navegador não oferece notificações Web Push para o Bolão.";
  else if(active) status.textContent="Lembretes ativos neste aparelho.";
  else if(Notification.permission==="denied") status.textContent="As notificações estão bloqueadas nas configurações deste navegador.";
  else status.textContent="Os lembretes estão desativados neste aparelho.";
}

function pushPromptStorageKey(){return participantSeasonKey("push-activation-prompt",state.user?.id,state.seasonContext);}
function pushPromptDismissedUntil(){
  try{return Number(readStoredValue("localStorage",pushPromptStorageKey()))||0;}catch(_error){return 0;}
}
function closePushActivationPrompt({restoreFocus=true}={}){
  show("pushActivationPrompt",false);
  document.body.classList.remove("modal-open");
  if(restoreFocus) pushPromptReturnFocus?.focus?.();
  pushPromptReturnFocus=null;
}
function dismissPushActivationPrompt(){
  try{writeStoredValue("localStorage",pushPromptStorageKey(),String(nextPushActivationPromptDate()));}catch(_error){}
  closePushActivationPrompt();
}
function maybeOpenPushActivationPrompt(){
  const home=$("homeTab");
  const preview=isPushActivationPromptPreview(window.location);
  const eligible=preview||shouldOfferPushActivation({
    supported:supportsWebPush(window)&&state.pushSubscriptionStatusKnown,permission:window.Notification?.permission,
    activeDeviceCount:state.pushActiveDeviceCount,dismissedUntil:pushPromptDismissedUntil(),
    homeVisible:Boolean(home&&!home.classList.contains("hidden")),shownThisSession:pushPromptShownThisSession,
  });
  if(!eligible) return false;
  pushPromptShownThisSession=true;
  pushPromptReturnFocus=document.activeElement;
  show("pushActivationPrompt",true);
  document.body.classList.add("modal-open");
  if(preview) $("pushActivationStatus").textContent="Prévia visual: nenhuma permissão será solicitada.";
  setTimeout(()=>$("pushActivationEnable")?.focus(),30);
  return true;
}
function schedulePushActivationPrompt(){
  clearTimeout(pushPromptTimer);
  pushPromptTimer=setTimeout(maybeOpenPushActivationPrompt,PUSH_ACTIVATION_PROMPT_DELAY_MS);
}
async function enablePushFromPrompt(){
  const button=$("pushActivationEnable");
  const status=$("pushActivationStatus");
  if(isPushActivationPromptPreview(window.location)){closePushActivationPrompt();return;}
  if(button){button.disabled=true;button.textContent="Ativando…";}
  if(status) status.textContent="O navegador solicitará sua autorização.";
  await enablePushNotifications();
  if(state.pushSubscription){
    state.pushActiveDeviceCount=Math.max(1,state.pushActiveDeviceCount);
    closePushActivationPrompt({restoreFocus:false});
    message("Notificações ativadas neste aparelho.");
  }else dismissPushActivationPrompt();
  if(button){button.disabled=false;button.textContent="Ativar notificações";}
}

async function initializePushPreferences(){
  if(!supportsWebPush(window)){ renderPushPreferences(); return; }
  try{
    state.pushRegistration=await navigator.serviceWorker.register(`/service-worker.js?v=${APP_VERSION}`);
    const browserSubscription=await currentPushSubscription(state.pushRegistration);
    const {data,error}=await sb.from("push_subscriptions").select("endpoint,ativo").eq("user_id",state.user.id).eq("ativo",true);
    if(error) throw error;
    const activeSubscriptions=data||[];
    state.pushActiveDeviceCount=activeSubscriptions.length;
    state.pushSubscriptionStatusKnown=true;
    state.pushSubscription=browserSubscription&&activeSubscriptions.some(item=>item.endpoint===browserSubscription.endpoint)?browserSubscription:null;
  }catch(error){
    console.warn("Não foi possível preparar as notificações neste aparelho.",error);
  }
  renderPushPreferences();
  schedulePushActivationPrompt();
}

async function sessionToken(){
  const {data}=await sb.auth.getSession();
  const token=data?.session?.access_token;
  if(!token) throw new Error("Sua sessão expirou. Entre novamente.");
  return token;
}

async function loadAdminCommunicationStatus(){
  if(!isAdminUser()) return null;
  const token=await sessionToken();
  const response=await fetch("/.netlify/functions/status-comunicacao-participantes",{headers:{Authorization:`Bearer ${token}`,Accept:"application/json"},cache:"no-store"});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok || payload?.ok!==true) throw new Error(payload?.error||"Não foi possível consultar o status de comunicação.");
  return payload;
}

async function enablePushNotifications(){
  const button=$("enablePushBtn");
  const status=$("pushPreferenceStatus");
  if(!supportsWebPush(window)){ renderPushPreferences(); return; }
  button.disabled=true;
  if(status) status.textContent="Solicitando autorização ao navegador…";
  try{
    const permission=Notification.permission==="default"?await Notification.requestPermission():Notification.permission;
    if(permission!=="granted") throw new Error("A autorização não foi concedida. Você pode continuar usando o Bolão normalmente.");
    state.pushRegistration=state.pushRegistration||await navigator.serviceWorker.register(`/service-worker.js?v=${APP_VERSION}`);
    const token=await sessionToken();
    const response=await fetch("/.netlify/functions/configuracao-web-push",{headers:{Authorization:`Bearer ${token}`,Accept:"application/json"},cache:"no-store"});
    const config=await response.json();
    if(!response.ok || !config?.publicKey) throw new Error(config?.error||"A configuração de notificações está indisponível.");
    let browserSubscription=await currentPushSubscription(state.pushRegistration);
    if(browserSubscription && !state.pushSubscription){
      await browserSubscription.unsubscribe();
      browserSubscription=null;
    }
    state.pushSubscription=browserSubscription||await createPushSubscription(state.pushRegistration,config.publicKey);
    const row=subscriptionRow(state.pushSubscription,state.user.id);
    const {error}=await sb.from("push_subscriptions").upsert(row,{onConflict:"endpoint"});
    if(error) throw error;
    state.pushActiveDeviceCount=Math.max(1,state.pushActiveDeviceCount);
    if(status) status.textContent="Lembretes ativados neste aparelho.";
    renderPushPreferences();
  }catch(error){
    state.pushSubscription=null;
    state.pushActiveDeviceCount=Math.max(0,state.pushActiveDeviceCount-1);
    if(status) status.textContent=error.message||"Não foi possível ativar os lembretes.";
    renderPushPreferences();
  }finally{ button.disabled=false; }
}

async function disablePushNotifications(){
  const button=$("disablePushBtn");
  const status=$("pushPreferenceStatus");
  button.disabled=true;
  if(status) status.textContent="Desativando lembretes neste aparelho…";
  try{
    const subscription=state.pushSubscription||await currentPushSubscription(state.pushRegistration);
    if(subscription){
      const {error}=await sb.from("push_subscriptions").delete().eq("endpoint",subscription.endpoint);
      if(error) throw error;
      await subscription.unsubscribe();
    }
    state.pushSubscription=null;
    renderPushPreferences();
  }catch(error){
    if(status) status.textContent=error.message||"Não foi possível desativar os lembretes.";
  }finally{ button.disabled=false; }
}
saveOwnProfile.busy=false;

function renderMembershipStatus(){
  const status=state.membership?.status || "pending";
  const map={
    pending:{icon:"⏳",title:"Cadastro aguardando aprovação",text:"Cadastro enviado! Aguarde a aprovação do administrador. Para conferir se seu acesso foi liberado, toque em “Verificar aprovação agora”."},
    rejected:{icon:"🚫",title:"Solicitação não aprovada",text:"Seu pedido de participação foi analisado e não foi aprovado. Fale com o administrador caso precise de mais informações."},
    inactive:{icon:"🔒",title:"Acesso desativado",text:"Seu acesso ao bolão está temporariamente desativado. Seu histórico permanece preservado."}
  };
  const content=map[status]||map.pending;
  $("membershipStatusIcon").textContent=content.icon;
  $("membershipStatusTitle").textContent=content.title;
  $("membershipStatusText").textContent=content.text;
  $("membershipStatusEmail").textContent=state.user?.email||"";
  show("membershipRetryBtn",status==="pending");
  show("welcome",false); show("app",false); show("loginBtn",false); show("headerUser",true); show("activationFailureStatus",false); show("membershipStatus",true);
  if(status==="pending") startMembershipStatusPolling(); else stopMembershipStatusPolling();
}

function startMembershipStatusPolling(){
  if(membershipStatusTimer)return;
  membershipStatusTimer=setInterval(async()=>{
    if(document.hidden||membershipStatusRefreshBusy||state.membership?.status!=="pending")return;
    await refreshMembershipStatus();
  },15000);
}

async function refreshMembershipStatus(){
  if(membershipStatusRefreshBusy)return;membershipStatusRefreshBusy=true;
  try{await loadParticipant();if(state.membership?.status==="approved"){stopMembershipStatusPolling();await initialize({user:state.user});}else renderMembershipStatus();}
  catch(error){console.warn("Não foi possível atualizar o estado do cadastro.",error);}
  finally{membershipStatusRefreshBusy=false;}
}

function renderActivationFailure(error){
  stopMembershipStatusPolling();show("welcome",false);show("app",false);show("membershipStatus",false);show("noLeagueStatus",false);show("activationFailureStatus",true);
  $("activationFailureText").textContent="Seu cadastro e suas ligas permanecem preservados. Tente novamente em instantes.";
  console.warn("Ativação competitiva incompleta.",error);
}


function applyCanonicalParticipantNames(){
  const byUserId=new Map((state.participants||[])
    .filter(item=>item?.user_id && item?.nome)
    .map(item=>[String(item.user_id),String(item.nome).trim()]));

  // Constrói um mapa de apelidos históricos para o nome atual. Isso é
  // necessário porque algumas views antigas expõem apenas `usuario`, sem
  // `user_id`. Ao renomear um participante, seus palpites históricos podem
  // continuar trazendo o nome anterior e criar uma segunda linha no ranking.
  const aliases=new Map();
  const registerAlias=pick=>{
    const oldName=String(pick?.usuario||'').trim();
    const canonical=pick?.user_id ? byUserId.get(String(pick.user_id)) : null;
    if(oldName && canonical && oldName!==canonical) aliases.set(oldName,canonical);
  };
  (state.ownPicks||[]).forEach(registerAlias);
  (state.publicPicks||[]).forEach(registerAlias);

  const canonicalName=name=>{
    let current=String(name||'').trim();
    const visited=new Set();
    while(aliases.has(current) && !visited.has(current)){
      visited.add(current);
      current=aliases.get(current);
    }
    return current;
  };

  const canonicalize=pick=>{
    const byId=pick?.user_id ? byUserId.get(String(pick.user_id)) : null;
    const canonical=byId || canonicalName(pick?.usuario);
    return canonical && canonical!==pick?.usuario ? {...pick,usuario:canonical} : pick;
  };

  state.ownPicks=(state.ownPicks||[]).map(canonicalize);
  state.publicPicks=(state.publicPicks||[]).map(canonicalize);

  // Consolida contagens duplicadas geradas pelo nome antigo, mantendo a maior
  // quantidade reportada para cada participante canônico.
  const countsByName=new Map();
  for(const item of state.pickCounts||[]){
    const name=canonicalName(item?.usuario);
    if(!name) continue;
    const quantity=Number(item?.quantidade)||0;
    countsByName.set(name,Math.max(countsByName.get(name)||0,quantity));
  }
  const validNames=new Set((state.participants||[]).map(item=>String(item?.nome||'').trim()).filter(Boolean));
  state.pickCounts=[...countsByName.entries()]
    .filter(([name])=>validNames.has(name))
    .map(([usuario,quantidade])=>({usuario,quantidade,user_id:(state.participants||[]).find(item=>String(item?.nome||'').trim()===usuario)?.user_id||null}));
}

async function loadLeagueContext(league){
  if(state.seasonContext && (String(league?.temporada_id)!==String(state.seasonContext.temporada_id)||Number(league?.temporada_ano)!==state.seasonContext.ano)) throw new Error("Liga fora da temporada operacional.");
  if(!league?.liga_id) throw new Error("Nenhuma liga ativa está disponível para esta conta.");
  resetRoundHighlightsContext();
  const requestId=leagueRequestGate.issue();
  const params={p_liga_id:league.liga_id};
  const userId=state.user?.id;
  const isCurrent=()=>leagueRequestGate.isCurrent(requestId)&&state.user?.id===userId;
  const [{data:members,error:membersErr},{data:publicPicks,error:publicPicksErr,cancelled:publicPicksCancelled},{data:counts,error:countsErr},{data:ranking,error:rankingErr},{data:rankingMovement,error:rankingMovementErr},{data:profiles,error:profilesErr}]=await Promise.all([
    sb.rpc("listar_membros_liga",params),
    loadLeaguePublicPicks({supabase:sb,leagueId:league.liga_id,isCurrent}),
    sb.rpc("obter_contagem_palpites_liga",params),
    sb.rpc("obter_ranking_liga",params),
    sb.rpc("obter_movimentacao_ranking_liga",params),
    sb.from("participantes").select("user_id,nome,email,time_favorito,ativo")
  ]);
  if(publicPicksCancelled||!isCurrent())return false;
  const error=membersErr||publicPicksErr||countsErr||rankingErr||profilesErr;
  if(error) throw error;
  if(rankingMovementErr) console.warn("A movimentação do Ranking não pôde ser carregada.",rankingMovementErr);
  if(!leagueRequestGate.isCurrent(requestId)) return false;
  const scopedProfiles=filterProfilesByMembers(profiles||[],members||[]);
  const memberById=new Map((members||[]).map(member=>[String(member.user_id),member]));
  state.participants=scopedProfiles.map(profile=>({...profile,...memberById.get(String(profile.user_id))}));
  state.publicPicks=publicPicks||[];
  publicPicksRefreshPending=false;
  state.pickCounts=counts||[];
  state.leagueRanking=ranking||[];
  state.leagueRankingMovement=rankingMovement||[];
  state.activeLeague=league;
  state.leagueContextStatus="ready";
  persistActiveLeague(league,{userId:state.user?.id,storage:browserStorage("localStorage"),seasonContext:state.seasonContext});
  applyCanonicalParticipantNames();
  renderLeagueContext();
  return true;
}

async function loadLegacyCompetitiveContext(league){
  resetRoundHighlightsContext();
  const [{data:profiles,error:profilesError},{data:publicPicks,error:picksError},{data:counts,error:countsError}]=await Promise.all([
    sb.from("participantes").select("user_id,nome,email,time_favorito,ativo").eq("ativo",true),
    sb.from("palpites_encerrados_publicos").select("*"),
    sb.from("contagem_palpites_participantes").select("*")
  ]);
  const error=profilesError||picksError||countsError;
  if(error) throw error;
  state.participants=profiles||[];state.publicPicks=publicPicks||[];state.pickCounts=counts||[];state.leagueRanking=null;state.leagueRankingMovement=[];
  state.activeLeague=league;state.leagueContextStatus="legacy";applyCanonicalParticipantNames();renderLeagueContext();
}

async function fetchMatchProjections(games){
  const gameIds=(games||[]).map(game=>game.id_jogo);
  const [{data:eventProjections,error:eventProjectionsErr},{data:detailProjections,error:detailProjectionsErr}]=gameIds.length
    ? await Promise.all([
      sb.from("eventos_partida_cache").select("id_jogo,id_externo,eventos,observado_em").in("id_jogo",gameIds),
      sb.from("detalhes_partida_cache").select("id_jogo,id_externo,estatisticas,escalacoes,estatisticas_observadas_em,escalacoes_observadas_em").in("id_jogo",gameIds),
    ])
    : [{data:[],error:null},{data:[],error:null}];
  if(eventProjectionsErr) console.warn("Os detalhes dos gols não puderam ser carregados.",eventProjectionsErr);
  if(detailProjectionsErr) console.warn("As estatísticas e escalações não puderam ser carregadas.",detailProjectionsErr);
  return {events:eventProjections||[],details:detailProjections||[],failed:Boolean(eventProjectionsErr||detailProjectionsErr)};
}

let startupMatchDetails=null;

function showMatchDetailsStatus(text){
  for(const tab of ["games","myTeam"]){
    $(tab+"MatchDetailsStatus").textContent=text;
    show(tab+"MatchDetailsStatus",Boolean(text));
  }
}

function loadStartupMatchDetails(){
  const pending=startupMatchDetails;
  if(!pending||pending.request) return;
  showMatchDetailsStatus(state.games.length?"Estatísticas e escalações em atualização.":"Carregando detalhes das partidas…");
  pending.request=fetchMatchProjections(state.games).then(({events,details,failed})=>{
    if(startupMatchDetails!==pending||state.user?.id!==pending.userId) return;
    // Keep projections that arrived through live updates while this request ran.
    const merge=(loaded,current)=>{
      const byGame=new Map(loaded.map(item=>[Number(item.id_jogo),item]));
      for(const item of current) byGame.set(Number(item.id_jogo),item);
      return [...byGame.values()];
    };
    state.gameEventProjections=merge(events,state.gameEventProjections);
    state.gameDetailProjections=merge(details,state.gameDetailProjections);
    if(!failed) startupMatchDetails=null;
    showMatchDetailsStatus(failed?"Detalhes indisponíveis. Abra a tela novamente para tentar.":"");
    if(!$("gamesTab").classList.contains("hidden")) renderGames();
    if(!$("myTeamTab").classList.contains("hidden")) renderMyTeam();
  }).catch(error=>{
    if(startupMatchDetails===pending){
      showMatchDetailsStatus("Detalhes indisponíveis. Abra a tela novamente para tentar.");
      console.warn("Não foi possível carregar os detalhes das partidas.",error);
    }
  }).finally(()=>{pending.request=null;});
}

async function loadData({deferMatchDetails=false}={}){
  const context=await loadSeasonContext(sb);
  if(state.seasonContext && (String(state.seasonContext.temporada_id)!==String(context.temporada_id)
      || state.seasonContext.ano!==context.ano)) throw new Error("A temporada mudou. Reabra o app para continuar.");
  state.seasonContext=context;
  applySeasonPresentation(document,context);
  loadPickDrafts();
  if(state.standings && !standingsMatchSeason(state.standings,context.ano)) state.standings=null;
  const {data:games,error:gErr}=await sb.from("jogos").select("*").eq("temporada",context.ano).order("rodada").order("inicio");
  if(gErr) throw gErr;
  const gameIds=(games||[]).map(game=>game.id_jogo);
  const {events,details}=deferMatchDetails
    ? {events:[],details:[]}
    : await fetchMatchProjections(games);
  const mainRound=currentRoundNumber(games);
  const earlierRounds=legacyPendingRounds(games,mainRound,Date.now(),game=>gameStatusDisplay(game).key);
  const adminGameIds=[...new Set([adminRoundGameIds(games,mainRound),...earlierRounds.map(round=>adminRoundGameIds(games,round))].flat())];
  const [{data:picks,error:pErr},{data:leagues,error:leaguesErr},{data:adminProgress,error:adminProgressErr},{data:authorized,error:authorizedErr},{data:participantLimit,error:participantLimitErr},{data:leagueManager,error:leagueManagerErr},{data:leagueAssignments,error:leagueAssignmentsErr},{data:participantSituations,error:participantSituationsErr},communicationResult] = await Promise.all([
    gameIds.length ? sb.from("palpites").select("*").eq("user_id",state.user.id).in("id_jogo",gameIds) : Promise.resolve({data:[],error:null}),
    sb.rpc("listar_minhas_ligas"),
    loadAdminPickProgress({supabase:sb,isAdmin:isAdminUser(),gameIds:adminGameIds}),
    loadAuthorizedParticipants({supabase:sb}),
    isAdminUser() ? sb.rpc("obter_limite_participantes_ativos") : Promise.resolve({data:10,error:null}),
    isAdminUser() ? sb.rpc("sou_gestor_central_ligas") : Promise.resolve({data:false,error:null}),
    loadLeagueAssignments({supabase:sb,isAdmin:isAdminUser()}),
    isAdminUser() ? sb.rpc("listar_situacao_participantes_ligas") : Promise.resolve({data:[],error:null}),
    loadAdminCommunicationStatus().then(data=>({data,error:null})).catch(error=>({data:null,error}))
  ]);
  if(pErr) throw pErr;
  if(leaguesErr) throw new Error("Não foi possível carregar suas ligas.");
  if(adminProgressErr) console.warn("O progresso administrativo não pôde ser carregado.",adminProgressErr);
  state.adminProgressAvailable=!adminProgressErr;
  if(authorizedErr) console.warn("O cadastro dinâmico de participantes não pôde ser carregado.",authorizedErr);
  if(participantLimitErr) console.warn("O limite configurável de participantes não pôde ser carregado.",participantLimitErr);
  if(leagueManagerErr) console.warn("A gestão central de ligas não pôde ser confirmada.",leagueManagerErr);
  if(leagueAssignmentsErr) console.warn("As designações pendentes não puderam ser carregadas.",leagueAssignmentsErr);
  state.adminParticipantDataAvailable=!authorizedErr&&!leagueAssignmentsErr;
  if(participantSituationsErr) console.warn("As situações de ligas dos participantes não puderam ser carregadas.",participantSituationsErr);
  if(communicationResult.error) console.warn("O status de comunicação dos participantes não pôde ser carregado.",communicationResult.error);
  startupMatchDetails=deferMatchDetails?{userId:state.user.id,request:null}:null;
  showMatchDetailsStatus("");
  state.games=games||[]; state.gameEventProjections=events; state.gameDetailProjections=details; state.ownPicks=picks||[]; state.leagues=leaguesForSeason(leagues,context); state.adminPickProgress=adminProgress||[]; state.authorizedParticipants=authorized||[]; state.adminCommunicationStatus=communicationResult.data; state.participantLimit=Math.max(1,Number(participantLimit)||10); state.leagueManager=leagueManager===true; state.leagueAssignments=leagueAssignments||[]; state.participantSituations=participantSituations||[];
  if(GAME_GOAL_EVENTS_PREVIEW){
    const previews=buildGameGoalEventsRoundPreview(state.games,26);
    const previewIds=new Set(previews.map(item=>Number(item.id_jogo)));
    state.gameEventProjections=[...state.gameEventProjections.filter(item=>!previewIds.has(Number(item.id_jogo))),...previews];
  }
  const league=chooseActiveLeague(state.leagues,{userId:state.user?.id,storage:browserStorage("localStorage"),seasonContext:state.seasonContext});
  if(!league){ if(state.leagueManager) await refreshAdminLeagues(); return false; }
  if(COMPETITIVE_READ_MODE==="legacy") await loadLegacyCompetitiveContext(league);
  else await loadLeagueContext(league);
  if(state.leagueManager) await refreshAdminLeagues();
  renderSyncStatus();
  return true;
}

function renderSyncStatus(){
  const latest = state.games.map(g=>g.sincronizado_em).filter(Boolean).sort().at(-1);
  if(!latest) return;
  $("syncStatus").textContent=`Atualizado ${new Date(latest).toLocaleDateString("pt-BR")}`;
  show("syncStatus",true);
}

function renderLeagueContext(){
  show("invertedScoreRule",Number(state.activeLeague?.temporada_ano)===2027);
  const name=activeLeagueName(state.activeLeague);
  if($("leagueShortcutName")) $("leagueShortcutName").textContent=name;
  if($("headerLeagueName")){
    $("headerLeagueName").textContent=state.activeLeague?name:"";
    $("headerLeagueName").title=state.activeLeague?name:"";
    show("headerLeagueName",Boolean(state.activeLeague));
  }
  show("adminLeaguesCard",state.leagueManager);
  const options=$("leagueSelectorOptions");
  if(!options) return;
  options.innerHTML=(state.leagues||[]).map(league=>{
    const selected=String(league.liga_id)===String(state.activeLeague?.liga_id);
    return `<button type="button" class="league-selector-option ${selected?'is-selected':''}" role="radio" aria-checked="${selected}" data-league-id="${escapeHtml(league.liga_id)}"><span aria-hidden="true">${league.liga_tipo==='standard'?'🏆':'👥'}</span><span><strong>${escapeHtml(activeLeagueName(league))}</strong><small>${league.liga_tipo==='standard'?'Liga Standard':'Liga privada'} · ${escapeHtml(league.temporada_nome||league.temporada_ano||'Temporada ativa')}</small></span><i aria-hidden="true">${selected?'✓':'›'}</i></button>`;
  }).join("");
}

function openLeagueSelector(trigger){
  leagueSelectorReturnFocus=trigger||document.activeElement;
  renderLeagueContext();
  $("leagueSelectorStatus").textContent=(state.leagues||[]).length===1?"Esta é sua única liga ativa no momento.":"Escolha a liga que deseja acompanhar.";
  $("leagueSelectorModal")?.classList.remove("hidden");
  document.body.classList.add("modal-open");
  setTimeout(()=>document.querySelector('#leagueSelectorModal .league-selector-option[aria-checked="true"]')?.focus()||$("leagueSelectorClose")?.focus(),40);
}

function closeLeagueSelector(){
  $("leagueSelectorModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  const target=leagueSelectorReturnFocus;
  leagueSelectorReturnFocus=null;
  target?.focus?.();
}

function leagueActionLabel(action){return ({adicionado:"adicionou",reativado:"reativou",inativado:"inativou",papel_alterado:"alterou a função de"})[action]||action;}
function leagueLifecycleActionLabel(action){return ({criada:"criou a liga",renomeada:"renomeou a liga",arquivada:"arquivou a liga",reativada:"reativou a liga"})[action]||action;}
function renderLeagueManagement(){
  const target=state.adminTargetLeague;
  $("leagueAdminSummary").textContent=`${target?.liga_nome||"Liga"} · administração exclusiva do gestor central`;
  $("leagueNameInput").value=target?.liga_nome||"";
  const standard=target?.liga_tipo==="standard";
  $("leagueNameInput").disabled=standard;
  $("leagueRenameButton").disabled=standard;
  $("leagueArchiveButton").disabled=standard;
  $("leagueMembersList").innerHTML=(state.leagueManagedMembers||[]).map(member=>{
    const ownMembership=String(member.user_id)===String(state.user?.id);
    const actions=ownMembership?'<small>Gestor central</small>':member.status==='ativo'?`<button class="secondary" type="button" data-league-member-status="${escapeHtml(member.user_id)}" data-next-active="false">Inativar</button>`:`<button class="secondary" type="button" data-league-member-status="${escapeHtml(member.user_id)}" data-next-active="true">Reativar</button>`;
    return `<article class="league-member-row ${member.status==='ativo'?'':'is-inactive'}"><div><strong>${escapeHtml(member.nome)}</strong><small>${escapeHtml(member.email)} · ${member.papel==='administrador'?'Administrador':'Membro'} · ${member.status==='ativo'?'Ativo':'Inativo'}</small></div><div class="league-member-actions">${actions}</div></article>`;
  }).join("")||'<p class="muted-note">Nenhum membro encontrado.</p>';
  const lifecycle=(state.leagueLifecycleAudit||[]).filter(row=>String(row.liga_id)===String(target?.liga_id)).map(row=>`<article class="league-audit-row"><strong>${escapeHtml(row.autor_nome)} ${escapeHtml(leagueLifecycleActionLabel(row.acao))}</strong><small>${escapeHtml(new Date(row.criado_em).toLocaleString('pt-BR'))}${row.nome_anterior!==row.nome_novo?` · ${escapeHtml(row.nome_anterior||'—')} → ${escapeHtml(row.nome_novo||'—')}`:''}</small></article>`);
  const memberships=(state.leagueMemberAudit||[]).map(row=>`<article class="league-audit-row"><strong>${escapeHtml(row.autor_nome)} ${escapeHtml(leagueActionLabel(row.acao))} ${escapeHtml(row.nome)}</strong><small>${escapeHtml(new Date(row.criado_em).toLocaleString('pt-BR'))}${row.papel_anterior!==row.papel_novo?` · ${escapeHtml(row.papel_anterior||'—')} → ${escapeHtml(row.papel_novo||'—')}`:''}</small></article>`);
  $("leagueAuditList").innerHTML=[...lifecycle,...memberships].join("")||'<p class="muted-note">Nenhuma alteração registrada.</p>';
}
async function loadLeagueManagement(){
  const params={p_liga_id:state.adminTargetLeague?.liga_id};
  const [{data:members,error:membersError},{data:audit,error:auditError},{data:lifecycle,error:lifecycleError},{data:directory,error:directoryError}]=await Promise.all([sb.rpc("listar_gestao_membros_liga",params),sb.rpc("listar_auditoria_membros_liga",params),sb.rpc("listar_auditoria_ligas"),sb.rpc("listar_diretorio_participantes_liga",{...params,p_busca:$("leagueDirectorySearch")?.value.trim()||null})]);
  if(membersError||auditError||lifecycleError||directoryError) throw membersError||auditError||lifecycleError||directoryError;
  state.leagueManagedMembers=members||[]; state.leagueMemberAudit=audit||[]; state.leagueLifecycleAudit=lifecycle||[]; state.leagueDirectory=directory||[]; selectedLeagueDirectoryUsers.clear(); renderLeagueManagement(); renderLeagueDirectory();
}
async function openLeagueManagement(leagueId,trigger){
  const target=state.administeredLeagues.find(item=>String(item.liga_id)===String(leagueId));
  if(!target||target.liga_status!=="ativa") return;
  state.adminTargetLeague=target; leagueAdminReturnFocus=trigger||document.activeElement; show("leagueAdminModal",true); document.body.classList.add("modal-open"); $("leagueAdminStatus").textContent="Carregando membros…";
  try{await loadLeagueManagement();$("leagueAdminStatus").textContent="";setTimeout(()=>$("leagueDirectorySearch")?.focus(),30);}catch(error){$("leagueAdminStatus").textContent=error.message||"Não foi possível carregar a administração da liga.";}
}
function closeLeagueManagement(){show("leagueAdminModal",false);document.body.classList.remove("modal-open");const target=leagueAdminReturnFocus;leagueAdminReturnFocus=null;target?.focus?.();}
async function refreshAfterLeagueMutation(messageText){await loadLeagueManagement();if(String(state.adminTargetLeague?.liga_id)===String(state.activeLeague?.liga_id)){if(COMPETITIVE_READ_MODE==="legacy")await loadLegacyCompetitiveContext(state.activeLeague);else await loadLeagueContext(state.activeLeague);renderLeagueScopedViews();}await loadAdministeredLeagues();renderAdminLeagues();message(messageText);}
async function changeLeagueMemberStatus(userId,active){if(!confirm(`${active?'Reativar':'Inativar'} este membro somente nesta liga? Os palpites serão preservados.`))return;try{const {error}=await sb.rpc("alterar_status_membro_liga",{p_liga_id:state.adminTargetLeague.liga_id,p_user_id:userId,p_ativo:active});if(error)throw error;await refreshAfterLeagueMutation(active?"Membro reativado.":"Membro inativado. Histórico preservado.");}catch(error){message(error.message||"Não foi possível alterar o membro.",true);}}

function renderLeagueDirectory(){
  const list=$("leagueDirectoryList"); if(!list)return;
  list.innerHTML=(state.leagueDirectory||[]).map(person=>{const active=person.status_na_liga==="ativo";const checked=selectedLeagueDirectoryUsers.has(person.user_id);return `<label class="league-directory-row ${active?'is-member':''}"><input type="checkbox" value="${escapeHtml(person.user_id)}" ${active?'disabled':checked?'checked':''}><span><strong>${escapeHtml(person.nome)}</strong><small>${escapeHtml(person.email_mascarado)} · ${escapeHtml(person.celular_mascarado)} · ${Number(person.ligas_ativas)||0} liga(s)</small></span><em>${active?'Já participa':person.status_na_liga==='inativo'?'Reativar':'Disponível'}</em></label>`;}).join("")||'<p class="muted-note">Nenhum participante elegível encontrado.</p>';
  $("leagueDirectorySelection").textContent=`${selectedLeagueDirectoryUsers.size} selecionado${selectedLeagueDirectoryUsers.size===1?'':'s'}`;
  $("leagueDirectoryAddButton").disabled=selectedLeagueDirectoryUsers.size===0;
}
async function searchLeagueDirectory(event){event?.preventDefault();$("leagueAdminStatus").textContent="Buscando…";const {data,error}=await sb.rpc("listar_diretorio_participantes_liga",{p_liga_id:state.adminTargetLeague.liga_id,p_busca:$("leagueDirectorySearch").value.trim()||null});if(error){$("leagueAdminStatus").textContent=error.message||"Não foi possível buscar participantes.";return;}state.leagueDirectory=data||[];selectedLeagueDirectoryUsers.clear();renderLeagueDirectory();$("leagueAdminStatus").textContent="";}
async function addSelectedLeagueMembers(){const ids=[...selectedLeagueDirectoryUsers];if(!ids.length)return;$("leagueAdminStatus").textContent="Adicionando participantes…";$("leagueDirectoryAddButton").disabled=true;try{const {data,error}=await sb.rpc("adicionar_membros_liga_em_lote",{p_liga_id:state.adminTargetLeague.liga_id,p_user_ids:ids});if(error)throw error;const result=Array.isArray(data)?data[0]:data;await refreshAfterLeagueMutation(`${Number(result?.adicionados)||0} adicionado(s), ${Number(result?.reativados)||0} reativado(s).`);$("leagueAdminStatus").textContent="";}catch(error){$("leagueAdminStatus").textContent=error.message||"Não foi possível adicionar os participantes.";renderLeagueDirectory();}}

async function loadAdministeredLeagues(){const {data,error}=await sb.rpc("listar_ligas_administracao");if(error)throw error;state.administeredLeagues=data||[];return state.administeredLeagues;}
function renderAdminLeagues(){const list=$("adminLeaguesList");if(!list)return;$("adminLeaguesCount").textContent=`${state.administeredLeagues.length} liga${state.administeredLeagues.length===1?'':'s'}`;list.innerHTML=state.administeredLeagues.map(item=>{const active=item.liga_status==="ativa";const current=String(item.liga_id)===String(state.activeLeague?.liga_id);return `<article class="admin-league-row ${active?'':'is-archived'}"><div><strong>${escapeHtml(item.liga_nome)}</strong><small>${item.liga_tipo==='standard'?'Liga Standard':'Liga privada'} · ${Number(item.membros_ativos)||0} membros · ${active?'Ativa':'Arquivada'}${current?' · Liga ativa':''}</small></div><div>${active?`<button class="secondary" type="button" data-admin-league-manage="${escapeHtml(item.liga_id)}">Administrar</button>${current?'':`<button class="secondary" type="button" data-admin-league-use="${escapeHtml(item.liga_id)}">Usar como liga ativa</button>`}`:`<button class="secondary" type="button" data-league-reactivate="${escapeHtml(item.liga_id)}">Reativar</button>${state.leagueManager&&item.liga_tipo==='privada'&&item.liga_status==='arquivada'?`<button class="danger" type="button" data-league-delete="${escapeHtml(item.liga_id)}">Excluir liga</button>`:''}`}</div></article>`;}).join("")||'<p class="muted-note">Nenhuma liga encontrada.</p>';}
let leagueDeletePreview=null,leagueDeleteReturnFocus=null,leagueDeleteBusy=false,leagueDeleteRequest=0;
function updateLeagueDeleteConfirmation(){
  const ready=Boolean(leagueDeletePreview)&&!leagueDeleteBusy&&Number(leagueDeletePreview.pendencias)===0;
  $("leagueDeleteName").disabled=!ready;
  $("leagueDeletePermanent").disabled=!ready;
  $("leagueDeleteSubmit").disabled=!ready||$("leagueDeleteName").value!==leagueDeletePreview.nome||!$("leagueDeletePermanent").checked;
  $("leagueDeleteCancel").disabled=leagueDeleteBusy;
  $("leagueDeleteClose").disabled=leagueDeleteBusy;
  $("leagueDeleteForm").setAttribute("aria-busy",String(leagueDeleteBusy));
}
async function openLeagueDeletion(leagueId,trigger){
  if(!state.leagueManager||leagueDeleteBusy)return;
  const target=state.administeredLeagues.find(item=>String(item.liga_id)===String(leagueId));
  if(!target||target.liga_tipo!=="privada"||target.liga_status!=="arquivada")return;
  const request=++leagueDeleteRequest;
  leagueDeletePreview=null;leagueDeleteReturnFocus=trigger||document.activeElement;
  $("leagueDeleteForm").reset();$("leagueDeleteCounts").textContent="";
  $("leagueDeleteIdentity").textContent=`${target.liga_nome} · ID ${target.liga_id.slice(0,8)}`;
  $("leagueDeleteStatus").textContent="Conferindo os registros desta liga…";
  updateLeagueDeleteConfirmation();show("leagueDeleteModal",true);document.body.classList.add("modal-open");
  $("leagueDeleteCancel").focus();
  try{
    const {data,error}=await sb.rpc("preparar_exclusao_liga",{p_liga_id:leagueId});
    if(request!==leagueDeleteRequest)return;
    if(error)throw error;
    if(!data||String(data.liga_id)!==String(leagueId)||!data.revisao)throw new Error("Não foi possível conferir a liga. Reabra a confirmação.");
    leagueDeletePreview=data;
    $("leagueDeleteIdentity").textContent=`${data.nome} · ID ${data.liga_id.slice(0,8)}`;
    const counts=[["Vínculos de membros (ativos e inativos)",data.membros],["Registros do histórico da liga",data.historico_liga],["Registros do histórico dos membros",data.historico_membros],["Designações já aplicadas ou canceladas",data.designacoes_resolvidas]];
    $("leagueDeleteCounts").innerHTML=counts.map(([label,count])=>`<div><dt>${label}</dt><dd>${Number(count)||0}</dd></div>`).join("");
    $("leagueDeleteStatus").textContent=Number(data.pendencias)>0?`${Number(data.pendencias)} designação(ões) pendente(s). Cancele ou resolva as pendências antes de excluir a liga.`:"Confira o nome, o identificador e os registros antes de confirmar.";
    updateLeagueDeleteConfirmation();
  }catch(error){if(request===leagueDeleteRequest){leagueDeletePreview=null;updateLeagueDeleteConfirmation();$("leagueDeleteStatus").textContent=error.message||"Não foi possível conferir a liga.";}}
}
function closeLeagueDeletion(){
  if(leagueDeleteBusy)return;
  ++leagueDeleteRequest;leagueDeletePreview=null;show("leagueDeleteModal",false);document.body.classList.remove("modal-open");
  const target=leagueDeleteReturnFocus;leagueDeleteReturnFocus=null;
  (target?.isConnected?target:$("adminCreateLeagueButton"))?.focus();
}
async function submitLeagueDeletion(event){
  event.preventDefault();updateLeagueDeleteConfirmation();
  if($("leagueDeleteSubmit").disabled)return;
  const preview=leagueDeletePreview;
  leagueDeleteBusy=true;updateLeagueDeleteConfirmation();$("leagueDeleteStatus").textContent="Excluindo liga… Aguarde a confirmação.";
  let deleted=false;
  try{
    const {data,error}=await sb.rpc("excluir_liga",{p_liga_id:preview.liga_id,p_nome_confirmacao:$("leagueDeleteName").value,p_revisao:preview.revisao});
    if(error)throw error;
    if(String(data)!==String(preview.liga_id))throw new Error("Resposta não confirmada. Atualize a lista antes de tentar novamente.");
    deleted=true;leagueDeletePreview=null;
    state.administeredLeagues=state.administeredLeagues.filter(item=>String(item.liga_id)!==String(preview.liga_id));
    state.leagues=state.leagues.filter(item=>String(item.liga_id)!==String(preview.liga_id));
    state.leagueAssignments=state.leagueAssignments.filter(item=>String(item.liga_id)!==String(preview.liga_id));
    state.leagueLifecycleAudit=state.leagueLifecycleAudit.filter(item=>String(item.liga_id)!==String(preview.liga_id));
    if(String(state.adminTargetLeague?.liga_id)===String(preview.liga_id)){
      state.adminTargetLeague=null;state.leagueManagedMembers=[];state.leagueMemberAudit=[];state.leagueDirectory=[];
    }
    if(String(state.activeLeague?.liga_id)===String(preview.liga_id)){
      leagueRequestGate.issue();resetRoundHighlightsContext();
      state.activeLeague=null;state.leagueContextStatus="idle";
      state.participants=[];state.publicPicks=[];state.pickCounts=[];state.ranking=[];state.leagueRanking=[];state.leagueRankingMovement=[];
      renderLeagueScopedViews();
    }
    renderLeagueContext();
    renderAdminLeagues();leagueDeleteBusy=false;closeLeagueDeletion();
    await reloadLeagues(state.activeLeague?.liga_id);
    await loadAdministeredLeagues();renderAdminLeagues();
    $("adminLeaguesStatus").textContent="Liga excluída permanentemente. Contas e palpites preservados.";
  }catch(error){
    if(deleted){leagueDeleteBusy=false;closeLeagueDeletion();$("adminLeaguesStatus").textContent="Liga excluída. Não foi possível atualizar todos os dados; recarregue a página.";}
    else{
      // Falha ou resposta incerta exige nova leitura; nunca reenviar automaticamente.
      leagueDeletePreview=null;$("leagueDeleteStatus").textContent=`${error.message||"Não foi possível confirmar a exclusão."} Feche e atualize a lista antes de tentar novamente.`;
    }
  }finally{leagueDeleteBusy=false;updateLeagueDeleteConfirmation();}
}
async function refreshAdminLeagues(){if(!state.leagueManager)return;$("adminLeaguesStatus").textContent="Carregando ligas…";try{await loadAdministeredLeagues();renderAdminLeagues();$("adminLeaguesStatus").textContent="";}catch(error){$("adminLeaguesStatus").textContent=error.message||"Não foi possível carregar as ligas.";}}
async function openLeagueCreation(){show("leagueCreateModal",true);document.body.classList.add("modal-open");$("leagueCreateStatus").textContent="";setTimeout(()=>$("newLeagueName")?.focus(),30);}
function closeLeagueCreation(){show("leagueCreateModal",false);document.body.classList.remove("modal-open");$("adminCreateLeagueButton")?.focus();}
async function reloadLeagues(preferredId=null){const {data,error}=await sb.rpc("listar_minhas_ligas");if(error)throw error;state.leagues=leaguesForSeason(data,state.seasonContext);const league=state.leagues.find(item=>String(item.liga_id)===String(preferredId))||chooseActiveLeague(state.leagues,{userId:state.user?.id,storage:browserStorage("localStorage"),seasonContext:state.seasonContext});if(!league)throw new Error("Nenhuma liga ativa disponível.");if(COMPETITIVE_READ_MODE==="legacy")await loadLegacyCompetitiveContext(league);else await loadLeagueContext(league);renderLeagueScopedViews();}
async function createLeague(event){event.preventDefault();const name=$("newLeagueName").value.trim();$("leagueCreateStatus").textContent="Criando liga…";try{const {data,error}=await sb.rpc("criar_liga",{p_nome:name});if(error)throw error;const activeId=state.activeLeague?.liga_id;await reloadLeagues(activeId);await refreshAdminLeagues();$("leagueCreateForm").reset();closeLeagueCreation();message(`Liga ${name} criada. A liga ativa não foi alterada.`);[...($("adminLeaguesList")?.querySelectorAll("[data-admin-league-manage]")||[])].find(button=>String(button.dataset.adminLeagueManage)===String(data))?.focus();}catch(error){$("leagueCreateStatus").textContent=error.message||"Não foi possível criar a liga.";}}
async function renameLeague(event){event.preventDefault();const name=$("leagueNameInput").value.trim();$("leagueAdminStatus").textContent="Renomeando…";try{const {error}=await sb.rpc("renomear_liga",{p_liga_id:state.adminTargetLeague.liga_id,p_nome:name});if(error)throw error;await reloadLeagues(state.activeLeague?.liga_id);await refreshAdminLeagues();state.adminTargetLeague=state.administeredLeagues.find(item=>String(item.liga_id)===String(state.adminTargetLeague.liga_id));renderLeagueManagement();$("leagueAdminStatus").textContent="Liga renomeada.";}catch(error){$("leagueAdminStatus").textContent=error.message||"Não foi possível renomear a liga.";}}
async function changeLeagueStatus(leagueId,active){if(!confirm(`${active?'Reativar':'Arquivar'} esta liga? Os membros e palpites serão preservados.`))return;try{const {error}=await sb.rpc("alterar_status_liga",{p_liga_id:leagueId,p_ativa:active});if(error)throw error;if(!active)closeLeagueManagement();await reloadLeagues(state.activeLeague?.liga_id);await refreshAdminLeagues();message(active?"Liga reativada. A liga ativa não foi alterada.":"Liga arquivada. Histórico preservado.");}catch(error){message(error.message||"Não foi possível alterar a liga.",true);}}

function renderLeagueScopedViews(){
  state.adminSnapshot=null;
  renderRanking(); renderStats(); renderHome(); renderMyTeam();
  if(isAdminUser()){
    renderAdminAttention(); renderAdminRoundStatus(); renderAdminQuickActions();
    renderAdminExecutiveDashboard(); renderAdminAudit();
  }
}

async function selectActiveLeague(leagueId){
  const league=(state.leagues||[]).find(item=>String(item.liga_id)===String(leagueId));
  if(!league) return;
  if(String(league.liga_id)===String(state.activeLeague?.liga_id)){ closeLeagueSelector(); return; }
  const status=$("leagueSelectorStatus");
  const buttons=$("leagueSelectorOptions")?.querySelectorAll("button")||[];
  buttons.forEach(button=>button.disabled=true);
  if(status) status.textContent=`Carregando ${activeLeagueName(league)}…`;
  try{
    const applied=COMPETITIVE_READ_MODE==="legacy"?(await loadLegacyCompetitiveContext(league),true):await loadLeagueContext(league);
    if(!applied) return;
    renderLeagueScopedViews();
    closeLeagueSelector();
    message(`Liga ativa: ${activeLeagueName(league)}.`);
  }catch(error){
    if(status) status.textContent="Não foi possível trocar de liga. O contexto anterior foi preservado.";
    buttons.forEach(button=>button.disabled=false);
    console.warn("Falha ao trocar a liga ativa.",error);
  }
}

function updateCurrentRoundButton(){
  const button=$("currentRoundBtn");
  if(!button) return;
  const current=currentRoundNumber();
  const selected=Number($("roundSelect")?.value);
  button.disabled=selected===current;
  button.setAttribute("aria-label", selected===current ? `Você já está na ${current}ª rodada, a rodada atual` : `Ir para a ${current}ª rodada, a rodada atual`);
  button.title=selected===current ? `Rodada atual: ${current}ª` : `Ir para a rodada atual (${current}ª)`;
}

function roundOptions(select){
  return [...select.options].map(option=>Number(option.value)).filter(Number.isFinite);
}

function centerSelectedRoundInStrip(strip){
  const selected=strip?.querySelector(".round-number-button.is-selected");
  if(!selected || !strip.clientWidth) return;
  const stripRect=strip.getBoundingClientRect();
  const selectedRect=selected.getBoundingClientRect();
  const left=strip.scrollLeft+selectedRect.left-stripRect.left-(strip.clientWidth-selectedRect.width)/2;
  strip.scrollTo({left:Math.max(0,left),behavior:prefersReducedMotion()?"auto":"smooth"});
  strip.dataset.needsCenter="false";
}

function renderScrollableRoundStrip(strip,select,attribute,onSelect){
  if(!strip || !select) return [];
  const rounds=roundOptions(select);
  const selected=Number(select.value);
  const roundList=rounds.join(",");
  if(strip.dataset.roundList!==roundList){
    strip.innerHTML=rounds.map(round=>`<button type="button" class="round-number-button" ${attribute}="${round}" aria-pressed="false" aria-label="Selecionar rodada ${round}">${round}</button>`).join("");
    strip.dataset.roundList=roundList;
    strip.dataset.needsCenter="true";
  }
  if(!strip.dataset.roundEventsBound){
    const chooseRound=(round,focus)=>{
      if(!roundOptions(select).includes(round)) return;
      select.value=String(round);
      onSelect();
      if(focus) strip.querySelector(`[${attribute}="${round}"]`)?.focus({preventScroll:true});
    };
    strip.addEventListener("click",event=>{
      const button=event.target.closest(`[${attribute}]`);
      if(button && strip.contains(button)) chooseRound(Number(button.getAttribute(attribute)),false);
    });
    strip.addEventListener("keydown",event=>{
      if(!event.target.closest(`[${attribute}]`)) return;
      const available=roundOptions(select);
      const index=available.indexOf(Number(select.value));
      const next=event.key==="ArrowRight"?index+1:event.key==="ArrowLeft"?index-1:event.key==="Home"?0:event.key==="End"?available.length-1:null;
      if(next===null) return;
      event.preventDefault();
      if(next>=0 && next<available.length) chooseRound(available[next],true);
    });
    strip.dataset.roundEventsBound="true";
  }
  strip.querySelectorAll(`[${attribute}]`).forEach(button=>{
    const active=Number(button.getAttribute(attribute))===selected;
    button.classList.toggle("is-selected",active);
    button.setAttribute("aria-pressed",String(active));
    button.tabIndex=active?0:-1;
  });
  if(strip.dataset.selectedRound!==String(selected)) strip.dataset.needsCenter="true";
  strip.dataset.selectedRound=String(selected);
  if(strip.dataset.needsCenter==="true") requestAnimationFrame(()=>centerSelectedRoundInStrip(strip));
  return rounds;
}

function renderRoundNumberStrip(){
  const strip=$("roundNumberStrip");
  const select=$("roundSelect");
  if(!strip || !select) return;
  const rounds=renderScrollableRoundStrip(strip,select,"data-round",renderGames);
  const selected=Number(select.value);
  const selectedIndex=Math.max(0,rounds.indexOf(selected));
  const previous=$("prevRound"), next=$("nextRound");
  if(previous) previous.disabled=selectedIndex<=0;
  if(next) next.disabled=selectedIndex>=rounds.length-1;
}

function renderRounds(){
  const rounds=[...new Set(state.games.map(g=>Number(g.rodada)))].sort((a,b)=>a-b);
  $("roundSelect").innerHTML=rounds.map(r=>`<option value="${r}">Rodada ${r}</option>`).join("");
  $("roundSelect").value=currentRoundNumber();
  $("roundSelect").onchange=renderGames;
  $("prevRound").onclick=()=>changeRound(-1); $("nextRound").onclick=()=>changeRound(1);
  if($("saveAllPicks")) $("saveAllPicks").onclick=saveAllPicks;
  $("currentRoundBtn").onclick=goToCurrentRound;
  renderRoundNumberStrip();
  updateCurrentRoundButton();
}
function changeRound(delta){ const s=$("roundSelect"), next=s.selectedIndex+delta; if(next>=0&&next<s.options.length){s.selectedIndex=next;renderGames();} }
function goToCurrentRound(){
  const select=$("roundSelect");
  const round=currentRoundNumber();
  if(!select || Number(select.value)===round) return;
  select.value=String(round);
  renderGames();
  $("gamesTab")?.scrollIntoView({behavior:"smooth",block:"start"});
}
function ownPick(gameId){ return state.ownPicks.find(p=>Number(p.id_jogo)===Number(gameId)); }

function pickDraftStorageKey(){return participantSeasonKey("pick-drafts",state.user?.id,state.seasonContext);}

function loadPickDrafts(){
  const key=pickDraftStorageKey();
  if(key && key===pickDraftScope) return;
  pickDraftScope=key;
  try{
    const stored=JSON.parse(readStoredValue("sessionStorage",key)||"{}");
    state.pickDrafts=stored && typeof stored==="object" && !Array.isArray(stored) ? stored : {};
  }catch{
    state.pickDrafts={};
  }
}

function persistPickDrafts(){
  try{
    writeStoredValue("sessionStorage",pickDraftStorageKey(),JSON.stringify(state.pickDrafts));
  }catch(error){
    console.warn(`[Bolão v${APP_VERSION}] Não foi possível preservar os rascunhos de palpites.`,error);
  }
}

function pickDraft(gameId){
  return state.pickDrafts[String(Number(gameId))]||null;
}

function updatePickDraft(gameId,side,value){
  const key=String(Number(gameId));
  const saved=ownPick(gameId);
  const current=state.pickDrafts[key]||{
    gols_casa:saved?.gols_casa!=null?String(saved.gols_casa):"",
    gols_fora:saved?.gols_fora!=null?String(saved.gols_fora):""
  };
  current[side]=value;
  const savedHome=saved?.gols_casa!=null?String(saved.gols_casa):"";
  const savedAway=saved?.gols_fora!=null?String(saved.gols_fora):"";
  if(current.gols_casa===savedHome && current.gols_fora===savedAway){
    delete state.pickDrafts[key];
  }else{
    state.pickDrafts[key]=current;
  }
  persistPickDrafts();
}

function clearPickDrafts(gameIds){
  gameIds.forEach(id=>delete state.pickDrafts[String(Number(id))]);
  persistPickDrafts();
}

function validPickDraft(gameId){
  const draft=pickDraft(gameId);
  return Boolean(draft && draft.gols_casa!=="" && draft.gols_fora!=="");
}

function pendingDraftsForRound(round=Number($("roundSelect")?.value||0)){
  return state.games.filter(game=>
    Number(game.rodada)===Number(round) &&
    !locked(game) &&
    !isFinished(game) &&
    Boolean(pickDraft(game.id_jogo))
  );
}

function updateSaveControls(){
  const round=Number($("roundSelect")?.value||0);
  const roundGames=state.games.filter(game=>Number(game.rodada)===round);
  const pending=pendingDraftsForRound(round).length;
  const completed=roundGames.filter(game=>ownPick(game.id_jogo)).length;
  const button=$("saveAllPicks");
  const dock=$("gamesSaveDock");
  if($("gamesSaveProgress")){
    $("gamesSaveProgress").textContent=pending
      ? `${pending} palpite${pending===1?"":"s"} não salvo${pending===1?"":"s"}`
      : `${completed} de ${roundGames.length} palpites salvos`;
  }
  if(button){
    button.disabled=pending===0;
    button.textContent=pending ? `▣ Salvar todos (${pending})` : "✓ Tudo salvo";
  }
  const editable=roundGames.some(game=>!locked(game)&&!isFinished(game));
  dock?.classList.toggle("hidden",!editable);
  requestAnimationFrame(updateGamesBottomSpacing);
}

function updateCardDraftUi(card){
  if(!card) return;
  const id=Number(card.dataset.id);
  const draft=pickDraft(id);
  const saved=ownPick(id);
  const status=card.querySelector(".premium-pick-inputs small");
  const saveButton=card.querySelector(".premium-save-pick");
  card.classList.toggle("has-unsaved",Boolean(draft));
  card.classList.toggle("has-pick",Boolean(saved));
  card.classList.toggle("needs-pick",!saved);
  if(status) status.textContent=draft?"Alteração não salva":saved?"Seu palpite":"Palpite não feito";
  const expandedStatus=card.querySelector("[data-game-expanded-status]");
  if(expandedStatus && !draft) expandedStatus.textContent=saved?"SALVO":"ABERTO";
  const summary=card.querySelector(".premium-toggle-score");
  if(summary && saved && !draft) summary.textContent=`${saved.gols_casa} × ${saved.gols_fora}`;
  if(saveButton){
    saveButton.disabled=!validPickDraft(id);
    saveButton.textContent=draft?contextualSavePickLabel(card):saved?"✓ Palpite salvo":contextualSavePickLabel(card);
  }
  updateSaveControls();
}



function roundLifecycleSummary(games){
  const list=Array.isArray(games)?games:[];
  const counts={total:list.length,finished:0,live:0,future:0,postponed:0,cancelled:0};
  list.forEach(game=>{
    const key=gameStatusDisplay(game).key;
    if(Object.prototype.hasOwnProperty.call(counts,key)) counts[key]++;
  });
  const concluded=counts.finished+counts.cancelled;
  const completion=counts.total?Math.round(concluded/counts.total*100):0;
  let status="OPEN";
  if(counts.total && concluded===counts.total) status="FINISHED";
  else if(counts.postponed>0 && counts.live===0 && counts.future===0) status="PARTIAL";
  else if(counts.live>0 || concluded>0) status=counts.postponed>0?"PARTIAL":"IN_PROGRESS";
  return {...counts,concluded,completion,status,isProvisional:counts.postponed>0};
}

function roundLifecyclePresentation(summary){
  const data=summary||roundLifecycleSummary([]);
  if(data.status==="FINISHED") return {label:"Rodada concluída",tone:"finished",icon:"✓",message:"Resultados e pontuações consolidados."};
  if(data.status==="PARTIAL") return {label:"Rodada parcialmente concluída",tone:"partial",icon:"!",message:"Pontuação provisória enquanto houver partidas pendentes."};
  if(data.status==="IN_PROGRESS") return {label:"Rodada em andamento",tone:"live",icon:"●",message:"Resultados e pontuações ainda podem mudar."};
  return {label:"Rodada aberta",tone:"open",icon:"◷",message:"Partidas ainda não iniciadas."};
}

function renderRoundProgress(games){
  const completed=games.filter(g=>ownPick(g.id_jogo)).length;
  const postponed=games.filter(isPostponed).length;
  const pending=games.filter(g=>!isPostponed(g)&&!locked(g)&&!isFinished(g)&&!ownPick(g.id_jogo)).length;
  const closed=games.filter(g=>!isPostponed(g)&&locked(g)&&!isFinished(g)).length;
  const percentage=games.length?Math.round(completed/games.length*100):0;
  const round=Number($("roundSelect")?.value||0);
  const lifecycle=roundLifecycleSummary(games);
  const progress=buildGamesProgressModel({total:games.length,completed,pending,closed,postponed,lifecycle});
  if($("gamesRoundTitle")) $("gamesRoundTitle").textContent=state.games.length?`Rodada ${round}`:"Aguardando calendário";
  $("roundProgress").innerHTML=`
    <div class="games-progress-heading"><div><strong>${progress.title}</strong><small>${progress.detail}</small></div><span class="games-progress-status ${progress.statusTone}">${progress.status}</span></div>
    <div class="games-progress-track" role="progressbar" aria-label="${progress.ariaLabel}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.percentage}"><i style="width:${progress.percentage}%"></i></div>
    ${progress.notes.length?`<div class="games-progress-notes">${progress.notes.map(note=>`<span class="${note.tone}">${note.text}</span>`).join("")}</div>`:""}
    ${progress.provisional?`<div class="round-provisional-note"><strong>Rodada parcialmente concluída</strong><span>${progress.provisional}</span></div>`:""}`;
  const counts={filterAllCount:games.length,filterOpenCount:games.filter(g=>!isPostponed(g)&&!locked(g)).length,filterPickedCount:completed,filterFinishedCount:games.filter(isFinished).length,filterPostponedCount:postponed};
  Object.entries(counts).forEach(([id,value])=>{if($(id))$(id).textContent=value;});
  if($("gamesSaveProgress")) $("gamesSaveProgress").textContent=`${completed} de ${games.length} palpites feitos`;
  if($("gamesSaveBar")) $("gamesSaveBar").style.width=`${percentage}%`;
}
function teamLogo(url,name){
  const displayName=teamDisplayName(name), safe=escapeHtml(displayName), fallback=initials(displayName);
  return url ? `<img src="${escapeHtml(url)}" alt="Escudo do ${safe}" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent='${fallback}'">` : fallback;
}

function compactTeam(url,name){
  const safeName=escapeHtml(teamDisplayName(name));
  const abbreviation=teamAbbreviation(name);
  const fallback=escapeHtml(abbreviation.slice(0,2));
  const crest=url
    ? `<img src="${escapeHtml(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent='${fallback}'">`
    : fallback;
  return `<span class="game-summary-team" aria-label="${safeName}"><span class="game-summary-crest" aria-hidden="true">${crest}</span><strong>${escapeHtml(abbreviation)}</strong></span>`;
}

function filterGames(games){
  if(state.gameFilter==="pending") return games.filter(g=>!locked(g)&&!isFinished(g)&&!ownPick(g.id_jogo));
  if(state.gameFilter==="open") return games.filter(g=>!locked(g));
  if(state.gameFilter==="picked") return games.filter(g=>ownPick(g.id_jogo));
  if(state.gameFilter==="finished") return games.filter(isFinished);
  if(state.gameFilter==="postponed") return games.filter(isPostponed);
  return games;
}

function preferredOpenGameId(games){
  const visibleIds=new Set(games.map(game=>Number(game.id_jogo)));
  if(state.openGameId!=null && visibleIds.has(Number(state.openGameId))) return Number(state.openGameId);
  const pending=games.find(game=>!isPostponed(game) && !locked(game) && !isFinished(game) && !ownPick(game.id_jogo));
  return pending ? Number(pending.id_jogo) : null;
}

function setGameCardExpanded(card, expanded, animate=true){
  if(!card) return;
  const body=card.querySelector(".game-collapsible");
  const toggle=card.querySelector(".game-toggle");
  if(!body || !toggle) return;
  card.classList.toggle("is-expanded",expanded);
  toggle.setAttribute("aria-expanded",String(expanded));
  if(!animate){
    body.style.transition="none";
    body.style.maxHeight=expanded ? `${body.scrollHeight}px` : "0px";
    body.style.opacity=expanded ? "1" : "0";
    requestAnimationFrame(()=>body.style.removeProperty("transition"));
    return;
  }
  if(expanded){
    body.style.maxHeight="0px";
    body.style.opacity="0";
    requestAnimationFrame(()=>{
      body.style.maxHeight=`${body.scrollHeight}px`;
      body.style.opacity="1";
    });
  }else{
    body.style.maxHeight=`${body.scrollHeight}px`;
    requestAnimationFrame(()=>{
      body.style.maxHeight="0px";
      body.style.opacity="0";
    });
  }
}

function toggleGameCard(card){
  const willExpand=!card.classList.contains("is-expanded");
  setGameCardExpanded(card,willExpand,true);
  state.openGameId=willExpand ? Number(card.dataset.id) : null;
  if(willExpand) focusEditableScore(card);
}

function focusEditableScore(card){
  if(!card) return false;
  const inputs=[...card.querySelectorAll(".premium-pick-inputs input:not(:disabled)")];
  const target=inputs.find(input=>input.value==="")||inputs[0];
  if(!target) return false;
  target.focus({preventScroll:true});
  return true;
}

function nextEmptyGameCard(currentCard){
  const cards=[...document.querySelectorAll(".premium-match-card[data-id]")];
  const currentIndex=cards.indexOf(currentCard);
  if(currentIndex<0) return null;
  return cards.slice(currentIndex+1).find(card=>{
    const id=Number(card.dataset.id);
    const game=state.games.find(item=>Number(item.id_jogo)===id);
    return game && !isPostponed(game) && !locked(game) && !isFinished(game) && !ownPick(id) && !pickDraft(id);
  })||null;
}

function contextualSavePickLabel(card){
  return nextEmptyGameCard(card)?"Salvar e próximo →":"Salvar palpite";
}

function refreshContextualSaveButtons(){
  document.querySelectorAll(".premium-save-pick").forEach(button=>{
    const card=button.closest(".premium-match-card");
    if(!card || button.dataset.busy==="true") return;
    const id=Number(card.dataset.id);
    button.textContent=pickDraft(id)?contextualSavePickLabel(card):ownPick(id)?"✓ Palpite salvo":contextualSavePickLabel(card);
  });
}

function openNextEmptyGameCard(currentCard){
  const nextCard=nextEmptyGameCard(currentCard);
  if(!nextCard) return false;
  setGameCardExpanded(currentCard,false,true);
  setGameCardExpanded(nextCard,true,true);
  state.openGameId=Number(nextCard.dataset.id);
  window.setTimeout(()=>{
    nextCard.scrollIntoView({behavior:"smooth",block:"center"});
    window.setTimeout(()=>nextCard.querySelector(".home-score")?.focus({preventScroll:true}),350);
  },220);
  return true;
}

function premiumDayKey(value){
  const d=new Date(value); return Number.isNaN(d.getTime())?"":`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function premiumDayLabel(value){
  const d=new Date(value); if(Number.isNaN(d.getTime())) return "Data a definir";
  const day=d.toLocaleDateString("pt-BR",{weekday:"long"});
  return `${day.charAt(0).toUpperCase()+day.slice(1)}, ${d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})}`;
}
function premiumTime(value){
  const d=new Date(value); return Number.isNaN(d.getTime())?"--:--":d.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
}
function premiumGoalEvents(g){
  const projection=state.gameEventProjections.find(item=>Number(item.id_jogo)===Number(g.id_jogo));
  const model=buildGameGoalEventsModel(g,projection);
  if(model.status==="hidden") return "";
  if(model.status==="updating") return '<div class="premium-goals-updating" role="status">Detalhes dos gols em atualização</div>';
  const list=goals=>goals.map(goal=>`<li><span>${escapeHtml(goal.player)}${escapeHtml(goal.marker)}</span><strong>${escapeHtml(goal.minute)}</strong></li>`).join("");
  return `<div class="premium-goal-events" aria-label="Autores dos gols">
    <ul class="premium-goal-list is-home">${list(model.home)}</ul>
    <span class="premium-goal-events-divider" aria-hidden="true">
      <svg viewBox="0 0 24 24" focusable="false">
        <circle cx="12" cy="12" r="9.25"></circle>
        <path d="m12 7.2 3.05 2.22-1.17 3.58h-3.76L8.95 9.42 12 7.2Z"></path>
        <path d="M12 2.75v4.45M3.2 9.14l5.75.28m-3.9 8.15 5.07-4.57m8.83 4.57L13.88 13m6.92-3.86-5.75.28M8.35 21.27l1.77-8.27m5.53 8.27L13.88 13"></path>
      </svg>
    </span>
    <ul class="premium-goal-list is-away">${list(model.away)}</ul>
  </div>`;
}

function gameDetailTimestamp(value){
  const date=new Date(value); return Number.isNaN(date.getTime())?"":date.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
}

function closePitchPlayerDetails(except=null){
  document.querySelectorAll(".premium-pitch-player-toggle[aria-expanded='true']").forEach(button=>{
    if(button===except) return;
    button.setAttribute("aria-expanded","false");
    const panel=document.getElementById(button.getAttribute("aria-controls"));
    if(panel) panel.hidden=true;
    button.closest(".premium-pitch-player")?.classList.remove("is-open");
  });
}

function premiumGameDetails(g){
  const projection=state.gameDetailProjections.find(item=>Number(item.id_jogo)===Number(g.id_jogo));
  const model=buildGameDetailsModel(g,projection);
  if(!model.statistics&&!model.lineups) return "";
  const section=(kind,title,content,updatedAt,live=false)=>{const panelId=`game-${Number(g.id_jogo)}-${kind}-panel`;return `<section class="premium-detail-section" data-game-detail-section="${kind}">
    <button class="premium-detail-toggle" type="button" aria-expanded="false" aria-controls="${panelId}"><span>${kind==="statistics"?"▥":"♙"}</span><strong>${title}</strong><small>${live?"DADOS AO VIVO":"VER DETALHES"}</small><i aria-hidden="true">⌄</i></button>
    <div id="${panelId}" class="premium-detail-panel" hidden>${content}${updatedAt?`<p class="premium-detail-updated">${live?"Atualizado":"Dados observados"} às ${gameDetailTimestamp(updatedAt)}</p>`:""}</div>
  </section>`;};
  const statistics=model.statistics?section("statistics","Estatísticas",`<div class="premium-statistics-grid">${model.statistics.rows.map(row=>`<div class="premium-statistic-row"><b>${row.home??"—"}${row.home!==undefined?row.suffix:""}</b><span>${escapeHtml(row.label)}</span><b>${row.away??"—"}${row.away!==undefined?row.suffix:""}</b></div>`).join("")}</div>`,model.statistics.observedAt,model.statistics.live):"";
  const eventProjection=state.gameEventProjections.find(item=>Number(item.id_jogo)===Number(g.id_jogo));
  const lineupEvents=buildLineupMatchEventsModel(g,model.lineups,eventProjection);
  const playerEvents=(player,side)=>lineupEvents[side]?.get(Number(player?.id))||{goals:[],cards:[],substitution:null};
  const eventBadges=(player,side,compact=false)=>{
    const events=playerEvents(player,side), goals=events.goals.map(goal=>{const marker=goal.kind==="penalty"?" (P)":goal.kind==="own-goal"?" (GC)":"",label=`Gol${marker}${goal.minute?` aos ${goal.minute}`:""}`;return `<span class="lineup-goal-badge" title="${label}" aria-label="${label}"><span aria-hidden="true">⚽</span>${goal.minute?`<small>${goal.minute}${marker}</small>`:""}</span>`;}).join(""), cards=events.cards.map(card=>{const label=`${card.kind==="red"?"Cartão vermelho":card.kind==="second-yellow"?"Segundo cartão amarelo":"Cartão amarelo"}${card.minute?` aos ${card.minute}`:""}`;return `<span class="lineup-event-card-badge" title="${label}" aria-label="${label}"><span class="lineup-event-card is-${card.kind}" aria-hidden="true"></span>${compact&&card.minute?`<small>${card.minute}</small>`:""}</span>`;}).join("");
    const substitutions=(events.substitutions?.length?events.substitutions:events.substitution?[events.substitution]:[]).map(substitution=>`<span class="lineup-substitution is-${substitution.direction}" title="${substitution.direction==="out"?"Saiu":"Entrou"}${substitution.minute?` aos ${substitution.minute}`:""}">${substitution.direction==="out"?"↓":"↑"}${substitution.minute}</span>`).join("");
    return goals||cards||substitutions?`<span class="lineup-player-events${compact?" is-compact":""}">${goals}${cards}${substitutions}</span>`:"";
  };
  const pitchPlayerEvents=(player,side)=>{
    const events=playerEvents(player,side);
    const replacements=Array.isArray(events.replacements)?events.replacements:[];
    const substitutions=events.substitutions?.length?events.substitutions:events.substitution?[events.substitution]:[];
    const hasEvents=events.goals.length||events.cards.length||substitutions.length||replacements.length;
    if(!hasEvents) return {summary:"",details:"",ariaLabel:""};
    const goalLabel=goal=>`Gol${goal.kind==="penalty"?" de pênalti":goal.kind==="own-goal"?" contra":""}`;
    const cardLabel=card=>card.kind==="red"?"Cartão vermelho":card.kind==="second-yellow"?"Segundo cartão amarelo":"Cartão amarelo";
    const replacementGoals=replacements.flatMap(replacement=>replacement.goals.map(goal=>({goal,player:replacement.player})));
    const summary=[
      ...events.goals.map(goal=>`<span aria-hidden="true">⚽</span>`),
      ...events.cards.map(card=>`<span class="lineup-event-card is-${card.kind}" aria-hidden="true"></span>`),
      ...substitutions.map(substitution=>`<span class="lineup-substitution is-${substitution.direction}" aria-hidden="true">${substitution.direction==="out"?"↓":"↑"}</span>`),
      ...replacementGoals.map(()=>`<span class="lineup-replacement-goal" aria-hidden="true"><i>↑</i><b>⚽</b></span>`),
    ].join("");
    const rows=[
      ...events.goals.map(goal=>`<li><span>⚽ ${goalLabel(goal)}</span><strong>${escapeHtml(goal.minute||"—")}</strong></li>`),
      ...events.cards.map(card=>`<li><span><i class="lineup-event-card is-${card.kind}" aria-hidden="true"></i>${cardLabel(card)}</span><strong>${escapeHtml(card.minute||"—")}</strong></li>`),
      ...substitutions.map(substitution=>`<li><span class="lineup-substitution is-${substitution.direction}">${substitution.direction==="out"?"↓ Saiu":"↑ Entrou"}</span><strong>${escapeHtml(substitution.minute||"—")}</strong></li>`),
      ...replacements.flatMap(replacement=>[
        `<li class="lineup-replacement-player"><span><i aria-hidden="true">↑</i>${escapeHtml(replacement.player.name||"Substituto")}</span><strong>${escapeHtml(replacement.substitutions?.find(item=>item.direction==="in")?.minute||"—")}</strong></li>`,
        ...replacement.goals.map(goal=>`<li class="lineup-replacement-event"><span>⚽ ${goalLabel(goal)}</span><strong>${escapeHtml(goal.minute||"—")}</strong></li>`),
        ...replacement.cards.map(card=>`<li class="lineup-replacement-event"><span><i class="lineup-event-card is-${card.kind}" aria-hidden="true"></i>${cardLabel(card)}</span><strong>${escapeHtml(card.minute||"—")}</strong></li>`),
        ...(replacement.substitutions?.filter(item=>item.direction==="out").map(item=>`<li class="lineup-replacement-event"><span class="lineup-substitution is-out">↓ Saiu</span><strong>${escapeHtml(item.minute||"—")}</strong></li>`)||[]),
      ]),
    ].join("");
    const replacementNames=replacements.map(replacement=>replacement.player.name).filter(Boolean);
    const ariaLabel=replacementNames.length?`Ver eventos da posição de ${player.name}, incluindo ${replacementNames.join(", ")}`:`Ver eventos de ${player.name}`;
    return {summary:`<span class="lineup-player-events is-pitch-summary" aria-hidden="true">${summary}</span>`,details:rows,ariaLabel};
  };
  const lineupSide=(side,label,logo,position)=>{
    const groups=[["G","Goleiro"],["D","Defesa"],["M","Meio-campo"],["F","Ataque"],["","Jogadores"]];
    const starters=Array.isArray(side.starters)?side.starters:[];
    const players=groups.map(([groupPosition,title])=>{
      const grouped=starters.filter(player=>groupPosition?player.position===groupPosition:!groups.slice(0,4).some(([known])=>known===player.position));
      if(!grouped.length) return "";
      return `<section class="premium-lineup-group"><strong>${title}</strong><ol>${grouped.map(player=>`<li><b>${player.number??"—"}</b><span class="lineup-player-main"><span class="lineup-player-name" title="${escapeHtml(player.name)}">${escapeHtml(player.name)}</span>${eventBadges(player,position,true)}</span></li>`).join("")}</ol></section>`;
    }).join("");
    return `<div class="premium-lineup-side"><header><span class="premium-lineup-crest">${teamLogo(logo,label)}</span><span class="premium-lineup-heading"><b>${escapeHtml(teamDisplayName(label))}</b><strong>${escapeHtml(side.formation||"Formação não informada")}</strong>${side.coach?`<small>Técnico: ${escapeHtml(side.coach)}</small>`:""}</span></header><div class="premium-lineup-groups">${players}</div></div>`;
  };
  const pitchPlayer=(player,side,teamName,gameId)=>{const shirt=lineupShirtTheme(teamName),edge=player.edge?` is-edge-${player.edge}`:"",events=pitchPlayerEvents(player,side),detailId=`game-${gameId}-player-${side}-${Number(player.id)}-details`,shirtMarkup=`<span class="premium-pitch-shirt" aria-hidden="true"><svg viewBox="0 0 44 40" focusable="false"><path d="M14 3 8 6 2 14l7 5v18h26V19l7-5-6-8-6-3c-2 4-12 4-16 0Z"></path></svg><b>${player.number??"—"}</b></span>`;return `<span class="premium-pitch-player is-${side}${edge}${events.details?" has-details":""}" style="--x:${player.x.toFixed(2)}%;--y:${player.y.toFixed(2)}%;--shirt-pattern:${shirt.pattern};--shirt-number:${shirt.number};--shirt-number-shadow:${shirt.numberShadow}" title="${escapeHtml(player.name)}">${events.details?`<button class="premium-pitch-player-toggle" type="button" aria-expanded="false" aria-controls="${detailId}" aria-label="${escapeHtml(events.ariaLabel)}">${shirtMarkup}</button>`:shirtMarkup}${events.summary}<small>${escapeHtml(player.name)}</small>${events.details?`<section id="${detailId}" class="premium-pitch-player-details" aria-label="Resumo da posição de ${escapeHtml(player.name)}" hidden><header><strong>${escapeHtml(player.name)}</strong><small>Camisa ${player.number??"—"}</small></header><div><b>Eventos</b><ul>${events.details}</ul></div></section>`:""}</span>`;};
  const pitchTeam=(side,label,logo,position)=>`<div class="premium-pitch-team is-${position}"><span class="premium-pitch-team-crest">${teamLogo(logo,label)}</span><span><b>${escapeHtml(teamDisplayName(label))}</b>${side.coach?`<small>Técnico: ${escapeHtml(side.coach)}</small>`:""}</span><strong>${escapeHtml(side.formation||"—")}</strong></div>`;
  const lineupContent=()=>{
    const pitch=buildLineupPitchModel(model.lineups);
    const gameId=Number(g.id_jogo),listId=`game-${gameId}-lineup-list`,pitchId=`game-${gameId}-lineup-pitch`;
    const list=`<div class="premium-lineups-grid">${lineupSide(model.lineups.home,g.time_casa,g.time_casa_logo,"home")}${lineupSide(model.lineups.away,g.time_fora,g.time_fora_logo,"away")}</div>`;
    const field=pitch.available?`<div class="premium-lineup-pitch">${pitchTeam(pitch.home,g.time_casa,g.time_casa_logo,"home")}<div class="premium-pitch-surface" aria-label="Posicionamento inicial de ${escapeHtml(teamDisplayName(g.time_casa))} e ${escapeHtml(teamDisplayName(g.time_fora))}"><span class="premium-pitch-halfway" aria-hidden="true"></span><span class="premium-pitch-center" aria-hidden="true"></span><span class="premium-pitch-box is-top" aria-hidden="true"></span><span class="premium-pitch-box is-bottom" aria-hidden="true"></span><span class="premium-pitch-small-box is-top" aria-hidden="true"></span><span class="premium-pitch-small-box is-bottom" aria-hidden="true"></span><span class="premium-pitch-arc is-top" aria-hidden="true"></span><span class="premium-pitch-arc is-bottom" aria-hidden="true"></span>${pitch.home.players.map(player=>pitchPlayer(player,"home",g.time_casa,gameId)).join("")}${pitch.away.players.map(player=>pitchPlayer(player,"away",g.time_fora,gameId)).join("")}</div>${pitchTeam(pitch.away,g.time_fora,g.time_fora_logo,"away")}</div>`:"";
    const benchSide=(side,position)=>`<ol>${(Array.isArray(side?.substitutes)?side.substitutes:[]).map(player=>`<li><b>${player.number??"—"}</b><span class="lineup-player-main"><span class="lineup-player-name" title="${escapeHtml(player.name)}">${escapeHtml(player.name)}</span>${eventBadges(player,position,true)}</span></li>`).join("")||"<li class=\"is-empty\">Banco não informado</li>"}</ol>`;
    const benchId=`game-${gameId}-lineup-bench`;
    const bench=`<section class="premium-lineup-bench"><button type="button" class="premium-lineup-bench-toggle" aria-expanded="false" aria-controls="${benchId}"><strong>Banco e substituições</strong><i aria-hidden="true">⌄</i></button><div id="${benchId}" class="premium-lineup-bench-panel" hidden><div class="premium-lineup-bench-grid">${benchSide(model.lineups.home,"home")}${benchSide(model.lineups.away,"away")}</div></div></section>`;
    return `<div class="premium-lineup-view-switch" role="tablist" aria-label="Visualização das escalações"><button class="active" type="button" role="tab" aria-selected="true" aria-controls="${listId}" data-lineup-view="list">Lista</button><button type="button" role="tab" aria-selected="false" aria-controls="${pitchId}" data-lineup-view="pitch" ${pitch.available?"":"disabled"}>Campo</button></div><div id="${listId}" class="premium-lineup-view" role="tabpanel" data-lineup-panel="list">${list}</div><div id="${pitchId}" class="premium-lineup-view" role="tabpanel" data-lineup-panel="pitch" hidden>${field}</div>${bench}`;
  };
  const lineups=model.lineups?section("lineups","Escalações",lineupContent(),model.lineups.observedAt):"";
  return `<div class="premium-game-details">${statistics}${lineups}</div>`;
}

function gameHeaderDeadline(game){
  if(Number(game.rodada)!==Number(currentRoundNumber())) return "";
  if(gameStatusDisplay(game).key!=="future" || isScheduledLiveEstimate(game)) return "";
  return deadlineText(game);
}

function scheduleBadge(game){
  return hasProvisionalSchedule(game)?'<span class="schedule-provisional-badge">Horário e local provisórios</span>':"";
}

function premiumMatchCard(g){
  const favorite=favoriteTeamMatchData(g);
  const favoriteTeamName=favorite.homeFavorite?g.time_casa:favorite.awayFavorite?g.time_fora:"";
  const favoriteStyle=favorite.isFavoriteMatch?` style="--favorite-primary:${favorite.colors[0]};--favorite-secondary:${favorite.colors[1]};--favorite-text:${favorite.colors[2]}"`:"";
  const pick=ownPick(g.id_jogo), draft=pickDraft(g.id_jogo), isLocked=locked(g), finished=isFinished(g), status=gameStatusDisplay(g);
  const live=status.key==="live", estimatedLive=isScheduledLiveEstimate(g), hasScore=g.gols_casa!=null&&g.gols_fora!=null;
  const rawStatus=normalizeTeamKey(g?.status||"");
  const earlierProvisional=Number(g.rodada)<currentRoundNumber() && g.situacao_agendamento==="provisorio" && status.key==="future";
  const suspended=rawStatus.includes("suspens");
  const interval=live&&(rawStatus.includes("intervalo")||rawStatus.includes("half-time")||rawStatus.includes("paused"));
  const stateClass=status.key==="cancelled"?"is-cancelled":suspended?"is-suspended":status.key==="postponed"?"is-postponed":finished?"is-finished":live?"is-live":estimatedLive?"is-estimated-live":isLocked?"is-soon":pick?"is-picked":"is-open";
  const liveMinute=live&&!interval?liveMatchMinute(g):"";
  const liveMinuteTitle=estimatedLive?' title="Início e minuto estimados pelo horário programado; aguardando confirmação da fonte"':liveMinute.startsWith("~")?' title="Minuto estimado; a fonte não informou o relógio oficial"':"";
  const headerStatusLabel=status.key==="cancelled"?"CANCELADO":suspended?"SUSPENSO":status.key==="postponed"?"ADIADO":finished?"ENCERRADO":interval?"INTERVALO":live?`AO VIVO${liveMinute?` • ${liveMinute}'`:""}`:estimatedLive?scheduledLiveLabel(g):earlierProvisional?"DATA EM VERIFICAÇÃO":"";
  const headerDeadline=headerStatusLabel?"":gameHeaderDeadline(g);
  const expandedStatusLabel=headerStatusLabel|| (isLocked?"FECHADO":pick?"SALVO":"ABERTO");
  const summaryScore=finished&&hasScore?`${g.gols_casa} × ${g.gols_fora}`:live&&hasScore?`${g.gols_casa} × ${g.gols_fora}`:estimatedLive?"– × –":pick?`${pick.gols_casa} × ${pick.gols_fora}`:"Pendente";
  const center=finished&&hasScore
    ? `<div class="premium-score-display"><strong>${g.gols_casa}</strong><span>×</span><strong>${g.gols_fora}</strong><small>Resultado final</small></div>`
    : live&&hasScore
      ? `<div class="premium-score-display live"><strong>${g.gols_casa}</strong><span>×</span><strong>${g.gols_fora}</strong><small>Placar ao vivo</small></div>`
      : `<div class="premium-pick-inputs"><input class="home-score" inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" autocomplete="off" type="number" min="0" max="15" step="1" aria-label="Gols do ${escapeHtml(teamDisplayName(g.time_casa))}" value="${escapeHtml(draft?.gols_casa??pick?.gols_casa??"")}" ${isLocked?"disabled":""}><span>×</span><input class="away-score" inputmode="numeric" pattern="[0-9]*" enterkeyhint="done" autocomplete="off" type="number" min="0" max="15" step="1" aria-label="Gols do ${escapeHtml(teamDisplayName(g.time_fora))}" value="${escapeHtml(draft?.gols_fora??pick?.gols_fora??"")}" ${isLocked?"disabled":""}><small>${draft?"Alteração não salva":pick?"Seu palpite":"Palpite não feito"}</small></div>`;
  const showComparison=(finished||live)&&hasScore;
  const comparisonPoints=pick?(finished?points(pick,g):calculatePredictionPoints(pick,g)):0;
  const headerPointsLabel=finished&&hasScore?`${comparisonPoints}`:"";
  const resultComparison=showComparison
    ? `<div class="premium-result-comparison ${live?"is-live-comparison":""}">
        <div class="premium-comparison-score"><span>SEU PALPITE</span><strong>${pick?`${pick.gols_casa} × ${pick.gols_fora}`:"—"}</strong><small>${pick?"Palpite registrado":"Nenhum palpite"}</small></div>
        <div class="premium-comparison-divider" aria-hidden="true">vs</div>
        <div class="premium-comparison-score is-result"><span>${live?"PLACAR ATUAL":"RESULTADO REAL"}</span><strong>${g.gols_casa} × ${g.gols_fora}</strong><small>${live?"Jogo em andamento":"Placar final"}</small></div>
        <div class="premium-comparison-points">${pick?`<strong>${comparisonPoints} pts</strong><small>${predictionResultLabel(comparisonPoints,{live})}${live?" • parcial":""}</small>`:`<strong>0 pts</strong><small>${live?"Sem palpite • parcial":"Sem palpite"}</small>`}</div>
      </div>`
    : "";
  return `<article class="premium-match-card game-card-v2 ${stateClass} ${pick?"has-pick":"needs-pick"} ${draft?"has-unsaved":""} ${favorite.isFavoriteMatch?"is-favorite-team-match":""}" data-id="${g.id_jogo}"${favoriteStyle}>
    <button class="game-toggle premium-game-toggle" type="button" aria-expanded="false">
      <span class="premium-toggle-time"><strong>${isUndatedPostponement(g)?"A definir":premiumTime(g.inicio)}</strong>${scheduleBadge(g)}<small title="${escapeHtml(venueDisplayName(g.local_partida))}">${escapeHtml(venueDisplayName(g.local_partida))}</small></span>
      <span class="premium-toggle-match">${compactTeam(g.time_casa_logo,g.time_casa).replace("game-summary-team",`game-summary-team${favorite.homeFavorite?" is-favorite-team":""}`)}<span class="premium-toggle-score">${escapeHtml(summaryScore)}</span>${compactTeam(g.time_fora_logo,g.time_fora).replace("game-summary-team",`game-summary-team${favorite.awayFavorite?" is-favorite-team":""}`)}</span>
      <span class="premium-toggle-side">${favorite.isFavoriteMatch?favoriteHeartBadge(favoriteTeamName):""}<span class="premium-toggle-status${headerDeadline?" is-pick-deadline":""}" data-game-header-status${liveMinuteTitle}>${headerStatusLabel||headerDeadline}</span>${headerPointsLabel!==""?`<span class="premium-toggle-points" aria-label="${headerPointsLabel} pontos no jogo"><span aria-hidden="true">★</span>${headerPointsLabel}</span>`:""}<span class="game-chevron" aria-hidden="true">⌄</span></span>
    </button>
    <div class="game-collapsible" style="max-height:0;opacity:0">
      <div class="game-collapsible-inner premium-game-body premium-game-body-v2">
        ${status.key==="postponed"?`<div class="postponed-match-notice" role="status"><span aria-hidden="true">🟠</span><div><strong>Partida adiada</strong><p>Nova data ainda não definida. ${pick?"Seu palpite foi preservado e permanece bloqueado.":"O período original de palpites foi encerrado."} A pontuação será calculada quando a partida for realizada.</p></div></div>`:""}
        ${earlierProvisional?`<div class="postponed-match-notice" role="status"><span aria-hidden="true">🟠</span><div><strong>Nova data em verificação</strong><p>O prazo dos palpites acompanha o horário exibido. Os palpites já feitos permanecem salvos.</p></div></div>`:""}
        <div class="premium-expanded-meta">
          <div class="premium-match-time"><strong>${status.key==="postponed"?"A definir":premiumTime(g.inicio)}</strong>${scheduleBadge(g)}
            <span>${escapeHtml(venueDisplayName(g.local_partida))}</span><small data-game-deadline>◷ ${deadlineText(g)}</small></div>
          <div class="premium-match-state"><span data-game-expanded-status${liveMinuteTitle}>${expandedStatusLabel}</span>${!isLocked&&!finished?`<button class="premium-edit-pick" type="button" aria-label="Editar palpite">✎</button>`:""}</div>
        </div>
        <div class="premium-expanded-matchup">
          <div class="premium-team premium-team-home ${favorite.homeFavorite?"is-favorite-team":""}"><span class="team-badge">${teamLogo(g.time_casa_logo,g.time_casa)}</span><b>${escapeHtml(teamDisplayName(g.time_casa))}${favorite.homeFavorite?`<span class="favorite-team-name-heart" aria-hidden="true">♥</span>`:""}</b></div>
          <div class="premium-expanded-center">${center}</div>
          <div class="premium-team premium-team-away ${favorite.awayFavorite?"is-favorite-team":""}"><span class="team-badge">${teamLogo(g.time_fora_logo,g.time_fora)}</span><b>${escapeHtml(teamDisplayName(g.time_fora))}${favorite.awayFavorite?`<span class="favorite-team-name-heart" aria-hidden="true">♥</span>`:""}</b></div>
        </div>
        ${resultComparison}
        ${premiumGoalEvents(g)}
        ${premiumGameDetails(g)}
        <div class="game-campaign-actions"><span>Campanha no campeonato</span><button class="secondary" type="button" data-game-campaign="${escapeHtml(normalizeTeamKey(g.time_casa))}">${teamLogo(g.time_casa_logo,g.time_casa)}<span>${escapeHtml(teamDisplayName(g.time_casa))}</span></button><button class="secondary" type="button" data-game-campaign="${escapeHtml(normalizeTeamKey(g.time_fora))}">${teamLogo(g.time_fora_logo,g.time_fora)}<span>${escapeHtml(teamDisplayName(g.time_fora))}</span></button></div>
        ${!isLocked&&!finished?`<div class="premium-game-actions"><button class="primary premium-save-pick" type="button" ${validPickDraft(g.id_jogo)?"":"disabled"}>${draft?"Salvar palpite":pick?"✓ Palpite salvo":"Salvar palpite"}</button></div>`:""}
      </div>
    </div>
  </article>`;
}

function updateGamesBottomSpacing(){
  const tab=$("gamesTab");
  const list=$("gamesList");
  if(!tab || !list) return;
  const nav=document.querySelector(".bottom-nav");
  const dock=$("gamesSaveDock");
  const navHeight=nav && !nav.classList.contains("hidden") ? nav.getBoundingClientRect().height : 0;
  const dockHeight=dock && !dock.classList.contains("hidden") ? dock.getBoundingClientRect().height : 0;
  const navBottom=nav ? Math.max(0,window.innerHeight-nav.getBoundingClientRect().bottom) : 0;
  const safeGap=32;
  const occupied=Math.ceil(navHeight+dockHeight+navBottom);
  const tabTail=Math.max(170,occupied+safeGap);
  const listTail=Math.max(120,dockHeight+safeGap);
  tab.style.setProperty("--games-bottom-space",`${tabTail}px`);
  list.style.setProperty("--games-list-tail-space",`${listTail}px`);
}

function gameStructuralSignature(game){
  const status=gameStatusDisplay(game);
  return [
    Number(game.id_jogo),
    status.key,
    locked(game)?1:0,
    isFinished(game)?1:0,
    game.gols_casa??"",
    game.gols_fora??"",
    isScheduledLiveEstimate(game)?1:0,
    game.situacao_agendamento||"",
    game.inicio||"",
    game.local_partida||""
  ].join(":");
}

function currentGamesStructuralSignature(){
  const round=Number($("roundSelect")?.value||0);
  return state.games
    .filter(game=>Number(game.rodada)===round)
    .sort((a,b)=>Number(a.id_jogo)-Number(b.id_jogo))
    .map(gameStructuralSignature)
    .join("|");
}

function refreshVisibleGameClocks(){
  document.querySelectorAll(".premium-match-card[data-id]").forEach(card=>{
    const game=state.games.find(item=>Number(item.id_jogo)===Number(card.dataset.id));
    if(!game) return;
    const status=gameStatusDisplay(game);
    const estimatedLive=isScheduledLiveEstimate(game);
    const rawStatus=normalizeTeamKey(game?.status||"");
    const suspended=rawStatus.includes("suspens");
    const interval=status.key==="live"&&(rawStatus.includes("intervalo")||rawStatus.includes("half-time")||rawStatus.includes("paused"));
    const liveMinute=status.key==="live"&&!interval?liveMatchMinute(game):"";
    const headerLabel=status.key==="cancelled"?"CANCELADO":suspended?"SUSPENSO":status.key==="postponed"?"ADIADO":isFinished(game)?"ENCERRADO":interval?"INTERVALO":status.key==="live"?`AO VIVO${liveMinute?` • ${liveMinute}'`:""}`:estimatedLive?scheduledLiveLabel(game):"";
    const expandedLabel=headerLabel||(locked(game)?"FECHADO":ownPick(game.id_jogo)?"SALVO":"ABERTO");
    const deadline=card.querySelector("[data-game-deadline]");
    const header=card.querySelector("[data-game-header-status]");
    const expanded=card.querySelector("[data-game-expanded-status]");
    if(deadline) deadline.textContent=`◷ ${deadlineText(game)}`;
    if(header){
      const headerDeadline=headerLabel?"":gameHeaderDeadline(game);
      header.textContent=headerLabel||headerDeadline;
      header.classList.toggle("is-pick-deadline",Boolean(headerDeadline));
    }
    if(expanded) expanded.textContent=expandedLabel;
    const clockTitle=estimatedLive?"Início e minuto estimados pelo horário programado; aguardando confirmação da fonte":liveMinute.startsWith("~")?"Minuto estimado; a fonte não informou o relógio oficial":"";
    if(header) header.title=clockTitle;
    if(expanded) expanded.title=clockTitle;
  });
}

function captureGameDetailsUiState(){
  return new Map([...document.querySelectorAll(".premium-match-card[data-id]")].map(card=>{
    const activeSection=card.querySelector(".premium-detail-toggle[aria-expanded='true']")?.closest("[data-game-detail-section]")?.dataset.gameDetailSection||null;
    const lineupView=card.querySelector("[data-lineup-view][aria-selected='true']")?.dataset.lineupView||"list";
    const benchOpen=card.querySelector(".premium-lineup-bench-toggle")?.getAttribute("aria-expanded")==="true";
    const playerDetailsId=card.querySelector(".premium-pitch-player-toggle[aria-expanded='true']")?.getAttribute("aria-controls")||null;
    return [Number(card.dataset.id),{activeSection,lineupView,benchOpen,playerDetailsId}];
  }));
}

function restoreGameDetailsUiState(cards,uiState){
  cards.forEach(card=>{
    const saved=uiState.get(Number(card.dataset.id));
    if(!saved) return;
    card.querySelectorAll(".premium-detail-section").forEach(section=>{
      const active=section.dataset.gameDetailSection===saved.activeSection;
      section.querySelector(".premium-detail-toggle")?.setAttribute("aria-expanded",String(active));
      const panel=section.querySelector(".premium-detail-panel");
      if(panel) panel.hidden=!active;
    });
    const selectedView=card.querySelector(`[data-lineup-view="${saved.lineupView}"]:not(:disabled)`)
      ||card.querySelector('[data-lineup-view="list"]');
    card.querySelectorAll("[data-lineup-view]").forEach(button=>{
      const active=button===selectedView;
      button.classList.toggle("active",active);
      button.setAttribute("aria-selected",String(active));
    });
    card.querySelectorAll("[data-lineup-panel]").forEach(panel=>{panel.hidden=panel.dataset.lineupPanel!==selectedView?.dataset.lineupView;});
    const benchToggle=card.querySelector(".premium-lineup-bench-toggle"),benchPanel=card.querySelector(".premium-lineup-bench-panel");
    if(benchToggle) benchToggle.setAttribute("aria-expanded",String(Boolean(saved.benchOpen)));
    if(benchPanel) benchPanel.hidden=!saved.benchOpen;
    if(saved.playerDetailsId){
      const playerPanel=card.querySelector(`#${CSS.escape(saved.playerDetailsId)}`);
      const playerToggle=playerPanel&&card.querySelector(`[aria-controls="${CSS.escape(saved.playerDetailsId)}"]`);
      if(playerPanel&&playerToggle){
        playerPanel.hidden=false;
        playerToggle.setAttribute("aria-expanded","true");
        playerToggle.closest(".premium-pitch-player")?.classList.add("is-open");
      }
    }
  });
}

function renderGames(){
  const detailsUiState=captureGameDetailsUiState();
  const round=Number($("roundSelect").value); updateCurrentRoundButton(); renderRoundNumberStrip();
  const roundGames=state.games.filter(g=>Number(g.rodada)===round).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  if(roundGames.length && roundGames.length<10){
    console.warn(`[Bolão v${APP_VERSION}] Rodada ${round} incompleta: ${roundGames.length}/10 jogos carregados. Execute “Sincronizar jogos agora” no painel ADM para recuperar partidas omitidas pela API.`);
  }
  $("gamesScheduleNotice").textContent=PROVISIONAL_SCHEDULE_NOTICE;
  show("gamesScheduleNotice",roundGames.some(hasProvisionalSchedule));
  renderRoundProgress(roundGames);
  const games=filterGames(roundGames);
  const groups=new Map(); games.forEach(g=>{const key=isUndatedPostponement(g)?"undated":premiumDayKey(g.inicio)||"unknown";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(g);});
  $("gamesList").innerHTML=games.length?[...groups.values()].map(dayGames=>{
    const first=dayGames[0], open=dayGames.find(g=>!locked(g)&&!isFinished(g));
    const dayStatus=dayGames.every(isUndatedPostponement)?"ADIADO":dayGames.some(g=>gameStatusDisplay(g).key==="live")?"AO VIVO":dayGames.every(isFinished)?"ENCERRADO":open?deadlineText(open):"FECHADO";
    return `<section class="premium-day-group"><header><strong>▣ ${isUndatedPostponement(first)?"Nova data a definir":premiumDayLabel(first.inicio)}</strong><span>${dayStatus}</span></header><div>${dayGames.map(premiumMatchCard).join("")}</div></section>`;
  }).join(""):`<div class="card empty-state">Nenhum jogo corresponde a este filtro.</div>`;
  updateSaveControls();
  document.querySelectorAll(".premium-match-card input").forEach(input=>input.addEventListener("input",()=>{
    const card=input.closest(".premium-match-card");
    if(!card) return;
    const side=input.classList.contains("home-score")?"gols_casa":"gols_fora";
    updatePickDraft(Number(card.dataset.id),side,input.value);
    updateCardDraftUi(card);
  }));
  document.querySelectorAll(".premium-save-pick").forEach(btn=>btn.addEventListener("click",savePick));
  refreshContextualSaveButtons();
  document.querySelectorAll(".premium-edit-pick").forEach(btn=>btn.addEventListener("click",()=>btn.closest(".premium-match-card")?.querySelector("input")?.focus()));
  const cards=[...document.querySelectorAll(".premium-match-card")];
  cards.forEach(card=>{
    card.querySelector(".game-toggle")?.addEventListener("click",()=>toggleGameCard(card));
    card.querySelectorAll("[data-game-campaign]").forEach(button=>button.addEventListener("click",()=>openTeamCampaign(button.dataset.gameCampaign,button)));
    card.querySelectorAll(".premium-detail-toggle").forEach(button=>button.addEventListener("click",()=>{
      const section=button.closest(".premium-detail-section");
      const panel=section?.querySelector(".premium-detail-panel");
      if(!section||!panel) return;
      const opening=button.getAttribute("aria-expanded")!=="true";
      card.querySelectorAll(".premium-detail-section").forEach(other=>{
        const otherButton=other.querySelector(".premium-detail-toggle"),otherPanel=other.querySelector(".premium-detail-panel");
        const active=other===section&&opening;
        otherButton?.setAttribute("aria-expanded",String(active));
        if(otherPanel) otherPanel.hidden=!active;
      });
      const collapsible=card.querySelector(".game-collapsible");
      requestAnimationFrame(()=>{if(collapsible) collapsible.style.maxHeight=`${collapsible.scrollHeight}px`;});
    }));
    card.querySelectorAll("[data-lineup-view]").forEach(button=>button.addEventListener("click",()=>{
      if(button.disabled) return;
      closePitchPlayerDetails();
      const section=button.closest('[data-game-detail-section="lineups"]');
      if(!section) return;
      const view=button.dataset.lineupView;
      section.querySelectorAll("[data-lineup-view]").forEach(item=>{const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-selected",String(active));});
      section.querySelectorAll("[data-lineup-panel]").forEach(panel=>{panel.hidden=panel.dataset.lineupPanel!==view;});
      const benchToggle=section.querySelector(".premium-lineup-bench-toggle"),benchPanel=section.querySelector(".premium-lineup-bench-panel");
      benchToggle?.setAttribute("aria-expanded","false");
      if(benchPanel) benchPanel.hidden=true;
      const collapsible=card.querySelector(".game-collapsible");
      requestAnimationFrame(()=>{if(collapsible) collapsible.style.maxHeight=`${collapsible.scrollHeight}px`;});
    }));
    card.querySelectorAll("[data-lineup-view]").forEach(button=>button.addEventListener("keydown",event=>{
      if(!["ArrowLeft","ArrowRight"].includes(event.key)) return;
      const options=[...(button.closest('[role="tablist"]')?.querySelectorAll('[data-lineup-view]:not(:disabled)')||[])];
      if(options.length<2) return;
      event.preventDefault();
      const step=event.key==="ArrowRight"?1:-1,index=options.indexOf(button);
      const next=options[(index+step+options.length)%options.length];
      next.focus();next.click();
    }));
    card.querySelector(".premium-lineup-bench-toggle")?.addEventListener("click",event=>{
      const button=event.currentTarget,panel=button.closest(".premium-lineup-bench")?.querySelector(".premium-lineup-bench-panel");
      if(!panel) return;
      const opening=button.getAttribute("aria-expanded")!=="true";
      button.setAttribute("aria-expanded",String(opening));panel.hidden=!opening;
      const collapsible=card.querySelector(".game-collapsible");
      requestAnimationFrame(()=>{if(collapsible) collapsible.style.maxHeight=`${collapsible.scrollHeight}px`;});
    });
    card.querySelectorAll(".premium-pitch-player-toggle").forEach(button=>button.addEventListener("click",event=>{
      event.stopPropagation();
      const opening=button.getAttribute("aria-expanded")!=="true";
      closePitchPlayerDetails(opening?button:null);
      button.setAttribute("aria-expanded",String(opening));
      const panel=document.getElementById(button.getAttribute("aria-controls"));
      if(panel) panel.hidden=!opening;
      button.closest(".premium-pitch-player")?.classList.toggle("is-open",opening);
    }));
    setGameCardExpanded(card,false,false);
  });

  const renderContext=`${round}:${state.gameFilter}`;
  const contextChanged=state.gameAutoOpenContext!==renderContext;
  let preferred=null;

  if(state.openGameId!=null){
    preferred=cards.find(card=>Number(card.dataset.id)===Number(state.openGameId))||null;
    if(!preferred) state.openGameId=null;
  }

  if(!preferred && contextChanged){
    const firstCard=cards[0];
    if(firstCard && firstCard.classList.contains("needs-pick") && !firstCard.classList.contains("is-finished")){
      preferred=firstCard;
      state.openGameId=Number(firstCard.dataset.id);
    }
  }

  state.gameAutoOpenContext=renderContext;
  state.gameRenderSignature=currentGamesStructuralSignature();
  if(preferred) setGameCardExpanded(preferred,true,false);
  restoreGameDetailsUiState(cards,detailsUiState);
  if(preferred) setGameCardExpanded(preferred,true,false);
}

async function saveAllPicks(){
  const button=$("saveAllPicks");
  const round=Number($("roundSelect")?.value||0);
  const games=pendingDraftsForRound(round);
  if(!games.length) return message("Todos os palpites desta rodada já estão salvos.");
  const incomplete=games.find(game=>!validPickDraft(game.id_jogo));
  if(incomplete) return message("Complete os dois placares dos palpites alterados antes de salvar todos.",true);
  const payloads=games.map(game=>{
    const draft=pickDraft(game.id_jogo);
    return {id_jogo:Number(game.id_jogo),user_id:state.user.id,usuario:state.participant.nome,gols_casa:Number(draft.gols_casa),gols_fora:Number(draft.gols_fora)};
  });
  button.disabled=true;button.textContent="Salvando…";
  const {data,error}=await sb.from("palpites").upsert(payloads,{onConflict:"id_jogo,user_id"}).select();
  if(error){ updateSaveControls(); return message(error.message,true); }
  const ids=new Set(payloads.map(payload=>Number(payload.id_jogo)));
  state.ownPicks=state.ownPicks.filter(pick=>!ids.has(Number(pick.id_jogo))).concat(data||payloads);
  clearPickDrafts([...ids]);
  state.pickCounts=state.pickCounts.filter(item=>item?.user_id ? String(item.user_id)!==String(state.user.id) : item.usuario!==state.participant.nome).concat({user_id:state.user.id,usuario:state.participant.nome,quantidade:state.ownPicks.length});
  message(`${payloads.length} palpite${payloads.length===1?"":"s"} salvo${payloads.length===1?"":"s"} com sucesso.`);
  renderGames();renderRanking();renderStats();renderHome();
}

async function savePick(event){
  const button=event.currentTarget;
  if(!button?.classList?.contains("premium-save-pick")) return;
  const card=button.closest(".premium-match-card");
  if(!card) return;
  const id=Number(card.dataset.id);
  const game=state.games.find(item=>Number(item.id_jogo)===id);
  if(!game || locked(game)) return message("O prazo para este palpite já terminou.",true);
  const home=card.querySelector(".home-score")?.value??"";
  const away=card.querySelector(".away-score")?.value??"";
  if(home===""||away==="") return message("Informe os dois placares.",true);
  button.dataset.busy="true";button.disabled=true;button.textContent="Salvando…";
  const payload={id_jogo:id,user_id:state.user.id,usuario:state.participant.nome,gols_casa:Number(home),gols_fora:Number(away)};
  const {data,error}=await sb.from("palpites").upsert(payload,{onConflict:"id_jogo,user_id"}).select().single();
  if(error){button.dataset.busy="false";button.disabled=false;button.textContent="Tentar novamente";return message(error.message,true);}
  state.ownPicks=state.ownPicks.filter(pick=>Number(pick.id_jogo)!==id).concat(data||payload);
  clearPickDrafts([id]);
  state.pickCounts=state.pickCounts.filter(item=>item?.user_id ? String(item.user_id)!==String(state.user.id) : item.usuario!==state.participant.nome).concat({user_id:state.user.id,usuario:state.participant.nome,quantidade:state.ownPicks.length});
  state.openGameId=id;
  updateCardDraftUi(card);
  button.dataset.busy="false";button.disabled=true;button.textContent="✓ Palpite salvo";
  const advanced=openNextEmptyGameCard(card);
  message(advanced?"Palpite salvo. Próximo jogo aberto para preenchimento.":"Palpite salvo com sucesso.");
  renderRoundProgress(state.games.filter(item=>Number(item.rodada)===Number($("roundSelect")?.value||0)));
  renderRanking();renderStats();renderHome();
}

function calculateRanking(){
  if(state.leagueContextStatus==="ready" && Array.isArray(state.leagueRanking)){
    const counts=new Map((state.pickCounts||[]).map(item=>[String(item.user_id||""),Number(item.quantidade)||0]));
    state.ranking=state.leagueRanking.map(item=>({
      key:`id:${item.user_id}`,userId:item.user_id,name:item.nome,
      total:Number(item.pontos)||0,exact:Number(item.exatos)||0,
      count:(counts.get(String(item.user_id))??Number(item.palpites))||0,
      scored:Number(item.avaliados)||0
    }));
    return;
  }
  if(COMPETITIVE_READ_MODE==="league"){
    state.ranking=[];
    return;
  }
  // A identidade canônica do ranking é user_id. O nome permanece somente como
  // informação de exibição e como fallback temporário para registros legados.
  const players=new Map();
  const profilesByEmail=new Map((state.participants||[]).map(item=>[String(item?.email||"").toLowerCase(),item]));
  const profilesByName=new Map((state.participants||[]).map(item=>[String(item?.nome||"").trim().toLowerCase(),item]));
  const identityFor=(userId,name)=>userId ? `id:${String(userId)}` : `legacy:${String(name||"").trim().toLowerCase()}`;
  const ensurePlayer=(userId,name,email=null)=>{
    const displayName=String(name||"").trim();
    if(!displayName && !userId) return null;
    const key=identityFor(userId,displayName);
    if(!players.has(key)) players.set(key,{key,userId:userId||null,email:email||null,name:displayName||"Participante",total:0,exact:0,count:0,scored:0});
    else {
      if(displayName) players.get(key).name=displayName;
      if(email) players.get(key).email=email;
    }
    return players.get(key);
  };

  for(const [email,name] of Object.entries(participantDirectory())){
    const profile=profilesByEmail.get(String(email).toLowerCase()) || profilesByName.get(String(name||"").trim().toLowerCase());
    ensurePlayer(profile?.user_id||null,profile?.nome||name,email);
  }
  for(const profile of state.participants||[]) ensurePlayer(profile?.user_id||null,profile?.nome,profile?.email);

  for(const item of state.pickCounts||[]){
    const profile=item?.user_id
      ? (state.participants||[]).find(candidate=>String(candidate?.user_id)===String(item.user_id))
      : profilesByName.get(String(item?.usuario||"").trim().toLowerCase());
    const player=ensurePlayer(profile?.user_id||item?.user_id||null,profile?.nome||item?.usuario);
    if(player) player.count=Math.max(player.count,Number(item?.quantidade)||0);
  }

  if(state.participant?.nome){
    const player=ensurePlayer(state.participant?.user_id||state.user?.id||null,state.participant.nome);
    if(player) player.count=Math.max(player.count,state.ownPicks.length);
  }

  for(const pick of state.publicPicks||[]){
    const profile=pick?.user_id
      ? (state.participants||[]).find(candidate=>String(candidate?.user_id)===String(pick.user_id))
      : profilesByName.get(String(pick?.usuario||"").trim().toLowerCase());
    const player=ensurePlayer(profile?.user_id||pick?.user_id||null,profile?.nome||pick?.usuario);
    if(!player) continue;
    const game=state.games.find(item=>Number(item.id_jogo)===Number(pick.id_jogo));
    const pts=points(pick,game);
    player.total+=pts;
    if(isScorableGame(game)) player.scored++;
    if(pts===10) player.exact++;
  }
  state.ranking=[...players.values()].sort((a,b)=>b.total-a.total||b.exact-a.exact||a.name.localeCompare(b.name));
}

function temporaryRankingContext(){
  if(TEMPORARY_RANKING_PREVIEW_FIXTURE) return temporaryRankingAvailability(TEMPORARY_RANKING_PREVIEW_FIXTURE.games,TEMPORARY_RANKING_PREVIEW_FIXTURE.round);
  const current=currentRoundNumber();
  const liveEarlier=pendingEarlierRounds().find(round=>state.games.some(game=>Number(game.rodada)===round && gameStatusDisplay(game).key==="live"));
  return temporaryRankingAvailability(state.games,liveEarlier||current);
}

function renderTemporaryRankingAccess(){
  const context=temporaryRankingContext();
  const home=$('temporaryRankingHomeAccess');
  const ranking=$('temporaryRankingRankingAccess');
  if(!context.available){
    home?.classList.add('hidden');
    ranking?.classList.add('hidden');
    return;
  }
  const pending=context.postponed+context.future;
  const explanation=context.liveWithScore+context.suspendedWithScore>0
    ? 'Resultados ao vivo e jogos suspensos com placar podem alterar temporariamente as posições.'
    : 'Sem placares provisórios disponíveis: a projeção mostra apenas os pontos oficiais. Jogos não iniciados não acrescentam pontos.';
  if(home){
    home.className='temporary-ranking-access temporary-ranking-home-access card';
    home.innerHTML=`<span class="temporary-ranking-access-icon" aria-hidden="true">◉</span><div><span class="eyebrow">RODADA ${context.round} EM ABERTO</span><strong>Ranking provisório</strong><p>Veja como ficaria a classificação se a rodada terminasse agora.${pending?` ${pending} partida${pending===1?'':'s'} ainda sem pontuação.`:''}</p></div><button class="primary" type="button" data-home-action="temporary-ranking">Ver projeção</button>`;
  }
  if(ranking){
    ranking.className='temporary-ranking-access temporary-ranking-page-access card';
    ranking.innerHTML=`<div><span class="eyebrow">RODADA ${context.round} EM ABERTO</span><strong>Existe uma classificação provisória disponível</strong><p>${explanation}</p></div><button class="secondary" type="button" data-temporary-ranking-open>Ver Ranking provisório</button>`;
  }
}

function temporaryMovementLabel(value){
  if(value>0) return `<span class="temporary-movement is-up" aria-label="Subiu ${value} ${value===1?'posição':'posições'}">▲ ${value}</span>`;
  if(value<0) return `<span class="temporary-movement is-down" aria-label="Caiu ${Math.abs(value)} ${Math.abs(value)===1?'posição':'posições'}">▼ ${Math.abs(value)}</span>`;
  return '<span class="temporary-movement is-stable" aria-label="Posição mantida">—</span>';
}

function renderTemporaryRankingModal(model,rows,{synthetic=false,currentUserId=null}={}){
  const content=$('temporaryRankingContent');
  const status=$('temporaryRankingStatus');
  if(!content || !status) return;
  const meta=rows?.[0]||{};
  const updated=meta.atualizado_em?new Date(meta.atualizado_em).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'agora';
  const context=model.availability;
  $('temporaryRankingModalSummary').textContent=synthetic?'Demonstração visual com participantes e placares inteiramente fictícios.':context.liveWithScore+context.suspendedWithScore>0?'Projeção informativa baseada nos placares disponíveis.':'Sem placares provisórios disponíveis: a projeção mostra apenas os pontos oficiais. Jogos não iniciados não acrescentam pontos.';
  status.classList.toggle('is-preview',synthetic);
  status.innerHTML=`<strong>${synthetic?'DEMONSTRAÇÃO SINTÉTICA · ':''}Rodada ${context.round} • atualizada às ${escapeHtml(updated)}</strong><span>${context.finished} encerrado${context.finished===1?'':'s'} · ${context.live} ao vivo · ${context.suspended} suspenso${context.suspended===1?'':'s'} · ${context.postponed} adiado${context.postponed===1?'':'s'} · ${context.future} futuro${context.future===1?'':'s'}</span>`;
  content.innerHTML=model.ranking.length?`<div class="temporary-ranking-list">${model.ranking.map(item=>{
    const isMe=String(item.userId||'')===String(currentUserId||state.user?.id||'');
    const officialPosition=item.officialPosition?`${item.officialPosition}º`:'—';
    return `<article class="temporary-ranking-row ${isMe?'is-me':''}"><span class="temporary-ranking-position">${item.position}º<small>PROV.</small></span>${rankingAvatar({userId:item.userId,name:item.name},'temporary-ranking-avatar')}<div class="temporary-ranking-player"><strong><span>${escapeHtml(item.name)}</span>${isMe?' <em>VOCÊ</em>':''}</strong><small>${item.officialTotal} oficiais${item.livePoints?` · +${item.livePoints} provisórios`:''}</small></div><div class="temporary-ranking-result"><div class="temporary-ranking-result-main">${temporaryMovementLabel(item.movement)}<strong class="temporary-ranking-points">${item.projectedTotal}<small>pts</small></strong></div><small class="temporary-ranking-comparison"><span>Atual <b>${officialPosition}</b></span><i aria-hidden="true">→</i><span>Prov. <b>${item.position}º</b></span></small></div></article>`;
  }).join('')}</div>`:'<p class="muted-note">A projeção ainda não possui participantes disponíveis.</p>';
}

async function refreshTemporaryRankingModal({silent=false}={}){
  const context=temporaryRankingContext();
  if(!context.available && !(temporaryRankingAllowUnavailable && isAdminUser())){ closeTemporaryRanking(); return; }
  const content=$('temporaryRankingContent');
  if(TEMPORARY_RANKING_PREVIEW_FIXTURE){
    const fixture=TEMPORARY_RANKING_PREVIEW_FIXTURE;
    renderTemporaryRankingModal(buildTemporaryRankingModel({rows:fixture.rows,officialRanking:fixture.officialRanking,games:fixture.games,round:fixture.round}),fixture.rows,{synthetic:true,currentUserId:fixture.currentUserId});
    return;
  }
  if(!silent && content) content.innerHTML='<div class="temporary-ranking-loading"><span></span><strong>Calculando projeção…</strong></div>';
  const {data,error}=COMPETITIVE_READ_MODE==="legacy"
    ? await sb.rpc('obter_ranking_provisorio',{p_rodada:context.round})
    : await sb.rpc('obter_ranking_provisorio_liga',{p_liga_id:state.activeLeague?.liga_id,p_rodada:context.round});
  if(error){
    if(content) content.innerHTML=`<div class="temporary-ranking-error"><strong>Projeção indisponível</strong><p>${escapeHtml(error.message||'Não foi possível calcular o Ranking provisório.')}</p><button class="secondary" type="button" data-temporary-ranking-retry>Tentar novamente</button></div>`;
    return;
  }
  calculateRanking();
  renderTemporaryRankingModal(buildTemporaryRankingModel({rows:data||[],officialRanking:state.ranking,games:state.games,round:context.round}),data||[]);
}

function openTemporaryRanking(trigger,{allowUnavailable=false}={}){
  const adminOverride=allowUnavailable && isAdminUser();
  if(!temporaryRankingContext().available && !adminOverride) return message('O Ranking provisório fica disponível enquanto a rodada atual estiver em aberto.',true);
  temporaryRankingAllowUnavailable=adminOverride;
  temporaryRankingReturnFocus=trigger||document.activeElement;
  $('temporaryRankingModal')?.classList.remove('hidden');
  document.body.classList.add('modal-open');
  refreshTemporaryRankingModal();
  setTimeout(()=>$('temporaryRankingModalClose')?.focus(),40);
}

function closeTemporaryRanking(){
  $('temporaryRankingModal')?.classList.add('hidden');
  document.body.classList.remove('modal-open');
  const target=temporaryRankingReturnFocus;
  temporaryRankingReturnFocus=null;
  temporaryRankingAllowUnavailable=false;
  target?.focus?.();
}

function installTemporaryRankingSyntheticPreview(){
  if(!TEMPORARY_RANKING_PREVIEW_FIXTURE) return;
  const launcher=document.createElement('button');
  launcher.type='button';
  launcher.className='temporary-ranking-preview-launcher';
  launcher.dataset.temporaryRankingOpen='';
  launcher.textContent='Reabrir preview sintético';
  document.body.append(launcher);
  openTemporaryRanking(launcher);
}

function isCurrentRankingParticipant(item){
  if(item?.userId && state.user?.id) return String(item.userId)===String(state.user.id);
  return String(item?.name||"").trim().toLowerCase()===String(state.participant?.nome||"").trim().toLowerCase();
}

function renderDashboard(){
  const me=state.ranking.find(isCurrentRankingParticipant)||{total:0,exact:0,count:state.ownPicks.length,scored:0};
  const pos=state.ranking.findIndex(isCurrentRankingParticipant), totalGames=state.games.length||380;
  $("myPosition").textContent=pos>=0?`${pos+1}º`:"—"; $("myPoints").textContent=me.total; $("myExact").textContent=me.exact; $("myPickCount").textContent=state.ownPicks.length;
  $("averagePoints").textContent=`${me.scored? (me.total/me.scored).toFixed(1):"0"} por jogo finalizado`;
  $("exactRate").textContent=`${me.scored?Math.round(me.exact/me.scored*100):0}% de precisão`;
  $("pickCoverage").textContent=`${Math.round(state.ownPicks.length/totalGames*100)}% da temporada`;
  const leagueName=activeLeagueName(state.activeLeague);
  $("positionHint").textContent=state.ranking.length?`entre ${state.ranking.length} participantes · ${leagueName}`:leagueName;
  if($("headerUserPosition")) $("headerUserPosition").textContent=pos>=0?`${pos+1}º em ${leagueName}`:leagueName;
}


function homeRoundGames(){
  const round=currentRoundNumber();
  return state.games.filter(game=>Number(game.rodada)===Number(round));
}

function homeDeadline(game){
  if(!game) return "";
  const closeAt=new Date(game.inicio).getTime()-CONFIG.lockMinutesBefore*60000;
  if(!Number.isFinite(closeAt)) return "";
  return new Date(closeAt).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
}

function resetRoundHighlightsContext(){
  roundHighlightsLoader.clear();
  if(roundHighlightsSelection) closeRoundHighlights();
}

function roundHighlightsAvailable(round){
  const games=state.games.filter(game=>Number(game.rodada)===Number(round));
  const status=temporaryRankingAvailability(games,round);
  return games.some(isScorableGame)||status.liveWithScore>0||status.suspendedWithScore>0||(games.length>0&&games.every(game=>isScorableGame(game)||isCancelled(game)));
}

function roundHighlightsKey(round){
  return `${state.user?.id}:${state.activeLeague?.liga_id}:${round}`;
}

function roundHighlightsNotice(model){
  const life=model.lifecycle;
  const stateLabel=!model.isProvisional?"Rodada concluída":life.live>0?"Rodada em andamento — Destaques provisórios":"Rodada parcialmente concluída";
  const pending=[life.suspended?`${life.suspended} jogo(s) suspenso(s)`:"",life.postponed?`${life.postponed} jogo(s) adiado(s)`:""].filter(Boolean).join(" · ");
  return `${stateLabel}. ${life.finished} de ${life.total} jogos encerrados.${pending?` ${pending}.`:""}`;
}

function roundHighlightsRankingHtml(model){
  if(!model.hasResults&&model.isProvisional) return '<section><h3>Ranking da rodada</h3><p class="muted-note">Aguardando resultados válidos para apresentar a classificação.</p></section>';
  const avatars=new Map(state.participants.map(profile=>[String(profile.user_id),findTeam(profile.time_favorito)]));
  const rows=model.ranking.map(row=>`<li class="round-dynamic-row ${row.user_id===state.user?.id?"is-me":""}"><span class="round-dynamic-position">${row.position}º</span><div class="round-dynamic-person">${participantAvatar(row.nome,avatars.get(String(row.user_id)),"round-dynamic-avatar")}<strong>${escapeHtml(row.nome)}${row.user_id===state.user?.id?' <small>(você)</small>':""}</strong></div><small class="round-dynamic-details">${row.confirmed} confirmados · ${row.provisional} provisórios · ${row.exact} ${row.exact===1?"exato":"exatos"}</small><b aria-label="${row.total} pontos no total">${row.total}<small>pts</small></b></li>`).join("");
  return `<section class="round-dynamic-ranking"><div class="round-highlight-section-heading"><span>CLASSIFICAÇÃO DA RODADA</span><h3>${model.isProvisional?"Ranking dinâmico da rodada":"Ranking final da rodada"}</h3></div><p class="muted-note">${model.isProvisional?"Classificação provisória. ":""}Ordem: pontos, placares exatos e nome.</p>${rows?`<ol class="round-dynamic-list">${rows}</ol>`:'<p class="muted-note">Nenhum participante elegível nesta liga.</p>'}</section>`;
}

function renderRoundHighlightsAggregate(entry,round){
  const content=$("roundHighlightsModalContent");
  const scroller=$("roundHighlightsModal");
  const panel=scroller?.querySelector(".round-highlights-modal");
  const previousScroll=[scroller?.scrollTop,panel?.scrollTop,content.scrollTop];
  const retryFocused=document.activeElement?.hasAttribute("data-round-highlights-retry");
  const status=entry?.error?'<p class="round-highlights-update-error">Não foi possível atualizar. Os dados anteriores podem estar desatualizados.</p>':"";
  if(!entry?.data){
    content.innerHTML='<p class="muted-note">Destaques e ranking da rodada indisponíveis.</p>';
    $("roundHighlightsModalSummary").textContent="Não foi possível consultar os resultados.";
    $("roundHighlightsModalSource").textContent="";
  }else{
    const model=buildRoundLiveHighlightsModel(entry.data,state.user?.id);
    roundHighlightsModel=model;
    if(!model.isProvisional){
      const consolidated=buildRoundHighlights(round);
      if(publicPicksRefreshPending||consolidated.lifecycle.finished!==model.lifecycle.finished){
        content.innerHTML='<p class="muted-note">Aguardando a atualização dos resultados e palpites encerrados para apresentar o resumo consolidado.</p>';
      }else renderRoundHighlightsModal(consolidated);
      content.insertAdjacentHTML("beforeend",roundHighlightsRankingHtml(model));
    }else{
      const section=(label,title,facts)=>`<section><div class="round-highlight-section-heading"><span>${label}</span><h3>${title}</h3></div><div class="round-highlight-facts">${facts.map(fact=>`<article class="round-highlight-fact"><div><strong>${escapeHtml(fact.title)}</strong><p>${escapeHtml(fact.detail)}</p></div></article>`).join("")||'<p class="muted-note">Ainda não há fatos suficientes para destacar.</p>'}</div></section>`;
      content.innerHTML=section("VOCÊ NA RODADA","Seu desempenho",model.facts.personal)+section("NO BOLÃO","Destaques do grupo",model.facts.group)+roundHighlightsRankingHtml(model);
      $("roundHighlightsModalTitle").textContent=`Destaques da Rodada ${round}`;
    }
    $("roundHighlightsModalSummary").textContent=roundHighlightsNotice(model);
    const timestamp=model.updatedAt?new Date(model.updatedAt):null;
    $("roundHighlightsModalSource").textContent=`Fonte: resultados e totais agregados da liga. ${model.projected?"Inclui placares provisórios disponíveis. ":""}${timestamp&&!Number.isNaN(timestamp.getTime())?`Dados atualizados em ${timestamp.toLocaleString("pt-BR")}.`:"Horário dos dados indisponível."}`;
  }
  content.insertAdjacentHTML("beforeend",`${entry?.data?status:""}<button type="button" class="secondary round-highlights-retry" data-round-highlights-retry>${entry?.error||!entry?.data?"Tentar novamente":"Atualizar destaques"}</button>`);
  const announcement=$("roundHighlightsUpdateStatus");
  if(announcement) announcement.textContent=entry?.error?"Atualização indisponível.":"Destaques e ranking da rodada atualizados.";
  if(retryFocused) content.querySelector("[data-round-highlights-retry]")?.focus({preventScroll:true});
  if(scroller) scroller.scrollTop=previousScroll[0];
  if(panel) panel.scrollTop=previousScroll[1];
  content.scrollTop=previousScroll[2];
}

async function refreshRoundHighlightsViews({force=false}={}){
  if(document.hidden||!state.user||!state.activeLeague?.liga_id) return;
  const selected=roundHighlightsSelection;
  const v2Tab=$("homeV2Tab");
  const v2Round=v2Tab&&!v2Tab.classList.contains("hidden")&&isAdminUser()&&state.leagueContextStatus==="ready"&&roundHighlightsAvailable(currentRoundNumber())?currentRoundNumber():null;
  const homeTab=$("homeTab");
  const homeRound=homeTab&&!homeTab.classList.contains("hidden")&&state.leagueContextStatus==="ready"&&roundHighlightsAvailable(currentRoundNumber())?currentRoundNumber():null;
  const rounds=new Set([selected?.round,v2Round,homeRound].filter(value=>value!=null));
  const session=roundHighlightsSession;
  await Promise.all([...rounds].map(async round=>{
    const key=roundHighlightsKey(round);
    const entry=await roundHighlightsLoader.load(key,{p_liga_id:state.activeLeague.liga_id,p_rodada:round},{force});
    if(!entry||key!==roundHighlightsKey(round)) return;
    if(session===roundHighlightsSession&&roundHighlightsSelection?.round===round) renderRoundHighlightsAggregate(entry,round);
    if(round===v2Round)renderHomeV2RoundLeader(entry,round);
    if(round===homeRound)renderHomeV2RoundLeader(entry,round,"home");
  }));
}

function roundHighlightsPicks(){
  const combined=[...(state.publicPicks||[])];
  for(const pick of state.ownPicks||[]){
    const duplicate=combined.some(item=>Number(item?.id_jogo)===Number(pick?.id_jogo) && (
      item?.user_id && pick?.user_id
        ? String(item.user_id)===String(pick.user_id)
        : String(item?.usuario||"").trim().toLowerCase()===String(pick?.usuario||state.participant?.nome||"").trim().toLowerCase()
    ));
    if(!duplicate) combined.push(pick);
  }
  return combined;
}

function buildRoundHighlights(round){
  return buildRoundHighlightsModel({
    round,
    games:state.games,
    picks:roundHighlightsPicks(),
    participants:state.participants,
    selectedParticipantId:state.participant?.user_id||state.user?.id||"",
    selectedParticipantName:state.participant?.nome||"",
    isScorableGame,
    gameStatusDisplay,
    pointsForPick:(pick,game)=>points(pick,game)
  });
}

function latestRoundHighlightsCandidate(beforeRound=Infinity){
  const rounds=[...new Set((state.games||[]).map(game=>Number(game?.rodada)).filter(round=>Number.isFinite(round)&&round<beforeRound))];
  return selectLatestRoundHighlightsCandidate(rounds.map(candidateRound=>({
    round:candidateRound,
    lifecycle:roundLifecycleSummary(state.games.filter(game=>Number(game?.rodada)===candidateRound))
  })));
}

function homeRoundHighlightsContext({round,lifecycle,nextGame,now=Date.now()}){
  // A rodada atual tem prioridade; a alternativa é a rodada mais recente com resultados.
  if(lifecycle.status==="FINISHED") return {round,mode:"finished"};
  if(roundHighlightsAvailable(round)) return {round,mode:"live"};
  if(isPostponedRoundHighlightsEligible(lifecycle)) return {round,mode:"partial"};

  // Sem resultados atuais, usa a maior rodada anterior com destaques.
  // Pendências antigas continuam acessíveis nas Estatísticas.
  const rounds=[...new Set(state.games.map(game=>Number(game.rodada)))].filter(candidate=>candidate<round).sort((a,b)=>b-a);
  const previousRound=rounds.find(candidate=>roundHighlightsAvailable(candidate) || isPostponedRoundHighlightsEligible(roundLifecycleSummary(state.games.filter(game=>Number(game.rodada)===candidate))));
  if(!previousRound) return null;
  const previousLifecycle=roundLifecycleSummary(state.games.filter(game=>Number(game.rodada)===previousRound));
  if(previousLifecycle.status!=="FINISHED") return {round:previousRound,mode:roundHighlightsAvailable(previousRound)?"live":"partial"};
  const nextKickoff=new Date(nextGame?.inicio).getTime();
  const longPause=Number.isFinite(nextKickoff) && nextKickoff-now>7*24*60*60*1000;
  return {round:previousRound,mode:longPause?"pause":"recent"};
}

function provisionalRoundHighlightFact(fact){
  if(!fact) return fact;
  let title=String(fact.title||"");
  title=title
    .replace(" venceu a rodada"," lidera a rodada")
    .replace(" empataram na rodada"," lideram a rodada")
    .replace(" liderou nos placares exatos"," lidera nos placares exatos")
    .replace(" lideraram nos placares exatos"," lideram nos placares exatos")
    .replace(/ na rodada$/," até agora");
  if(!title.endsWith("até agora")) title=`${title} até agora`;
  return {...fact,title};
}

function roundHighlightIcon(key){
  if(key.startsWith("unique-exact")) return "✨";
  return ({
    "new-personal-best":"🏆",
    "matched-personal-best":"⭐",
    "personal-round-performance":"🎯",
    "personal-ranking-movement":"↕",
    "personal-ranking-context":"📈",
    "round-winner":"🏆",
    "exact-leader":"🎯",
    "biggest-climb":"📈"
  })[key]||"•";
}

function homeRoundHighlightsAccess(context){
  if(!context||!roundHighlightsAvailable(context.round))return '';
  return `<button class="home-round-highlights-action home-league-highlights-action" type="button" data-home-action="round-highlights" data-round-highlights-round="${context.round}">Ver todos os destaques da rodada <b aria-hidden="true">→</b><small>Rodada ${context.round}</small></button>`;
}

function renderRoundHighlightsModal(model){
  const content=$("roundHighlightsModalContent");
  if(!content) return;
  const partial=isPostponedRoundHighlightsEligible(model.lifecycle);
  const displayFact=fact=>partial?provisionalRoundHighlightFact(fact):fact;
  const factCard=fact=>{const display=displayFact(fact);return `<article class="round-highlight-fact"><i aria-hidden="true">${roundHighlightIcon(display.key)}</i><div><strong>${escapeHtml(display.title)}</strong><p>${escapeHtml(teamNamesDisplayText(display.detail))}</p></div></article>`;};
  const sections=[];
  const personalKeys=new Set(model.facts.personal.map(fact=>fact.key));
  const groupFacts=model.facts.group.filter(fact=>!personalKeys.has(fact.key));
  if(model.facts.personal.length) sections.push(`<section><div class="round-highlight-section-heading"><span>VOCÊ NA RODADA</span><h3>Seu desempenho</h3></div><div class="round-highlight-facts">${model.facts.personal.slice(0,4).map(factCard).join("")}</div></section>`);
  if(groupFacts.length) sections.push(`<section><div class="round-highlight-section-heading"><span>NO BOLÃO</span><h3>Destaques do grupo</h3></div><div class="round-highlight-facts">${groupFacts.slice(0,4).map(factCard).join("")}</div></section>`);
  content.innerHTML=`${partial?`<div class="round-highlights-partial-notice is-modal" role="status"><strong>⚠ Rodada com jogos adiados</strong><span>Estes destaques são provisórios e consideram ${model.lifecycle.finished} de ${model.lifecycle.total} jogos concluídos.</span></div>`:""}${sections.join("") || '<p class="muted-note">Ainda não há fatos suficientes para destacar nesta rodada.</p>'}`;
  $("roundHighlightsModalTitle").textContent=`Como foi a Rodada ${model.round}`;
  $("roundHighlightsModalSummary").textContent=partial?"Resumo parcial dos jogos já concluídos.":"Resumo consolidado após o encerramento oficial das partidas.";
  $("roundHighlightsModalSource").textContent=`Fonte: resultados oficiais e palpites públicos encerrados • ${model.lifecycle.finished} jogo${model.lifecycle.finished===1?"":"s"} considerado${model.lifecycle.finished===1?"":"s"}.`;
}

function openRoundHighlights(round,trigger){
  round=Number(round);
  if(!roundHighlightsAvailable(round)) return message("Os destaques estarão disponíveis quando houver resultados válidos da rodada.",true);
  roundHighlightsSession+=1;
  roundHighlightsSelection={round,leagueId:state.activeLeague?.liga_id,userId:state.user?.id};
  roundHighlightsReturnFocus=trigger||document.activeElement;
  $("roundHighlightsModalTitle").textContent=`Destaques da Rodada ${round}`;
  $("roundHighlightsModalSummary").textContent="Consultando resultados disponíveis…";
  $("roundHighlightsModalContent").innerHTML='<p class="muted-note">Carregando destaques e ranking da rodada…</p>';
  $("roundHighlightsModalSource").textContent="";
  $("roundHighlightsModal")?.classList.remove("hidden");
  refreshRoundHighlightsViews({force:true});
  document.body.classList.add("modal-open");
  setTimeout(()=>$('roundHighlightsModalClose')?.focus(),40);
}

function closeRoundHighlights(){
  roundHighlightsSession+=1;
  roundHighlightsSelection=null;
  $("roundHighlightsModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  roundHighlightsModel=null;
  const target=roundHighlightsReturnFocus;
  roundHighlightsReturnFocus=null;
  target?.focus?.();
}

function calendarMonthLabel(year,month){
  const label=new Intl.DateTimeFormat("pt-BR",{month:"long",year:"numeric",timeZone:"America/Sao_Paulo"}).format(new Date(Date.UTC(year,month-1,15)));
  return label.charAt(0).toUpperCase()+label.slice(1);
}

function renderMatchCalendar(){
  const model=matchCalendarModel;
  if(!model) return;
  const monthIndex=model.months.findIndex(month=>month.key===matchCalendarMonthKey);
  const month=model.months[monthIndex]||null;
  $("calendarScheduleNotice").textContent=PROVISIONAL_SCHEDULE_NOTICE;
  show("calendarScheduleNotice",Boolean(month?.days.some(day=>day.games.some(hasProvisionalSchedule))));
  const previous=$("matchCalendarPrevious"),next=$("matchCalendarNext");
  if(previous) previous.disabled=monthIndex<=0;
  if(next) next.disabled=monthIndex<0 || monthIndex>=model.months.length-1;

  const nextGame=model.nextGame;
  if($("matchCalendarSummary")){
    if(nextGame){
      const kickoff=new Date(nextGame.inicio);
      const days=Math.max(0,Math.ceil((kickoff.getTime()-Date.now())/86400000));
      const date=kickoff.toLocaleDateString("pt-BR",{day:"2-digit",month:"long",timeZone:"America/Sao_Paulo"});
      $("matchCalendarSummary").textContent=gameStatusDisplay(nextGame).key==="live"?`Rodada ${Number(nextGame.rodada)}: há uma partida acontecendo agora.`:`Próximo jogo da Rodada ${Number(nextGame.rodada)} em ${days} dia${days===1?"":"s"} · ${date}`;
    }else $("matchCalendarSummary").textContent="Ainda não há novos jogos agendados.";
  }

  if($("matchCalendarMonth")) $("matchCalendarMonth").textContent=month?calendarMonthLabel(month.year,month.month):"Sem partidas agendadas";
  const grid=$("matchCalendarGrid");
  if(grid){
    if(!month){
      grid.innerHTML='<div class="match-calendar-empty"><span aria-hidden="true">⚽</span><strong>Agenda em atualização</strong><p>Novas datas aparecerão aqui assim que forem oficializadas.</p></div>';
    }else{
      const firstWeekday=new Date(Date.UTC(month.year,month.month-1,1)).getUTCDay();
      const totalDays=new Date(Date.UTC(month.year,month.month,0)).getUTCDate();
      const byDay=new Map(month.days.map(day=>[day.day,day]));
      const cells=[];
      for(let index=0;index<firstWeekday;index+=1) cells.push('<span class="match-calendar-blank" aria-hidden="true"></span>');
      for(let dayNumber=1;dayNumber<=totalDays;dayNumber+=1){
        const day=byDay.get(dayNumber);
        const isToday=day?.dateKey===model.todayKey;
        if(!day){
          const plainKey=`${month.key}-${String(dayNumber).padStart(2,"0")}`;
          cells.push(`<span class="match-calendar-day is-empty ${plainKey===model.todayKey?"is-today":""}"><b>${dayNumber}</b></span>`);
          continue;
        }
        const spokenDate=new Date(Date.UTC(month.year,month.month-1,dayNumber,12)).toLocaleDateString("pt-BR",{day:"numeric",month:"long",timeZone:"UTC"});
        const aria=`${spokenDate}, ${day.count} jogo${day.count===1?"":"s"}${day.hasFavorite?", incluindo o seu time":""}${day.hasLive?", com partida ao vivo":""}`;
        cells.push(`<button class="match-calendar-day has-games ${day.hasFavorite?"has-favorite":""} ${day.hasLive?"has-live":""} ${isToday?"is-today":""}" type="button" data-calendar-game="${day.targetGameId}" aria-label="${escapeHtml(aria)}"${isToday?' aria-current="date"':""}><b>${dayNumber}</b><span><i class="calendar-ball" aria-hidden="true">⚽</i><strong>${day.count}</strong>${day.hasFavorite?'<i class="calendar-heart" aria-hidden="true">♥</i>':""}${day.hasLive?'<i class="calendar-live-dot" aria-hidden="true"></i>':""}</span></button>`);
      }
      grid.innerHTML=cells.join("");
    }
  }

  const postponed=$("matchCalendarPostponed");
  if(postponed) postponed.innerHTML=model.postponed.length?`<section><span class="eyebrow">AGUARDANDO NOVA DATA</span><h3>Partidas adiadas</h3><div>${model.postponed.map(game=>`<article><span>R${Number(game.rodada)||"—"}</span><p><strong>${escapeHtml(teamDisplayName(game.time_casa||"Mandante a definir"))}</strong><i aria-hidden="true">×</i><strong>${escapeHtml(teamDisplayName(game.time_fora||"Visitante a definir"))}</strong></p></article>`).join("")}</div></section>`:"";
}

function openMatchCalendar(trigger){
  matchCalendarModel=buildMatchCalendarModel({games:state.games,favoriteTeam:state.participant?.time_favorito||null});
  matchCalendarMonthKey=matchCalendarModel.initialMonthKey;
  matchCalendarReturnFocus=trigger||document.activeElement;
  renderMatchCalendar();
  $("matchCalendarModal")?.classList.remove("hidden");
  document.body.classList.add("modal-open");
  setTimeout(()=>$('matchCalendarClose')?.focus(),40);
}

function closeMatchCalendar(restoreFocus=true){
  $("matchCalendarModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  matchCalendarModel=null;
  matchCalendarMonthKey=null;
  const target=matchCalendarReturnFocus;
  matchCalendarReturnFocus=null;
  if(restoreFocus) target?.focus?.();
}

function changeMatchCalendarMonth(delta){
  if(!matchCalendarModel) return;
  const index=matchCalendarModel.months.findIndex(month=>month.key===matchCalendarMonthKey);
  const target=matchCalendarModel.months[index+delta];
  if(target){ matchCalendarMonthKey=target.key; renderMatchCalendar(); }
}

function openSelectedGame(gameId,sourceLabel){
  const game=state.games.find(item=>Number(item.id_jogo)===Number(gameId));
  if(!game) return message("A partida selecionada não está mais disponível.",true);
  closeMatchCalendar(false);
  state.gameFilter="all";
  document.querySelectorAll(".filter-chip").forEach(button=>{
    const active=button.dataset.filter==="all";
    button.classList.toggle("active",active);
    button.setAttribute("aria-pressed",String(active));
  });
  if($("roundSelect")) $("roundSelect").value=String(game.rodada);
  state.openGameId=Number(game.id_jogo);
  state.gameAutoOpenContext=null;
  navigateTo("games");
  renderGames();
  setTimeout(()=>{
    const card=document.querySelector(`.premium-match-card[data-id="${Number(game.id_jogo)}"]`);
    if(!card) return;
    card.classList.add("is-calendar-target");
    setGameCardExpanded(card,true,false);
    card.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"center"});
    card.querySelector(".game-toggle")?.focus({preventScroll:true});
    setTimeout(()=>card.classList.remove("is-calendar-target"),prefersReducedMotion()?1200:3200);
  },120);
  message(`Exibindo ${teamDisplayName(game.time_casa)} × ${teamDisplayName(game.time_fora)}, da rodada ${Number(game.rodada)}, ${sourceLabel}.`);
}

function openGameFromCalendar(gameId){
  openSelectedGame(gameId,"selecionado no calendário");
}

function openLiveGameFromHome(gameId){
  openSelectedGame(gameId,"selecionado na Home");
}

function favoriteTeamStandingsRow(team){
  if(!team || !Array.isArray(state.standings?.table)) return null;
  const favoriteKey=normalizeTeamKey(team.name);
  return state.standings.table.find(row=>{
    const rowKey=normalizeTeamKey(row.team);
    return rowKey===favoriteKey || rowKey.includes(favoriteKey) || favoriteKey.includes(rowKey);
  }) || null;
}

function favoriteTeamGames(team){
  if(!team) return [];
  const key=normalizeTeamKey(team.name);
  return state.games.filter(game=>normalizeTeamKey(game.time_casa)===key || normalizeTeamKey(game.time_fora)===key);
}

function favoriteTeamResult(game,team){
  if(!isScorableGame(game) || !team) return null;
  const home=normalizeTeamKey(game.time_casa)===normalizeTeamKey(team.name);
  const own=Number(home?game.gols_casa:game.gols_fora);
  const opponent=Number(home?game.gols_fora:game.gols_casa);
  return own>opponent?"V":own<opponent?"D":"E";
}


function championshipTableThroughRound(roundNumber){
  const completed=state.games.filter(game=>isScorableGame(game) && Number(game.rodada)<=Number(roundNumber));
  const table=new Map();
  const ensure=name=>{
    const key=normalizeTeamKey(name);
    if(!table.has(key)) table.set(key,{key,name,points:0,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,gd:0});
    return table.get(key);
  };
  completed.forEach(game=>{
    const home=ensure(game.time_casa), away=ensure(game.time_fora);
    const hg=Number(game.gols_casa), ag=Number(game.gols_fora);
    home.played++; away.played++; home.gf+=hg; home.ga+=ag; away.gf+=ag; away.ga+=hg;
    if(hg>ag){home.points+=3;home.wins++;away.losses++;}
    else if(hg<ag){away.points+=3;away.wins++;home.losses++;}
    else {home.points++;away.points++;home.draws++;away.draws++;}
  });
  const rows=[...table.values()].map(row=>({...row,gd:row.gf-row.ga}));
  rows.sort((a,b)=>b.points-a.points||b.wins-a.wins||b.gd-a.gd||b.gf-a.gf||a.name.localeCompare(b.name,'pt-BR'));
  rows.forEach((row,index)=>row.position=index+1);
  return rows;
}

function favoriteTeamPositionHistory(team,rounds){
  if(!team) return [];
  const key=normalizeTeamKey(team.name);
  return rounds.map(round=>{
    const row=championshipTableThroughRound(round).find(item=>item.key===key);
    return {round,position:row?.position||null};
  });
}

function favoriteTeamPredictionStats(team){
  if(!team) return {games:0,points:0,exact:0,hits:0,rate:0};
  const gameIds=new Set(favoriteTeamGames(team).map(game=>Number(game.id_jogo)));
  const completedPicks=state.ownPicks.filter(pick=>{
    if(!gameIds.has(Number(pick.id_jogo))) return false;
    const game=state.games.find(item=>Number(item.id_jogo)===Number(pick.id_jogo));
    return isScorableGame(game);
  });
  let totalPoints=0, exact=0, hits=0;
  for(const pick of completedPicks){
    const game=state.games.find(item=>Number(item.id_jogo)===Number(pick.id_jogo));
    const earned=points(pick,game);
    totalPoints+=earned;
    if(earned===10) exact++;
    if(earned>0) hits++;
  }
  const games=completedPicks.length;
  return {games,points:totalPoints,exact,hits,rate:games?Math.round(totalPoints/(games*10)*100):0};
}

function renderFavoriteTeamPredictionCard(team){
  if(!team) return "";
  const stats=favoriteTeamPredictionStats(team);
  return `<section class="favorite-personal-summary" aria-label="Seus palpites com o clube">
    <h3>🎯 Seus palpites com o clube</h3>
    ${stats.games?`<div class="favorite-personal-values"><div><strong>${stats.points}</strong><span>seus pontos</span></div><div><strong>${stats.exact}</strong><span>${stats.exact===1?'placar exato':'placares exatos'}</span></div></div>
    <div class="favorite-rate-heading"><span>Aproveitamento</span><strong>${stats.rate}%</strong></div>
    <div class="favorite-rate-track" role="progressbar" aria-label="${stats.rate}% dos pontos possíveis nos seus palpites" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats.rate}"><i style="width:${stats.rate}%"></i></div>
    <p class="favorite-personal-context">Em ${stats.games} ${stats.games===1?'jogo com seu palpite':'jogos com seu palpite'} · ${stats.hits} ${stats.hits===1?'palpite pontuou':'palpites pontuaram'}</p>
    <small class="favorite-personal-explanation">Pontos conquistados em relação ao máximo possível nesses jogos.</small>`:'<p class="favorite-personal-context">Seu desempenho aparecerá após o encerramento de jogos do clube com seu palpite.</p>'}
    <button class="secondary favorite-personal-action" type="button" data-home-action="myTeam">Ver Meu Time <span aria-hidden="true">›</span></button>
  </section>`;
}

function favoriteTeamContext(team){
  if(!team) return null;
  const displayName=teamDisplayName(team.name);
  const row=favoriteTeamStandingsRow(team);
  const games=favoriteTeamGames(team).slice().sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const completed=games.filter(isScorableGame);
  const future=games.filter(game=>!isFinished(game) && new Date(game.inicio).getTime()>Date.now());
  const recent=completed.slice(-5);
  const next=future[0] || null;
  const stats=favoriteTeamPredictionStats(team);
  const key=normalizeTeamKey(team.name);
  const relatedPicks=state.ownPicks.map(pick=>({pick,game:state.games.find(game=>Number(game.id_jogo)===Number(pick.id_jogo))})).filter(item=>item.game && (normalizeTeamKey(item.game.time_casa)===key || normalizeTeamKey(item.game.time_fora)===key) && isScorableGame(item.game));
  let predictedWins=0, objectiveReads=0, bestSequence=0, currentSequence=0, latestEarned=0, latestExact=false;
  relatedPicks.sort((a,b)=>Number(a.game.rodada)-Number(b.game.rodada)).forEach(({pick,game})=>{
    const favoriteHome=normalizeTeamKey(game.time_casa)===key;
    const ownPick=Number(favoriteHome?pick.gols_casa:pick.gols_fora);
    const opponentPick=Number(favoriteHome?pick.gols_fora:pick.gols_casa);
    const predicted=ownPick>opponentPick?'V':ownPick<opponentPick?'D':'E';
    const actual=favoriteTeamResult(game,team);
    if(predicted==='V') predictedWins++;
    if(predicted===actual) objectiveReads++;
    const earned=points(pick,game);
    latestEarned=earned;
    latestExact=earned===10;
    if(earned>0){ currentSequence++; bestSequence=Math.max(bestSequence,currentSequence); } else currentSequence=0;
  });
  const accuracy=relatedPicks.length?Math.round(objectiveReads/relatedPicks.length*100):0;
  const confidence=relatedPicks.length?Math.round(predictedWins/relatedPicks.length*100):0;
  const exactRate=relatedPicks.length?Math.round(stats.exact/relatedPicks.length*100):0;
  const trendScore=recent.reduce((sum,game)=>sum+({V:3,E:1,D:0}[favoriteTeamResult(game,team)]||0),0);
  const formScore=recent.length?Math.round(trendScore/(recent.length*3)*100):50;
  const synergy=Math.max(0,Math.min(100,Math.round(accuracy*.55+exactRate*.2+formScore*.15+(bestSequence?Math.min(bestSequence*10,100):0)*.1)));
  let profile={icon:'⚖️',name:'O Equilibrado',text:'Seu perfil considera os palpites concluídos com o clube.'};
  if(stats.games>=3 && stats.rate>=70) profile={icon:'🎯',name:'O Especialista',text:`Você conquistou pelo menos 70% dos pontos possíveis nos jogos analisados com o ${displayName}.`};
  else if(confidence>=80 && accuracy<60) profile={icon:'❤️',name:'O Apaixonado',text:'A frequência dos seus palpites de vitória supera a de resultados certos.'};
  else if(accuracy>=65 && confidence<80) profile={icon:'🧠',name:'O Estratégico',text:'Você acertou o resultado em pelo menos 65% dos jogos analisados.'};
  else if(confidence>=70) profile={icon:'🔥',name:'O Confiante',text:'Predominam os seus palpites de vitória para o clube.'};
  const recentClubPoints=recent.reduce((sum,game)=>sum+({V:3,E:1,D:0}[favoriteTeamResult(game,team)]||0),0);
  const nextPick=next?state.ownPicks.find(pick=>Number(pick.id_jogo)===Number(next.id_jogo)):null;
  const nextPickLabel=nextPick?`${Number(nextPick.gols_casa)} × ${Number(nextPick.gols_fora)}`:"";
  const referenceRound=Number(completed.at(-1)?.rodada)||0;
  const moment=buildMyTeamMoment({teamName:displayName,games:stats.games,points:stats.points,hits:stats.hits,exact:stats.exact,accuracy,confidence,currentSequence,latestEarned,latestExact,predictedWins,recentClubPoints,recentClubGames:recent.length,nextPickLabel,referenceRound});
  const achievements=buildMyTeamAchievements({teamName:displayName,games:stats.games,exact:stats.exact,bestSequence,accuracy});
  return {team,row,games,completed,recent,next,stats,accuracy,confidence,synergy,profile,moment,achievements,bestSequence};
}

function favoriteFormMarkup(context){
  if(!context?.recent?.length) return '<span class="my-team-empty-inline">Aguardando resultados</span>';
  return `<div class="my-team-form" aria-label="Forma nos últimos jogos">${context.recent.map(game=>{const result=favoriteTeamResult(game,context.team);return `<span class="result-${String(result).toLowerCase()}" title="Rodada ${Number(game.rodada)}">${result}</span>`;}).join('')}</div>`;
}

function favoriteSynergyLabel(value){
  if(value>=85) return 'Sintonia excepcional';
  if(value>=70) return 'Muito conectado';
  if(value>=55) return 'Boa leitura';
  if(value>=40) return 'Em construção';
  return 'Em fase de ajuste';
}

let myTeamStatisticsScope="all";
function myTeamClubStatistics(team){
  return renderMyTeamStatistics(buildMyTeamStatistics({team,games:state.games,projections:state.gameDetailProjections,scope:myTeamStatisticsScope,normalizeTeamKey,isScorableGame}),{title:"Estatísticas por partida"});
}

function renderMyTeam(){
  const host=$("myTeamContent");
  if(!host || !state.participant) return;
  const team=findTeam(state.participant.time_favorito);
  if(!team){
    host.innerHTML=`<article class="card my-team-empty-state"><span aria-hidden="true">♡</span><h1>Escolha o seu time</h1><p>Defina seu clube favorito no Perfil para ativar a experiência Meu Time 2.0.</p><button class="primary" type="button" data-my-team-action="profile">Escolher meu time</button></article>`;
    return;
  }
  const context=favoriteTeamContext(team);
  const {row,next,synergy,achievements}=context;
  const achievementsOpen=Boolean(host.querySelector('.my-team-achievements-details')?.open);
  const teamName=teamDisplayName(team.name);
  const crest=team.logo?`<img src="${escapeHtml(team.logo)}" alt="Escudo do ${escapeHtml(teamName)}">`:`<span>${escapeHtml(initials(teamName).slice(0,3))}</span>`;
  const nextOpponent=next?(normalizeTeamKey(next.time_casa)===team.key?next.time_fora:next.time_casa):null;
  const nextOpponentName=teamDisplayName(nextOpponent);
  const nextVenue=next?(normalizeTeamKey(next.time_casa)===team.key?'Casa':'Fora'):'';
  const nextDate=next?new Date(next.inicio):null;
  const nextDateLabel=nextDate?.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"long"})||"";
  const formPoints=context.recent.reduce((sum,game)=>sum+({V:3,E:1,D:0}[favoriteTeamResult(game,team)]||0),0);
  host.innerHTML=`
    <article class="my-team-hero card">
      <div class="my-team-hero-overview">
        <div class="my-team-hero-main"><span class="my-team-crest">${crest}</span><div><span class="eyebrow">MEU TIME</span><h1 id="myTeamPageTitle">${escapeHtml(teamName)}</h1><p>${seasonLabels(state.seasonContext).competition}</p></div></div>
        ${renderMyTeamStandings(row,{preseason:isPreseasonStandings(state.standings)})}
      </div>
      <button class="secondary my-team-campaign-action" type="button" data-my-team-action="campaign">Ver campanha do ${escapeHtml(teamName)} <span aria-hidden="true">›</span></button>
      <div class="my-team-hero-context">
        <div class="my-team-hero-form"><span>Momento recente</span>${favoriteFormMarkup(context)}<small>${formPoints} ponto${formPoints===1?'':'s'} nos últimos ${context.recent.length} jogos</small></div>
        <div class="my-team-hero-next">
          <div><span class="eyebrow">PRÓXIMO JOGO</span>${next?`<strong>${escapeHtml(teamName)} × ${escapeHtml(nextOpponentName)}</strong><small>${escapeHtml(nextDateLabel.charAt(0).toUpperCase()+nextDateLabel.slice(1))} · ${escapeHtml(nextDate.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))} · ${escapeHtml(nextVenue)}</small>${scheduleBadge(next)}`:'<strong>Próxima partida a definir</strong><small>Aguardando atualização da tabela.</small>'}</div>
          <button class="secondary" type="button" data-my-team-action="games">${next?'Ver jogo':'Ver jogos'} <span aria-hidden="true">›</span></button>
        </div>
      </div>
    </article>

    ${renderMyTeamParticipant(context,teamName,favoriteSynergyLabel(synergy))}
    ${renderMyTeamAchievements(achievements,achievementsOpen)}
    <section class="my-team-section" aria-labelledby="myTeamClubNumbersTitle">
      <div class="my-team-section-heading"><h2 id="myTeamClubNumbersTitle">Seu time em números</h2></div>
      ${renderMyTeamCampaignSummary(row,{preseason:isPreseasonStandings(state.standings)})}
      ${myTeamClubStatistics(team)}
    </section>`;

}

let homeFavoriteExpanded=false;
function renderHomeFavoriteTeam(){
  const host=$("homeFavoriteTeamSection");
  if(!host || !state.participant) return;
  const previous=host.querySelector("#homeFavoriteDetails");
  if(previous)homeFavoriteExpanded=previous.open;
  const team=findTeam(state.participant.time_favorito);

  if(!team){
    host.innerHTML=`<article class="premium-feature-card favorite-home-card favorite-home-empty">
      <header class="premium-card-header"><div><span class="premium-kicker">PERSONALIZAÇÃO</span><h2>⚽ Meu Time</h2></div></header>
      <div class="favorite-home-empty-content"><span class="favorite-home-empty-icon" aria-hidden="true">♡</span><div><strong>Você ainda não escolheu seu time favorito</strong><p>Defina seu time no Perfil para acompanhar a classificação e a próxima partida aqui.</p></div></div>
      <button class="secondary favorite-home-profile-action" type="button" data-home-action="profile">Escolher meu time <b aria-hidden="true">›</b></button>
    </article>`;
    return;
  }

  const row=favoriteTeamStandingsRow(team);
  const games=favoriteTeamGames(team);
  const recent=games.filter(isScorableGame).sort((a,b)=>Number(b.rodada)-Number(a.rodada)||new Date(b.inicio)-new Date(a.inicio)).slice(0,5).sort((a,b)=>Number(a.rodada)-Number(b.rodada)||new Date(a.inicio)-new Date(b.inicio));
  const form=recent.map(game=>({round:Number(game.rodada),result:favoriteTeamResult(game,team)})).filter(item=>item.result);
  const positionHistory=favoriteTeamPositionHistory(team,form.map(item=>item.round));
  const next=games.filter(game=>!isFinished(game) && new Date(game.inicio).getTime()>Date.now()).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  const nextDate=next?new Date(next.inicio):null;
  const isToday=nextDate && nextDate.toDateString()===new Date().toDateString();
  const allFuture=state.games.filter(game=>!isFinished(game) && new Date(game.inicio).getTime()>Date.now()).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const isNextChampionshipGame=next && Number(allFuture[0]?.id_jogo)===Number(next.id_jogo);
  const opponent=next ? (normalizeTeamKey(next.time_casa)===team.key?next.time_fora:next.time_casa) : null;
  const teamName=teamDisplayName(team.name);
  const opponentName=teamDisplayName(opponent);
  const crest=team.logo?`<img src="${escapeHtml(team.logo)}" alt="Escudo do ${escapeHtml(teamName)}" loading="lazy" referrerpolicy="no-referrer">`:`<span>${escapeHtml(initials(teamName).slice(0,3))}</span>`;
  const historyByRound=new Map(positionHistory.map(item=>[Number(item.round),item]));
  const historyHtml=form.length?`<button class="favorite-history favorite-history-action" type="button" data-home-action="standings-favorite" data-expand-favorite="true" aria-label="Abrir classificação do Brasileirão com o time favorito selecionado">
    <span class="favorite-history-label">Últimos jogos <b aria-hidden="true">›</b></span>
    <span class="favorite-history-grid">${form.map((item,index)=>{const positionItem=historyByRound.get(Number(item.round));const previousPosition=index>0?historyByRound.get(Number(form[index-1].round))?.position:null;const position=positionItem?.position;const arrow=index===0||!position||!previousPosition?'':position<previousPosition?'↗':position>previousPosition?'↘':'→';const trendClass=!arrow?'start':position<previousPosition?'up':position>previousPosition?'down':'flat';const trendLabel=trendClass==='up'?'Subiu na classificação':trendClass==='down'?'Caiu na classificação':trendClass==='flat'?'Manteve a posição':'';return `<span class="favorite-history-item ${trendClass}"><small aria-label="Rodada ${item.round}">${item.round}</small><span class="favorite-form-result result-${item.result.toLowerCase()}" title="Rodada ${item.round} · ${item.result==='V'?'Vitória':item.result==='E'?'Empate':'Derrota'}">${item.result}</span><span class="favorite-history-position"><b>${position?`${position}º`:'—'}</b>${arrow?`<i aria-label="${trendLabel}">${arrow}</i>`:''}</span></span>`;}).join('')}</span>
    <span class="favorite-history-caption">Posição na tabela</span>
  </button>`:'<div class="favorite-home-form"><span>Últimos jogos</span><small class="favorite-form-unavailable">Sem resultados concluídos</small></div>';
  const contextBadge=isToday?'<span class="favorite-context-badge is-today">● Joga hoje</span>':isNextChampionshipGame?'<span class="favorite-context-badge">Próximo jogo do campeonato</span>':'';

  host.innerHTML=`<article class="premium-feature-card favorite-home-card favorite-home-unified">
    <details id="homeFavoriteDetails" class="favorite-home-details"${homeFavoriteExpanded?' open':''}>
      <summary class="favorite-home-summary">
        <span class="favorite-home-crest">${crest}</span>
        <span class="favorite-home-summary-copy"><span class="premium-kicker">MEU TIME</span><strong>${escapeHtml(teamName)}</strong><small>${row?`${row.position}º no Brasileirão · ${row.points} pontos${isPreseasonStandings(state.standings)?" · ordem provisória":""}`:'Carregando classificação oficial…'}</small></span>
        <span class="favorite-home-toggle" aria-hidden="true">⌄</span>
      </summary>
      <div class="favorite-home-details-content">
    <div class="favorite-home-overview">
      <h3 class="favorite-club-label">No Brasileirão</h3>${isPreseasonStandings(state.standings)?`<p class="preseason-note">${PRESEASON_STANDINGS_LABEL}</p>`:""}${row?`<div class="favorite-standing-main"><div class="favorite-position-link"><strong>${row.position}º</strong><span>posição</span></div><div><strong>${row.points}</strong><span>pontos do clube</span></div></div>
      <div class="favorite-standing-stats"><span><b>${row.playedGames}</b> J</span><span><b>${row.won}</b> V</span><span><b>${row.draw}</b> E</span><span><b>${row.lost}</b> D</span><span><b>${Number(row.goalDifference)>0?'+':''}${row.goalDifference}</b> SG</span></div>`:`<div class="favorite-standings-loading"><span class="favorite-loading-dot"></span><span>Carregando classificação oficial…</span><i class="favorite-standing-chevron" aria-hidden="true">›</i></div>`}
    </div>
    <button class="secondary favorite-campaign-action" type="button" data-home-action="campaign">Ver campanha do ${escapeHtml(teamName)} <span aria-hidden="true">›</span></button>
    ${historyHtml}
    <div class="favorite-next-match">
      <div><span class="favorite-next-label">PRÓXIMA PARTIDA</span>${contextBadge}<strong>${next?`${escapeHtml(teamName)} × ${escapeHtml(opponentName)}`:'A definir'}</strong><small>${nextDate?`${escapeHtml(nextDate.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'}))} • ${escapeHtml(nextDate.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))}${next.local?` • ${escapeHtml(next.local)}`:''}`:'Aguardando a tabela de jogos'}</small></div>
      ${next?`<button class="favorite-next-action" type="button" data-home-action="games" aria-label="Abrir jogos">›</button>`:''}
    </div>
    ${renderFavoriteTeamPredictionCard(team)}
      </div>
    </details>
  </article>`;

  if(!state.standings) loadStandings(false);
}

function homePreviousRoundMovement(round){
  if(state.leagueContextStatus!=="ready" || publicPicksRefreshPending || !state.participant?.nome) return null;
  const series=currentRankingHistory(state.participant.nome).selectedSeries;
  const previous=series.find(item=>item.round===round-1);
  const current=series.find(item=>item.round===round);
  if(!previous || !current || !Number.isFinite(previous.position) || !Number.isFinite(current.position)) return null;
  return previous.position-current.position;
}

function homePreviousRoundModel(currentRound,games){
  const round=Number(currentRound)-1;
  const previous=games.filter(game=>Number(game.rodada)===round);
  if(round<1 || !previous.length) return null;
  let registered=0,totalPoints=0,exact=0;
  for(const game of previous){
    const pick=ownPick(game.id_jogo);
    if(pick) registered++;
    if(pick && isScorableGame(game)){
      totalPoints+=points(pick,game);
      if(Number(pick.gols_casa)===Number(game.gols_casa) && Number(pick.gols_fora)===Number(game.gols_fora)) exact++;
    }
  }
  const finished=previous.filter(isScorableGame).length;
  return {round,total:previous.length,finished,registered,points:totalPoints,exact,rate:finished?Math.round(totalPoints/(finished*10)*100):null,
    partial:previous.some(game=>!isScorableGame(game) && gameStatusDisplay(game).key!=="cancelled")};
}

function renderHomePreviousRound(round){
  const host=$("homePreviousRound");
  if(!host) return;
  const model=homePreviousRoundModel(round,state.games);
  host.classList.toggle("hidden",!model);
  if(!model){host.innerHTML="";return;}
  const movement=homePreviousRoundMovement(model.round);
  const direction=movement===null?'unavailable':movement>0?'up':movement<0?'down':'flat';
  const movementValue=movement===null?'—':`${movement>0?'↑':movement<0?'↓':'↔'} ${Math.abs(movement)}`;
  const movementLabel=movement===null?'Sem histórico comparável':movement===0?'Manteve a posição':`${Math.abs(movement)===1?'posição':'posições'} ${movement>0?'conquistadas':'perdidas'}`;
  host.innerHTML=`<header class="home-section-heading"><div><span class="eyebrow">SUA RODADA ANTERIOR</span><h2 id="homePreviousRoundTitle">Rodada ${model.round}</h2></div>${model.partial?'<small class="muted-note">Resultado parcial</small>':""}</header>
    <div class="home-overview-grid">
      <article class="home-mini-card card mini-tone-green home-navigable-card" role="button" tabindex="0" data-home-action="previous-round-stats" data-round="${model.round}" aria-label="Ver pontuação da Rodada ${model.round} nas Estatísticas"><span class="mini-card-icon" aria-hidden="true">📅</span><span>Rodada<br>anterior</span><b aria-hidden="true">›</b><strong>${model.round}</strong><small><b>${model.finished} de ${model.total}</b> jogos encerrados</small></article>
      <article class="home-mini-card card mini-tone-green home-navigable-card" role="button" tabindex="0" data-home-action="ranking" aria-label="Ver Ranking da liga · Rodada ${model.round}: ${movement===null||movement===0?movementLabel:`${Math.abs(movement)} ${movementLabel}`}"><span class="mini-card-icon" aria-hidden="true">🏅</span><span>Variação<br>no ranking</span><b aria-hidden="true">›</b><strong class="home-round-movement ${direction}">${movementValue}</strong><small>${movementLabel}<span class="home-round-rate">${model.rate===null?'—':`${model.rate}%`} de aproveitamento</span></small></article>
      <article class="home-mini-card card mini-tone-gold home-navigable-card" role="button" tabindex="0" data-home-action="round-highlights" data-round-highlights-round="${model.round}" aria-label="Ver destaques da Rodada ${model.round}"><span class="mini-card-icon" aria-hidden="true">⭐</span><span>Pontos<br>da rodada</span><b aria-hidden="true">›</b><strong>${model.points}</strong><small>Pontos confirmados · ${model.exact} ${model.exact===1?"placar exato":"placares exatos"}</small></article>
    </div>`;
}

function homeCurrentRoundPoints(round,games=state.games,picks=state.ownPicks){
  const selected=games.filter(game=>Number(game.rodada)===Number(round));
  const provisionalGames=selected.filter(game=>["live","suspended"].includes(temporaryRankingGameState(game)) && hasValidScore(game));
  const confirmed=picks.reduce((sum,pick)=>sum+points(pick,selected.find(game=>Number(game.id_jogo)===Number(pick.id_jogo))),0);
  const provisional=picks.reduce((sum,pick)=>sum+calculatePredictionPoints(pick,provisionalGames.find(game=>Number(game.id_jogo)===Number(pick.id_jogo))),0);
  const projected=provisionalGames.some(game=>picks.some(pick=>Number(pick.id_jogo)===Number(game.id_jogo)));
  return {confirmed,provisional,total:confirmed+provisional,projected};
}

function homeCurrentRoundPointsCard(model){
  const label=model.projected?`Abrir estatísticas. Projeção de ${model.total} pontos na rodada: ${model.confirmed} confirmados e ${model.provisional} provisórios.`:"Abrir estatísticas";
  return `<article class="home-mini-card card mini-tone-gold home-navigable-card" role="button" tabindex="0" data-home-action="stats" aria-label="${label}"><span class="mini-card-icon">⭐</span><span>Pontos<br>da rodada</span><b aria-hidden="true">›</b><strong${model.projected?' class="home-round-projected-total"':''}>${model.total}${model.projected?'<span class="home-round-projection-label">Projeção</span>':''}</strong><small${model.projected?' class="home-round-points-split"':''}>${model.projected?`<span><b>${model.confirmed}</b> confirmados</span> · <span><b>${model.provisional}</b> provisórios</span>`:'Pontos confirmados'}</small></article>`;
}

function renderHome(){
  if(!$("homeV2Tab")?.classList.contains("hidden")) renderHomeV2();
  if(!state.participant) return;
  calculateRanking();
  const now=Date.now();
  const round=currentRoundNumber();
  const roundGames=homeRoundGames().sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  renderHomePreviousRound(round);
  const meIndex=state.ranking.findIndex(isCurrentRankingParticipant);
  const me=meIndex>=0?state.ranking[meIndex]:{total:0,exact:0,count:state.ownPicks.length,scored:0};
  const leader=state.ranking[0];
  const gapToLeader=leader && meIndex>0 ? Math.max(0,leader.total-me.total) : 0;
  const nextBehind=meIndex>=0?state.ranking[meIndex+1]:null;
  const leadOverNext=nextBehind?Math.max(0,me.total-nextBehind.total):0;
  const firstName=String(state.participant.nome||"Participante").trim().split(/\s+/)[0];

  const openGames=roundGames.filter(game=>!locked(game) && !isFinished(game));
  const pending=openGames.filter(game=>!ownPick(game.id_jogo));
  const lifecycle=roundLifecycleSummary(roundGames);
  const lifecycleView=roundLifecyclePresentation(lifecycle);
  const live=roundGames.filter(game=>gameStatusDisplay(game).key==="live");
  const estimatedLive=roundGames.filter(game=>isScheduledLiveEstimate(game,now));
  const earlierLive=state.games.filter(game=>Number(game.rodada)<round && gameStatusDisplay(game).key==="live");
  const displayedLive=[...live,...earlierLive,...estimatedLive];
  const finished=roundGames.filter(isScorableGame);
  const futureCount=lifecycle.future;
  const nextGame=state.games.filter(game=>!isFinished(game) && !isPostponed(game) && gameStatusDisplay(game).key!=="cancelled" && new Date(game.inicio).getTime()>now).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  const nextPending=[...pending].sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  const earlierOpenGames=pendingEarlierRounds().flatMap(candidate=>state.games.filter(game=>Number(game.rodada)===candidate && !locked(game)));
  const earlierMissing=earlierOpenGames.filter(game=>!ownPick(game.id_jogo));
  const highlightsContext=homeRoundHighlightsContext({round,lifecycle,nextGame,now});

  let priority;
  if(pending.length){
    priority={tone:"warning",badge:"ATENÇÃO",icon:"📋",title:`Faltam ${pending.length} ${pending.length===1?"palpite":"palpites"}`,subtitle:`para a Rodada ${round}`,meta:nextPending?`Fecha ${homeDeadline(nextPending)}`:"Complete antes do fechamento",action:"games",label:"Fazer palpites"};
  }else if(earlierMissing.length){
    const first=[...earlierMissing].sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
    priority={tone:"warning",badge:"ATENÇÃO",icon:"📋",title:`Faltam ${earlierMissing.length} ${earlierMissing.length===1?"palpite":"palpites"}`,subtitle:`para a Rodada ${Number(first.rodada)} reagendada`,meta:`Fecha ${homeDeadline(first)}`,action:"legacy-games",round:Number(first.rodada),label:"Fazer palpites"};
  }else if(displayedLive.length){
    priority={tone:"live",badge:estimatedLive.length&&!live.length&&!earlierLive.length?"AO VIVO • ESTIMADO":"AO VIVO",icon:"🔥",title:`${displayedLive.length} ${displayedLive.length===1?"jogo ao vivo":"jogos ao vivo"}`,subtitle:earlierLive.length&&!live.length?`Rodada ${Number(earlierLive[0].rodada)} reagendada em andamento`:"A rodada está acontecendo",meta:estimatedLive.length?"Horário estimado; aguardando confirmação da fonte":"Acompanhe os placares em tempo real",action:earlierLive.length&&!live.length?"legacy-games":"games",round:earlierLive.length&&!live.length?Number(earlierLive[0].rodada):null,label:"Acompanhar jogos"};
  }else if(roundGames.length && lifecycle.status==="FINISHED"){
    priority={tone:"gold",badge:"RODADA ENCERRADA",icon:"🏆",title:`Rodada ${round} concluída`,subtitle:`Você fez ${me.total} ${me.total===1?"ponto":"pontos"}`,meta:"Confira sua posição final na rodada",action:"ranking",label:"Ver resultado"};
  }else{
    priority={tone:"success",badge:"TUDO EM DIA",icon:"✓",title:"Palpites completos",subtitle:`Rodada ${round}`,meta:nextGame?`Próximo: ${teamDisplayName(nextGame.time_casa)} × ${teamDisplayName(nextGame.time_fora)}`:"Nenhuma ação necessária agora",action:"games",label:"Ver jogos"};
  }

  const positionText=meIndex===0
    ? "Você lidera o bolão"
    : gapToLeader?`${gapToLeader} ${gapToLeader===1?"ponto":"pontos"} atrás do líder`
    : "Classificação provisória";
  const lowerText=nextBehind
    ? `${leadOverNext} ${leadOverNext===1?"ponto":"pontos"} à frente do próximo`
    : (meIndex===0?"Defenda a liderança":"Última posição atual");

  $("homeHero").className=`home-hero card hero-tone-${priority.tone}`;
  $("homeHero").innerHTML=`
    <div class="premium-hero-main">
      <div class="premium-hero-icon" aria-hidden="true">${priority.icon}</div>
      <div class="premium-hero-copy">
        <span class="premium-badge badge-${priority.tone}">${priority.badge}</span>
        <h2>${escapeHtml(priority.title)}</h2>
        <p class="premium-hero-subtitle">${escapeHtml(priority.subtitle)}</p>
        <p class="premium-hero-meta"><span aria-hidden="true">◷</span> ${escapeHtml(priority.meta)}</p>
        <button class="primary premium-hero-action" type="button" data-home-action="${priority.action}"${priority.round?` data-round="${priority.round}"`:""}><span>${priority.label}</span><b aria-hidden="true">›</b></button>
      </div>
    </div>
    <div class="premium-position-panel">
      <div class="premium-position-ring" style="--rank-progress:${state.ranking.length?Math.max(12,Math.round((state.ranking.length-(Math.max(meIndex,0)))/state.ranking.length*100)):0}%">
        <strong>${meIndex>=0?meIndex+1:"—"}</strong><span>de ${state.ranking.length||0}</span>
      </div>
      <span class="premium-position-label">sua posição</span>
      <small>${escapeHtml(positionText)}</small>
      <small class="premium-position-gap">↑ ${escapeHtml(lowerText)}</small>
    </div>`;

  $("homePriority").className="hidden";
  $("homePriority").innerHTML="";

  const completedPicks=roundGames.filter(game=>ownPick(game.id_jogo)).length;
  const roundPointModel=homeCurrentRoundPoints(round,roundGames,state.ownPicks);

  $("homeOverview").innerHTML=`
    <article class="home-mini-card card mini-tone-green home-navigable-card" role="button" tabindex="0" data-home-action="games" aria-label="Abrir jogos da rodada"><span class="mini-card-icon">📅</span><span>Rodada<br>atual</span><b aria-hidden="true">›</b><strong>${round||"—"}</strong><small><b>${finished.length} de ${roundGames.length}</b> jogos encerrados</small></article>
    <article class="home-mini-card card mini-tone-green home-navigable-card" role="button" tabindex="0" data-home-action="games" aria-label="Abrir seus palpites"><span class="mini-card-icon">🎯</span><span>Seus<br>palpites</span><b aria-hidden="true">›</b><strong>${completedPicks}/${roundGames.length}</strong><small class="${pending.length?"overview-pending":roundGames.length?"overview-complete":""}">${pending.length?`${pending.length} ${pending.length===1?"palpite pendente":"palpites pendentes"}`:roundGames.length?"✓ Palpites completos":"Aguardando jogos"}</small></article>
    ${homeCurrentRoundPointsCard(roundPointModel)}`;

  if(displayedLive.length){
    $("homeLiveSection").innerHTML=`<article class="premium-feature-card premium-live-card" aria-label="Partidas ao vivo"><header class="premium-card-header"><div><span class="premium-kicker"><i>●</i> AO VIVO</span><h2>Partidas em andamento</h2></div><button class="premium-inline-action" type="button" data-home-action="games">Ver jogos <b aria-hidden="true">›</b></button></header><div class="home-live-list">${displayedLive.slice(0,3).map(game=>{const estimated=isScheduledLiveEstimate(game,now);const minute=estimated?"":liveMatchMinute(game);const title=estimated?' title="Início e minuto estimados pelo horário programado; aguardando confirmação da fonte"':minute.startsWith("~")?' title="Minuto estimado; a fonte não informou o relógio oficial"':"";const score=!estimated&&hasValidScore(game)?[Number(game.gols_casa),Number(game.gols_fora)]:["–","–"];const label=estimated?scheduledLiveLabel(game,now):`AO VIVO${minute?` • ${minute}'`:""}`;return `<button class="home-live-card${estimated?" is-estimated":""}" type="button" data-home-live-game="${Number(game.id_jogo)}" aria-label="Abrir ${escapeHtml(teamDisplayName(game.time_casa))} × ${escapeHtml(teamDisplayName(game.time_fora))} na Rodada ${Number(game.rodada)}"><span class="live-dot"></span><span class="home-live-match"><strong>${escapeHtml(teamAbbreviation(game.time_casa))} ${score[0]} × ${score[1]} ${escapeHtml(teamAbbreviation(game.time_fora))}</strong><small>${escapeHtml(teamDisplayName(game.time_casa))} × ${escapeHtml(teamDisplayName(game.time_fora))}</small></span><b${title}>${label}</b></button>`;}).join("")}</div></article>`;
  }else{
    $("homeLiveSection").innerHTML="";
  }

  const roundPercent=lifecycle.completion;
  $("homeRoundSection").innerHTML=`<article class="premium-feature-card premium-round-card home-navigable-card integrity-tone-${lifecycleView.tone}" role="button" tabindex="0" data-home-action="games" aria-label="Abrir jogos da rodada">
    <header class="premium-card-header"><div><span class="premium-kicker">📅 RODADA ${round}</span><h2>Integridade da Rodada</h2><p class="round-integrity-state"><b>${lifecycleView.icon}</b> ${lifecycleView.label} · ${roundPercent}% concluída</p></div><span class="premium-inline-action">Abrir rodada <b>›</b></span></header>
    <div class="premium-segment-progress" aria-label="Progresso esportivo da rodada"><span class="segment-finished" style="width:${roundGames.length?lifecycle.finished/roundGames.length*100:0}%"></span><span class="segment-live" style="width:${roundGames.length?lifecycle.live/roundGames.length*100:0}%"></span><span class="segment-postponed" style="width:${roundGames.length?lifecycle.postponed/roundGames.length*100:0}%"></span><span class="segment-cancelled" style="width:${roundGames.length?lifecycle.cancelled/roundGames.length*100:0}%"></span><span class="segment-future" style="width:${roundGames.length?lifecycle.future/roundGames.length*100:0}%"></span></div>
    <div class="premium-round-stats integrity-stats"><div class="is-finished"><i>✓</i><strong>${lifecycle.finished}</strong><span>finalizados</span></div><div class="is-live"><i>◉</i><strong>${lifecycle.live}</strong><span>ao vivo</span></div><div class="is-postponed"><i>!</i><strong>${lifecycle.postponed}</strong><span>adiados</span></div><div class="is-future"><i>◷</i><strong>${lifecycle.future}</strong><span>futuros</span></div></div>
    <p class="round-integrity-note">${lifecycleView.message}${lifecycle.cancelled?` · ${lifecycle.cancelled} cancelado${lifecycle.cancelled===1?"":"s"}.`:""}</p>
    ${nextGame?`<div class="premium-next-game"><span class="premium-next-label">PRÓXIMO JOGO · RODADA ${Number(nextGame.rodada)}</span><div class="premium-matchup"><div><span class="team-badge home-match-crest">${teamLogo(nextGame.time_casa_logo,nextGame.time_casa)}</span><strong>${escapeHtml(teamDisplayName(nextGame.time_casa))}</strong></div><b>×</b><div><span class="team-badge home-match-crest">${teamLogo(nextGame.time_fora_logo,nextGame.time_fora)}</span><strong>${escapeHtml(teamDisplayName(nextGame.time_fora))}</strong></div></div><div class="premium-game-meta"><span>📅 ${escapeHtml(new Date(nextGame.inicio).toLocaleDateString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit"}))}</span><span>◷ ${escapeHtml(new Date(nextGame.inicio).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}))}</span>${nextGame.local_partida?`<span>⌖ ${escapeHtml(venueDisplayName(nextGame.local_partida))}</span>`:""}${scheduleBadge(nextGame)}</div><button class="premium-next-games-action" type="button" data-home-action="calendar">Abrir calendário <b aria-hidden="true">›</b></button></div>`:`<div class="premium-next-game is-empty"><span class="premium-next-label">AGENDA DE JOGOS</span><p class="muted-note">Consulte as próximas datas e as partidas que aguardam reagendamento.</p><button class="premium-next-games-action" type="button" data-home-action="calendar">Abrir calendário <b aria-hidden="true">›</b></button></div>`}
  </article>`;

  const medals=["🥇","🥈","🥉"];
  const earlierRound=pendingEarlierRounds()[0];
  if(earlierRound){
    const earlierGames=state.games.filter(game=>Number(game.rodada)===earlierRound);
    const earlierOpen=earlierGames.filter(game=>!locked(game));
    const earlierUndated=earlierGames.filter(isUndatedPostponement);
    const missing=earlierOpen.filter(game=>!ownPick(game.id_jogo)).length;
    $("homeRoundSection").insertAdjacentHTML("beforeend",`<div class="premium-next-game"><span class="premium-next-label">RODADA ${earlierRound} · JOGOS REAGENDADOS</span><p class="muted-note">${earlierOpen.length?`${earlierOpen.length} jogo${earlierOpen.length===1?"":"s"} com palpites abertos${missing?` · ${missing} sem seu palpite`:""}. `:""}${earlierUndated.length?`${earlierUndated.length} partida${earlierUndated.length===1?"":"s"} ainda sem nova data.`:""}</p><button class="premium-next-games-action" type="button" data-home-action="legacy-games" data-round="${earlierRound}">Ver jogos da Rodada ${earlierRound} <b aria-hidden="true">›</b></button></div>`);
  }

  $("homeRankingSection").innerHTML=`<article class="premium-feature-card premium-ranking-card home-navigable-card" role="button" tabindex="0" data-home-action="ranking" aria-label="Abrir ranking completo">
    <header class="premium-card-header"><div><span class="premium-kicker">🏆 CLASSIFICAÇÃO</span><h2>Top 3 do bolão</h2></div><span class="premium-inline-action">Ver ranking completo <b>›</b></span></header>
    <div class="home-ranking-list">${state.ranking.slice(0,3).map((item,index)=>`<div class="home-ranking-row ${isCurrentRankingParticipant(item)?"is-me":""}"><span class="home-medal">${medals[index]}</span>${rankingAvatar(item.name)}<div><strong>${escapeHtml(item.name)}${isCurrentRankingParticipant(item)?' <em class="home-you-badge">VOCÊ</em>':''}</strong><small>${isCurrentRankingParticipant(item)?"Sua posição atual":"Participante"}</small></div><b>${item.total} pts</b><span class="row-chevron" aria-hidden="true">›</span></div>`).join("")||'<p class="muted-note">A classificação aparecerá após os primeiros resultados.</p>'}</div>
  </article>`;

  renderHomeLeagueHighlights(highlightsContext);
  renderHomeFavoriteTeam();
  renderTemporaryRankingAccess();
}

let homeV2PicksRound=null;
let homeV2ReturnFocus=null;
function homeV2Model(round=currentRoundNumber()){
  return buildHomeV2Model({round,games:state.games,ownPick,isOpen:g=>!locked(g)&&!isFinished(g),isUpcoming:g=>!isFinished(g)&&!isPostponed(g)&&gameStatusDisplay(g).key!=="cancelled",isScorable:isScorableGame,isLive:g=>gameStatusDisplay(g).key==="live",points,livePoints:calculatePredictionPoints});
}
function homeV2Button(action,label,round,primary=false){
  return `<button type="button" class="${primary?'primary':'secondary'}" data-v2-action="${action}"${round?` data-round="${Number(round)}"`:''}>${escapeHtml(label)}</button>`;
}
function homeV2FriendlyRankings(){
  return buildFriendlyRankingsModel({games:state.games,picks:state.publicPicks,participants:state.participants,currentParticipant:state.participant,isScorableGame,pointsForPick:(pick,game)=>points(pick,game)});
}
function homeV2Help(slug,label){
  return `<a class="v2-help" href="/central/#${slug}" target="_blank" rel="noopener">${escapeHtml(label)} →</a>`;
}
function homeV2LeagueMetricContent(card){
  return `<span class="v2-metric-heading"><span class="v2-metric-icon" aria-hidden="true">${card.icon}</span><span class="v2-metric-title">${card.title}</span></span>
    <strong class="v2-metric-value">${card.value}</strong><span class="v2-metric-unit">${card.unit}</span>
    ${card.shared?'<span class="v2-metric-shared">Liderança compartilhada</span>':''}
    <span class="v2-metric-leaders">${card.leaders.map(leader=>`<span class="v2-metric-leader"><span class="v2-metric-name">${escapeHtml(leader.name)}${leader.isCurrent?'<em class="v2-metric-you">Você</em>':''}</span><span class="v2-metric-detail">${escapeHtml(leader.detail)}</span></span>`).join('')}</span>
    ${card.status?`<span class="v2-metric-status">${card.status}</span>`:''}
    <span class="v2-metric-chevron" aria-hidden="true">›</span>`;
}
function homeV2LeagueMetric(card){
  return `<button type="button" class="premium-feature-card v2-league-metric ${['round-leader','records'].includes(card.view)?'is-round-leader':''}" data-v2-action="${card.action||'parallel'}" data-view="${card.view}"${card.round?` data-round="${card.round}" data-v2-round-leader`:''}>${homeV2LeagueMetricContent(card)}</button>`;
}
function homeV2LeagueHighlights(cards,prefix="homeV2",roundAccess=""){
  return `<section id="${prefix}LeagueHighlightsSection" class="v2-league-highlights ${cards.length||roundAccess?'':'hidden'}" aria-labelledby="${prefix}LeagueHighlightsTitle">
    <header><h2 id="${prefix}LeagueHighlightsTitle">Destaques do Bolão</h2><p><span class="v2-highlights-league-name">${escapeHtml(activeLeagueName(state.activeLeague))}</span> · ${seasonLabels(state.seasonContext).season}</p></header>
    <div class="v2-league-metrics">${cards.map(homeV2LeagueMetric).join('')}<div id="${prefix}RoundLeaderSlot" class="v2-round-leader-slot"></div></div>${roundAccess}
  </section>`;
}
function renderHomeV2RoundLeader(entry,round,prefix="homeV2"){
  const slot=$(prefix+"RoundLeaderSlot"),section=$(prefix+"LeagueHighlightsSection"),tab=$(prefix+"Tab");
  if(!slot||!section||!tab||tab.classList.contains("hidden")||(prefix==="homeV2"&&!isAdminUser())||state.leagueContextStatus!=="ready"||round!==currentRoundNumber())return;
  const valid=entry?.data&&!entry.error&&String(entry.data.leagueId)===String(state.activeLeague?.liga_id)&&entry.data.round===round;
  const model=valid?buildRoundLiveHighlightsModel(entry.data,state.user?.id):null;
  const leader=buildHomeV2RoundLeader(model,round,state.user?.id);
  const record=()=>publicPicksRefreshPending?null:buildHomeV2RoundRecord(homeV2FriendlyRankings());
  const card=leader??record();
  const button=slot.querySelector('button');
  if(card){
    const content=homeV2LeagueMetricContent(card);
    if(button&&button.dataset.view===card.view){if(button.innerHTML!==content)button.innerHTML=content;}
    else slot.innerHTML=homeV2LeagueMetric(card);
  }else slot.innerHTML='';
  section.classList.toggle('hidden',!section.querySelector('.v2-league-metric,[data-home-action="round-highlights"]'));
}
function renderHomeLeagueHighlights(context){
  const host=$("homeLeagueHighlights");
  if(!host)return;
  const access=$("homeRoundHighlightsAccess");
  if(!state.participant||state.leagueContextStatus!=="ready"){host.innerHTML="";if(access)access.innerHTML="";return;}
  const cards=buildHomeV2LeagueHighlights(publicPicksRefreshPending?null:homeV2FriendlyRankings());
  host.innerHTML=homeV2LeagueHighlights(cards,"home");
  if(access)access.innerHTML=homeRoundHighlightsAccess(context);
  const round=currentRoundNumber();
  renderHomeV2RoundLeader(roundHighlightsLoader.peek(roundHighlightsKey(round)),round,"home");
  if(roundHighlightsAvailable(round))queueMicrotask(()=>refreshRoundHighlightsViews());
}
$("homeLeagueHighlights")?.addEventListener("click",event=>{
  const button=event.target.closest('[data-v2-action]');
  if(!button||state.leagueContextStatus!=="ready")return;
  if(button.dataset.v2Action==='highlights')return openRoundHighlights(currentRoundNumber(),button);
  if(button.dataset.v2Action!=='parallel')return;
  friendlyRankingsModel=homeV2FriendlyRankings();
  openFriendlyRankings(button);
  friendlyRankingsView=['hot','records'].includes(button.dataset.view)?button.dataset.view:'efficiency';
  renderFriendlyRankingsModal();
});

function renderHomeV2(){
  if(!isAdminUser()){show("homeV2Tab",false);$("homeV2Content").innerHTML="";closeHomeV2Picks(false);return;}
  if(!state.participant||state.leagueContextStatus!=="ready"){
    closeHomeV2Picks(false);
    $("homeV2Content").innerHTML=`<article class="v2-card premium-feature-card v2-empty"><h2>Seu bolão</h2><p>Selecione uma liga ativa para acompanhar sua rodada.</p>${homeV2Button('league','Selecionar liga')}</article>`;return;
  }
  calculateRanking();
  const previousOpponent=$("homeV2Opponent")?.value;
  const compareOpen=$("homeV2Content").querySelector?.(".v2-compare")?.open;
  const roundDetailsOpen=$("homeV2Content").querySelector?.(".v2-round-details")?.open;
  const m=homeV2Model(),round=m.round,life=roundLifecycleSummary(m.current);
  const liveGames=m.displayedLive;
  const liveRound=m.live.length?round:Number(liveGames[0]?.rodada)||round;
  const earlier=pendingEarlierRounds();
  const oldMissing=earlier.flatMap(r=>state.games.filter(g=>Number(g.rodada)===r&&!locked(g)&&!isFinished(g)&&!ownPick(g.id_jogo))).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const pending=m.pending.length?m.pending:oldMissing.filter(g=>Number(g.rodada)===Number(oldMissing[0]?.rodada));
  const phase=pending.length?'pending':m.phase;
  const pendingRound=pending.length?Number(pending[0].rodada):round;
  const copy={
    pending:[pending.length===1?'Falta 1 palpite':`Faltam ${pending.length} palpites`,`Rodada ${pendingRound}${pendingRound<round?' · jogos reagendados':''}`,'pending','Completar pendentes'],
    ready:[m.filled===m.current.length?'Palpites completos':'Palpites encerrados',`Aguardando os jogos da Rodada ${round}`,'games',m.current.some(g=>!locked(g))?'Revisar palpites':'Ver meus palpites'],
    live:['Como estão meus palpites?',`${liveGames.length} ${liveGames.length===1?'jogo em andamento':'jogos em andamento'}${liveRound<round?` · Rodada ${liveRound} reagendada`:''}`,'live-picks','Acompanhar meus palpites'],
    results:[`Você fez ${m.officialPoints} pontos`,life.status==='FINISHED'?'Rodada encerrada':'Resultados parciais','picks','Entender meus pontos'],
    interval:['Entre rodadas','Acompanhe seus últimos resultados e o próximo jogo','calendar','Abrir calendário']
  }[phase];
  const next=state.games.filter(g=>!isFinished(g)&&!isPostponed(g)&&gameStatusDisplay(g).key!=='cancelled'&&new Date(g.inicio)>new Date()).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  const context=homeRoundHighlightsContext({round,lifecycle:life,nextGame:next,now:Date.now()});
  const idx=state.ranking.findIndex(isCurrentRankingParticipant),me=state.ranking[idx];
  const neighbors=idx>=0?state.ranking.slice(Math.max(0,idx-1),idx+2):[];
  const opponents=state.ranking.filter(p=>!isCurrentRankingParticipant(p));
  const team=findTeam(state.participant.time_favorito),teamRow=team?favoriteTeamStandingsRow(team):null;
  const teamNext=team?favoriteTeamGames(team).filter(g=>!isFinished(g)&&!isPostponed(g)&&new Date(g.inicio)>new Date()).sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0]:null;
  const favoriteHome=teamNext&&normalizeTeamKey(teamNext.time_casa)===normalizeTeamKey(team?.name);
  const favoriteOpponent=teamNext?teamDisplayName(favoriteHome?teamNext.time_fora:teamNext.time_casa):null;
  const latest=state.games.filter(g=>Number(g.rodada)<=round&&isScorableGame(g)).reduce((max,g)=>Math.max(max,Number(g.rodada)),0);
  const rowGames=phase==='pending'?pending:phase==='live'?liveGames:phase==='ready'?m.current.filter(g=>!isFinished(g)&&!isPostponed(g)):[];
  const matchRows=rowGames.slice(0,2).map(g=>{
    const p=ownPick(g.id_jogo),live=gameStatusDisplay(g).key==='live',minute=liveMatchMinute(g);
    const score=live&&hasValidScore(g)?`${g.gols_casa} × ${g.gols_fora}`:'×';
    return `<${live?`button type="button" data-v2-action="picks" data-round="${Number(g.rodada)}"`:'div'} class="v2-fixture"><div class="v2-fixture-line"><span class="v2-crest">${teamLogo(g.time_casa_logo,g.time_casa)}</span><span class="v2-club">${escapeHtml(teamDisplayName(g.time_casa))}</span><strong class="v2-score">${score}</strong><span class="v2-club">${escapeHtml(teamDisplayName(g.time_fora))}</span><span class="v2-crest">${teamLogo(g.time_fora_logo,g.time_fora)}</span></div><div class="v2-fixture-detail">${live?`<span>Seu palpite: ${p?`${p.gols_casa} × ${p.gols_fora}`:'não registrado'}${minute?` · ${escapeHtml(minute)}'`:''}${Number(g.rodada)<round?` · Rodada ${Number(g.rodada)} reagendada`:''}</span><b>${calculatePredictionPoints(p,g)} pts provisórios</b>`:`<span>${escapeHtml(formatDate(g.inicio))}</span><span>${p?'Palpite registrado':'A preencher'}</span>`}</div></${live?'button':'div'}>`;
  }).join('');
  const firstPending=[...pending].sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  const gap=idx>0?Math.max(0,state.ranking[idx-1].total-me.total):0;
  const gapText=idx>0?`${gap} ${gap===1?'ponto':'pontos'} atrás do ${idx}º`:idx===0?'Você lidera a liga':'Aguardando classificação';
  const gapToLeader=idx>0?Math.max(0,state.ranking[0].total-me.total):null;
  const nextBehind=idx>=0?state.ranking[idx+1]:null;
  const leadOverNext=nextBehind?Math.max(0,me.total-nextBehind.total):null;
  const rankContext=[gapToLeader!==null?`${gapToLeader} pts do líder`:null,leadOverNext!==null?`${leadOverNext} pts à frente do próximo`:null].filter(Boolean).join(' · ');
  const roundSummary=[`${life.finished}/${m.current.length} encerrados`,life.live?`${life.live} ao vivo`:null,life.postponed?`${life.postponed} adiados`:null,life.cancelled?`${life.cancelled} cancelados`:null].filter(Boolean).join(' · ');
  const highlightsModel=context&&!publicPicksRefreshPending?buildRoundHighlights(context.round):null;
  const parallelModel=publicPicksRefreshPending?null:homeV2FriendlyRankings();
  const personal=buildHomeV2PersonalContext({highlights:highlightsModel,friendlyRankings:parallelModel});
  const leagueHighlights=buildHomeV2LeagueHighlights(parallelModel);
  const resultContext=phase==='results'&&Number(highlightsModel?.round)===round?personal:null;
  const otherFacts=highlightsModel?.facts.personal.filter(fact=>!['new-personal-best','matched-personal-best'].includes(fact.key)||(!resultContext&&personal.record?.key===fact.key))||[];
  const rawFact=otherFacts.find(fact=>fact.key!=="personal-round-performance")||highlightsModel?.facts.group[0]||otherFacts[0];
  const resultHtml=resultContext&&(resultContext.comparison||resultContext.record)?`<div class="v2-personal-result">
    ${resultContext.comparison?`<p>${escapeHtml(resultContext.comparison.detail)}<small>Sua média anterior: ${resultContext.comparison.average.toLocaleString('pt-BR',{maximumFractionDigits:1})} pontos por rodada</small></p>`:''}
    ${resultContext.record?`<p class="v2-personal-record"><strong>✦ ${escapeHtml(resultContext.record.title)}</strong><small>${escapeHtml(resultContext.record.detail)}</small></p>${homeV2Button('records','Ver recordes por rodada →')}`:''}
  </div>`:'';
  const heroHelp=phase==='pending'||phase==='ready'?homeV2Help('palpites','Dúvidas sobre os prazos?')
    :phase==='live'?homeV2Help('ranking','Entenda o Ranking provisório')
    :phase==='results'?homeV2Help('pontuacao','Entenda sua pontuação'):'';
  const highlightFact=rawFact&&highlightsModel.isProvisional?provisionalRoundHighlightFact(rawFact):rawFact;
  const highlightHtml=highlightFact?`<div class="v2-highlight-fact"><strong>${escapeHtml(highlightFact.title)}</strong><small>${escapeHtml(teamNamesDisplayText(highlightFact.detail))}</small>${highlightsModel.isProvisional?'<small>Resumo parcial · jogos já encerrados</small>':''}</div>`:'';
  const hiddenGames=Math.max(0,rowGames.length-2);
  const moreGames=hiddenGames?`<p class="v2-more-games">${homeV2Button(phase==='live'?'live-picks':copy[2],`+${hiddenGames} ${phase==='live'?(hiddenGames===1?'jogo em andamento':'jogos em andamento'):phase==='pending'?(hiddenGames===1?'palpite pendente':'palpites pendentes'):(hiddenGames===1?'jogo na rodada':'jogos na rodada')}`,phase==='pending'?pendingRound:phase==='live'?liveRound:round)}</p>`:'';
  const head=(icon,title,action)=>`<header class="v2-card-heading"><span class="v2-section-icon" aria-hidden="true">${icon}</span><h2>${title}</h2>${action?`<button type="button" data-v2-action="${action}" aria-label="Ver ranking"><span aria-hidden="true">›</span></button>`:''}</header>`;
  $("homeV2Content").innerHTML=`
    <div class="v2-welcome"><span>${escapeHtml(activeLeagueName(state.activeLeague))}</span><strong>Olá, ${escapeHtml(String(state.participant.nome||'Participante').split(/\s+/)[0])}</strong></div>
    <article class="v2-card premium-feature-card v2-hero">
      <span class="v2-round-badge ${phase==='live'?'is-live':''}">${phase==='live'?'● ':''}RODADA ${phase==='pending'?pendingRound:phase==='live'?liveRound:round}${phase==='live'?`${liveRound<round?' · REAGENDADA':''} · AO VIVO`:phase==='results'&&life.status==='FINISHED'?' · ENCERRADA':''}</span>
      <h2>${escapeHtml(copy[0])}</h2><p class="v2-hero-subtitle">${firstPending?`Próximo fechamento ${escapeHtml(deadlineText(firstPending).replace(/^Fecha /,'').toLowerCase())}`:escapeHtml(copy[1])}</p>
      ${matchRows}${moreGames}
      ${resultHtml}
      ${phase==='results'?`<div class="v2-result-facts"><div><span aria-hidden="true">🎯</span><strong>${m.exact} ${m.exact===1?'placar exato':'placares exatos'}</strong></div><div><span aria-hidden="true">✓</span><strong>${life.finished} jogos encerrados</strong></div></div>`:''}
      <p class="v2-round-summary">${m.filled} de ${m.current.length} palpites preenchidos · Rodada ${round}${phase==='live'?`<br><strong>${m.displayedProvisionalPoints} pontos provisórios</strong> nos jogos em andamento`:m.officialPoints||phase==='results'?`<br>${m.officialPoints} pontos oficiais na rodada`: ''}</p>
      ${homeV2Button(copy[2],copy[3]+' →',phase==='pending'?pendingRound:phase==='live'?liveRound:round,true)}
      ${phase==='live'?'<p class="v2-live-note">ⓘ Os pontos podem mudar até o fim dos jogos.</p>':liveGames.length?`<p class="v2-live-note">${homeV2Button('live-picks',`● ${liveGames.length} ${liveGames.length===1?'jogo ao vivo':'jogos ao vivo'}${liveGames.some(g=>Number(g.rodada)<round)?' · inclui reagendados':''} →`)}</p>`:''}
      ${heroHelp}
    </article>
    ${context&&phase==='results'?`<article class="v2-card premium-feature-card v2-highlights">${head('🏆','Destaques da rodada')}<p>Rodada ${context.round}</p>${highlightHtml||'<p>Confira os resultados do grupo.</p>'}${homeV2Button('highlights','Destaques · Rodada '+context.round+' →',context.round)}</article>`:''}
    <article class="v2-card premium-feature-card v2-dispute">
      ${head('▥','Minha disputa na liga','ranking')}
      <span class="v2-caption">CLASSIFICAÇÃO OFICIAL${idx>=0?` · ${idx+1}º de ${state.ranking.length} participantes`:""}</span>
      <div class="v2-list">${neighbors.map(p=>`<div class="v2-neighbor ${isCurrentRankingParticipant(p)?'is-me':''}"><b>${state.ranking.indexOf(p)+1}º</b>${rankingAvatar(p)}<strong>${escapeHtml(p.name)}${isCurrentRankingParticipant(p)?' <small>você</small>':''}</strong><span>${p.total} pts</span></div>`).join('')||'<p>Classificação ainda indisponível.</p>'}</div>
      <p class="v2-gap">${gapText}${rankContext?`<small>${rankContext}</small>`:""}</p>
      ${opponents.length?`<details class="v2-compare"><summary>Comparar com… <span aria-hidden="true">→</span></summary><div><label for="homeV2Opponent">Participante da liga</label><select id="homeV2Opponent">${opponents.map(p=>`<option value="${escapeHtml(p.key)}">${escapeHtml(p.name)}</option>`).join('')}</select>${homeV2Button('duel','Comparar desempenho →')}</div></details>`:''}
      ${phase==='live'?homeV2Button('projection','Ver classificação provisória →'):''}
      <div class="v2-parallel"><small>DISPUTAS PARALELAS · RECREATIVAS</small>
        <button type="button" class="v2-parallel-action" data-v2-action="parallel" data-view="${personal.parallel.view}">${personal.parallel.position?`Você está em ${personal.parallel.position}º · ${escapeHtml(personal.parallel.label)} →`:'Conheça as Disputas Paralelas →'}</button>
        ${homeV2Help('disputas','Como funcionam essas disputas?')}
      </div>
    </article>
    ${homeV2LeagueHighlights(leagueHighlights)}
    <article class="v2-card premium-feature-card v2-favorite">
      ${head('★',team?`Meu time · ${escapeHtml(teamDisplayName(team.name))}`:'Meu time')}
      ${team?`<div class="v2-favorite-body"><span class="v2-favorite-crest">${teamLogo(team.logo,team.name)}</span><div><p>${teamRow?`${teamRow.position}º no Brasileirão · ${teamRow.points} pontos${isPreseasonStandings(state.standings)?" · ordem provisória":""}`:'Classificação do clube indisponível'}</p><small>${teamNext?`Próximo: ${escapeHtml(favoriteOpponent)} · ${favoriteHome?"em casa":"fora"}<br>${escapeHtml(formatDate(teamNext.inicio))}${scheduleBadge(teamNext)}`:'Sem próximo jogo confirmado.'}</small>${homeV2Button('campaign','Ver campanha →')}</div></div>`:`<p>Escolha seu clube para acompanhar a campanha.</p>${homeV2Button('profile','Escolher time →')}`}
    </article>
    <details class="v2-card premium-feature-card v2-round-details"><summary><span aria-hidden="true">📅</span> Rodada e calendário <span>${roundSummary}</span></summary><div>
      <progress max="${Math.max(1,m.current.length)}" value="${life.finished}" aria-label="Jogos encerrados"></progress><p>${life.live} ao vivo · ${life.postponed} adiados${life.cancelled?` · ${life.cancelled} cancelados`:''}</p>
      ${context&&phase!=="results"?highlightHtml:""}<div class="v2-actions">${homeV2Button('games','Ver rodada',round)}${context&&phase!=='results'?homeV2Button('highlights','Destaques · Rodada '+context.round,context.round):''}${homeV2Button('calendar','Calendário')}${phase!=='live'?homeV2Button('projection','Ver classificação provisória'):''}</div>
      ${earlier.map(r=>`<p>Rodada ${r} tem jogos pendentes.</p>${homeV2Button('games','Ver jogos reagendados',r)}`).join('')}
      ${phase==='interval'&&latest?`<p>Último resultado: ${homeV2Model(latest).officialPoints} pontos na Rodada ${latest}</p>${homeV2Button('picks','Entender meus pontos',latest)}`:''}
      ${next?`<p>Próximo jogo: ${escapeHtml(teamDisplayName(next.time_casa))} × ${escapeHtml(teamDisplayName(next.time_fora))} · ${escapeHtml(formatDate(next.inicio))}</p>`:''}
    </div></details>
    <div class="v2-central">${homeV2Help('','Dúvidas? Explore a Central do Participante')}</div>
    <div class="v2-refresh">${homeV2Button('refresh','↻ Recarregar dados')}</div>`;
  if(compareOpen&&$("homeV2Content").querySelector(".v2-compare")) $("homeV2Content").querySelector(".v2-compare").open=true;
  if(roundDetailsOpen) $("homeV2Content").querySelector(".v2-round-details").open=true;
  if(previousOpponent&&$("homeV2Opponent")?.querySelector(`option[value="${CSS.escape(previousOpponent)}"]`)) $("homeV2Opponent").value=previousOpponent;
  if(homeV2PicksRound!==null&&!$("homeV2PicksModal").classList.contains("hidden")) renderHomeV2Picks();
  renderHomeV2RoundLeader(roundHighlightsLoader.peek(roundHighlightsKey(round)),round);
  if(roundHighlightsAvailable(round))queueMicrotask(()=>refreshRoundHighlightsViews());
}
function renderHomeV2Picks(){
  if(!isAdminUser()||!state.participant)return closeHomeV2Picks(false);
  const allLive=homeV2PicksRound==='live';
  const m=homeV2Model(allLive?currentRoundNumber():homeV2PicksRound);
  const visibleGames=allLive?m.displayedLive:m.current;
  $("homeV2PicksTitle").textContent=allLive?'Meus jogos ao vivo':'Minha Rodada '+homeV2PicksRound;
  $("homeV2PicksContent").innerHTML=(allLive?`<p>${m.displayedProvisionalPoints} pontos provisórios · ${visibleGames.length} jogos ao vivo</p>`:`<p>${m.officialPoints} pontos oficiais · ${m.exact} placares exatos${m.live.length?` · ${m.provisionalPoints} pontos provisórios ao vivo`:''}</p>`)+visibleGames.map(g=>{const p=ownPick(g.id_jogo),live=gameStatusDisplay(g).key==='live',finished=isScorableGame(g),earned=finished?points(p,g):live?calculatePredictionPoints(p,g):null;return `<div class="v2-match"><strong>${escapeHtml(teamDisplayName(g.time_casa))} × ${escapeHtml(teamDisplayName(g.time_fora))}${allLive?` · Rodada ${Number(g.rodada)}`:""}</strong><small>Seu palpite: ${p?`${p.gols_casa} × ${p.gols_fora}`:'não registrado'} · ${hasValidScore(g)?`Placar: ${g.gols_casa} × ${g.gols_fora} · `:''}${escapeHtml(gameStatusDisplay(g).label)}</small><small>${earned===null?'Aguardando resultado':`${earned} pts ${live?'provisórios':'oficiais'} · ${p?predictionResultLabel(earned,{live}):'Sem palpite registrado'}`}</small></div>`;}).join('');
}
function closeHomeV2Picks(restore=true){
  if($("homeV2PicksModal")?.classList.contains("hidden"))return;
  show("homeV2PicksModal",false);document.body.classList.remove("modal-open");homeV2PicksRound=null;
  if(restore)(homeV2ReturnFocus?.isConnected?homeV2ReturnFocus:$("homeV2Back"))?.focus?.();homeV2ReturnFocus=null;
}
$("adminHomeV2Button")?.addEventListener("click",()=>navigateTo("homeV2"));
$("homeV2Back")?.addEventListener("click",()=>navigateTo("admin"));
$("homeV2PicksClose")?.addEventListener("click",()=>closeHomeV2Picks());
$("homeV2PicksModal")?.addEventListener("click",e=>{if(e.target===$("homeV2PicksModal"))closeHomeV2Picks();});
$("homeV2PicksModal")?.addEventListener("keydown",e=>{if(e.key==='Tab'){e.preventDefault();$("homeV2PicksClose").focus();}});
$("homeV2Content")?.addEventListener("click",async event=>{
  if(!isAdminUser())return;
  const button=event.target.closest('[data-v2-action]');if(!button)return;
  const action=button.dataset.v2Action,round=Number(button.dataset.round)||currentRoundNumber();
  if(action==='picks'||action==='live-picks'){homeV2PicksRound=action==='live-picks'?'live':round;homeV2ReturnFocus=button;renderHomeV2Picks();show('homeV2PicksModal');document.body.classList.add('modal-open');$("homeV2PicksClose").focus();return;}
  if(action==='games'||action==='pending'){
    state.gameFilter=action==='pending'?'pending':'all';
    document.querySelectorAll('.filter-chip').forEach(b=>{const active=b.dataset.filter===state.gameFilter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
    $('roundSelect').value=String(round);navigateTo('games');renderGames();return;
  }
  if(action==='parallel'||action==='records'){
    friendlyRankingsModel=homeV2FriendlyRankings();
    openFriendlyRankings(button);
    friendlyRankingsView=action==='records'?'records':['hot','records'].includes(button.dataset.view)?button.dataset.view:'efficiency';
    renderFriendlyRankingsModal();return;
  }
  if(action==='duel'){openRankingParticipantPicks($('homeV2Opponent').value,button);if(!$('rankingPicksModal').classList.contains('hidden'))setRankingPicksModalView('duel');return;}
  if(action==='campaign')return openTeamCampaign(state.participant.time_favorito,button);
  if(action==='calendar')return openMatchCalendar(button);
  if(action==='highlights')return openRoundHighlights(round,button);
  if(action==='projection')return openTemporaryRanking(button);
  if(action==='league')return openLeagueSelector(button);
  if(action==='refresh'){button.disabled=true;try{await refresh();}finally{button.disabled=false;}return;}
  navigateTo(action);
});
function participantTeam(participant){
  const identity=typeof participant==="string"?{name:participant}:participant;
  const favoriteTeam=resolveParticipantFavoriteTeam(identity,{
    profiles:state.participants,
    authorizations:state.authorizedParticipants
  }) || (identity?.name===state.participant?.nome ? state.participant?.time_favorito : null);
  return findTeam(favoriteTeam);
}

function participantAvatar(name, team, extraClass=""){
  const fallback=initials(name).slice(0,2);
  return `<span class="ranking-avatar ${extraClass}">${team?.logo ? `<img src="${escapeHtml(team.logo)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove();this.parentElement.textContent='${escapeHtml(fallback)}'">` : escapeHtml(fallback)}</span>`;
}

function rankingAvatar(participant, extraClass=""){
  const name=typeof participant==="string"?participant:participant?.name;
  return participantAvatar(name,participantTeam(participant),extraClass);
}

function currentRankingHistory(selectedParticipant=""){
  return analyzeRankingHistory({
    games:state.games,
    picks:state.publicPicks,
    participantNames:state.ranking.map(item=>item.name),
    selectedParticipant,
    isScorableGame,
    pointsForPick:(pick,game)=>points(pick,game),
  });
}

function updateRankingMovement(){
  if(state.leagueContextStatus==="ready"){
    state.rankingMovement=buildRankingMovementFromRows({ranking:state.ranking,rows:state.leagueRankingMovement});
    return;
  }
  const history=currentRankingHistory();
  state.rankingMovement=buildRankingMovementFromHistory({ranking:state.ranking,rounds:history.rounds});
}

function movementBadge(participant){
  const change=state.rankingMovement[rankingMovementKey(participant)]||0;
  if(!change) return "";
  const amount=Math.abs(change);
  const direction=change>0?"up":"down";
  const action=change>0?"Subiu":"Caiu";
  const arrow=change>0?"▲":"▼";
  const label=`${action} ${amount} ${amount===1?"posição":"posições"}`;
  return `<span class="rank-movement ${direction}" title="${label}" aria-label="${label}"><span class="rank-movement-arrow" aria-hidden="true">${arrow}</span><span class="rank-movement-count" aria-hidden="true">${amount}</span></span>`;
}

function rankingOrdinal(position){
  return Number.isFinite(position) ? `${position}º` : "—";
}

function rankingCompletedRound(){
  const rounds=state.games
    .filter(game=>isScorableGame(game))
    .map(game=>Number(game.rodada))
    .filter(Number.isFinite);
  return rounds.length ? Math.max(...rounds) : null;
}

function rankingGapText(me,meIndex,leader){
  if(!me || !leader) return "A classificação aparecerá após os primeiros resultados.";
  if(meIndex===0){
    const second=state.ranking[1];
    if(!second) return "Você lidera o bolão.";
    const lead=me.total-second.total;
    return lead===0 ? "Liderança empatada." : `${lead} ponto${lead===1?"":"s"} à frente do 2º lugar.`;
  }
  const gap=leader.total-me.total;
  return gap===0 ? "Você está empatado com o líder." : `${gap} ponto${gap===1?"":"s"} atrás do líder.`;
}

function renderRanking(){
  calculateRanking();
  updateRankingMovement();
  const leader=state.ranking[0];
  const meIndex=state.ranking.findIndex(isCurrentRankingParticipant);
  const me=meIndex>=0?state.ranking[meIndex]:null;
  const completedRound=rankingCompletedRound();
  const lifecycle=roundLifecycleSummary(state.games);
  const updatedLabel=lifecycle.isProvisional
    ? `Ranking provisório • ${lifecycle.concluded} de ${lifecycle.total} jogos concluídos`
    : completedRound ? `Atualizado após a rodada ${completedRound}` : "Aguardando os primeiros resultados";
  const nextAbove=meIndex>0?state.ranking[meIndex-1]:null;
  const nextBelow=meIndex>=0&&meIndex<state.ranking.length-1?state.ranking[meIndex+1]:null;
  const leaderGap=me&&leader?Math.max(0,leader.total-me.total):0;
  const aboveGap=me&&nextAbove?Math.max(0,nextAbove.total-me.total):0;
  const belowLead=me&&nextBelow?Math.max(0,me.total-nextBelow.total):0;
  if($('rankingHero')) $('rankingHero').innerHTML=`
    <div class="ranking-hero-copy">
      <span class="ranking-hero-kicker">🏆 CLASSIFICAÇÃO GERAL ${lifecycle.isProvisional?'<b class="ranking-provisional-badge">PROVISÓRIO</b>':""}</span>
      <span class="ranking-hero-greeting">${me?"Sua posição atual":"Ranking do bolão"}</span>
      <div class="ranking-hero-position"><strong>${me?rankingOrdinal(meIndex+1):"—"}</strong><span>${me?"lugar":"posição"}</span></div>
      <p>${escapeHtml(rankingGapText(me,meIndex,leader))}</p>
      <div class="ranking-hero-meta"><span>${updatedLabel}</span></div>
    </div>
    <div class="ranking-hero-side">
      <div class="ranking-hero-orbit" aria-hidden="true"><span>🏆</span><small>${seasonLabels(state.seasonContext).shortCompetition}</small></div>
      <strong>${me?me.total:"—"}</strong>
      <span>${me?"pontos":"sem pontuação"}</span>
    </div>
    ${me?`<div class="ranking-hero-comparisons">
      <div><span>Para subir</span><strong>${meIndex===0?"Você lidera":aboveGap===0?"Empatado":`${aboveGap} pts`}</strong><small>${nextAbove?`até ${escapeHtml(nextAbove.name)}`:"melhor posição"}</small></div>
      <div><span>Vantagem</span><strong>${nextBelow?(belowLead===0?"Empatado":`+${belowLead} pts`):"—"}</strong><small>${nextBelow?`sobre ${escapeHtml(nextBelow.name)}`:"sem participante atrás"}</small></div>
    </div>`:""}`;

  if($('rankingHighlights')) $('rankingHighlights').innerHTML=`
    <article><span>Líder</span><strong>${leader?escapeHtml(leader.name):"—"}</strong><small>${leader?`${leader.total} pontos`:"Ranking ainda vazio"}</small></article>
    <article><span>Distância do líder</span><strong>${me&&leader?(leaderGap===0?"Na liderança":`-${leaderGap} pts`):"—"}</strong><small>${me&&leader?(leaderGap===0?"Melhor posição possível":"Diferença atual"):"Sem pontuação"}</small></article>
    <article><span>Participantes</span><strong>${state.ranking.length}</strong><small>${state.ranking.length===1?"competidor":"competidores"}</small></article>`;

  if($('rankingUpdatedAt')) $('rankingUpdatedAt').innerHTML=`<span>✓ ${escapeHtml(updatedLabel)}</span><small>${lifecycle.isProvisional?"A classificação poderá mudar quando as partidas adiadas forem disputadas.":"Os pontos são recalculados com base nos resultados registrados."}</small>`;

  friendlyRankingsModel=buildFriendlyRankingsModel({
    games:state.games,
    picks:state.publicPicks,
    participants:state.participants,
    currentParticipant:state.participant,
    isScorableGame,
    pointsForPick:(pick,game)=>points(pick,game),
  });
  const friendlyModal=$('friendlyRankingsModal');
  if(friendlyModal&&!friendlyModal.classList.contains('hidden'))renderFriendlyRankingsModal();
  if($('friendlyRankingsTeaser')) $('friendlyRankingsTeaser').innerHTML=`
    <div><span class="eyebrow">TROFÉUS SEM VALIDADE NO CARTÓRIO</span><strong>Nem todo mundo concorda com a tabela…</strong><p>${escapeHtml(friendlyRankingsModel.teaser)}</p></div>
    <button id="friendlyRankingsOpen" class="secondary" type="button">Ver disputas paralelas</button>
    <small>Rankings recreativos. A classificação oficial continua mandando por aqui.</small>`;

  $('rankingBody').innerHTML=state.ranking.map((r,i)=>{
    const isMe=isCurrentRankingParticipant(r), rate=r.scored?Math.round(r.total/(r.scored*10)*100):0;
    const team=participantTeam(r);
    const placeClass=i<3?` top-${i+1}`:"";
    const medal=i===0?'gold':i===1?'silver':i===2?'bronze':'';
    return `<tr class="ranking-row ranking-premium-row${placeClass} ${isMe?"me-row":""}">
      <td><div class="rank-position"><span class="rank-medal ${medal}">${i<3?i+1:""}</span><span class="rank-number">${i+1}º</span>${movementBadge(r)}</div></td>
      <td><div class="rank-participant">${rankingAvatar(r)}<div><strong title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</strong>${isMe?'<span class="you-chip">VOCÊ</span>':""}<small>${team?escapeHtml(teamDisplayName(team.name)):"Participante"}</small></div></div></td>
      <td data-label="Pontos"><strong class="rank-points">${r.total}</strong></td>
      <td data-label="Exatos"><strong>${r.exact}</strong></td>
      <td data-label="Aproveitamento"><div class="rank-rate"><div class="rank-rate-track"><span style="width:${rate}%"></span></div><strong>${rate}%</strong></div></td>
      <td data-label="Palpites"><button class="ranking-picks-action" type="button" data-ranking-picks-key="${escapeHtml(r.key)}" aria-label="Ver ${r.count} palpites de ${escapeHtml(r.name)}, que tem ${r.total} pontos"><span class="ranking-picks-mobile-summary" aria-hidden="true"><span><small>Pontos</small><span class="ranking-picks-mobile-value"><strong>${r.total}</strong></span></span><i></i><span><small>Palpites</small><span class="ranking-picks-mobile-value"><strong>${r.count}</strong><b>👁</b></span></span></span><span class="ranking-picks-desktop-count">${r.count}</span><span class="ranking-picks-desktop-eye" aria-hidden="true">👁</span><em>Ver palpites</em></button></td>
    </tr>`;
  }).join('') || '<tr><td colspan="6"><p class="muted-note">A classificação aparecerá após os primeiros resultados.</p></td></tr>';

  renderDashboard();
  renderTemporaryRankingAccess();
}

function friendlyRankingRows(ranking,kind){
  if(!ranking.length) return '<p class="muted-note friendly-rankings-empty">Ainda não há participantes com amostra suficiente.</p>';
  return `<ol class="friendly-rankings-list">${ranking.map(item=>`<li class="${item.isCurrent?'is-me':''}">
    <span class="friendly-ranking-position">${item.position}º</span>
    <div><strong>${escapeHtml(item.name)}</strong>${item.isCurrent?'<small>VOCÊ</small>':''}<span>${kind==='hot'?`Rodadas ${item.rounds.join(', ')}`:`${item.evaluated} palpites avaliados`}</span><q>${escapeHtml(item.effectPhrase)}</q></div>
    <b>${item.average.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}</b>
    <em>pt/palpite</em>
  </li>`).join('')}</ol>`;
}

function renderFriendlyRankingsModal(){
  if(!friendlyRankingsModel) return;
  for(const [view,suffix] of [['efficiency','Efficiency'],['hot','Hot'],['records','Records']]){
    const selected=friendlyRankingsView===view;
    $(`friendlyRankings${suffix}Tab`)?.classList.toggle('active',selected);
    $(`friendlyRankings${suffix}Tab`)?.setAttribute('aria-selected',String(selected));
    $(`friendlyRankings${suffix}Panel`)?.toggleAttribute('hidden',!selected);
  }
  if($('friendlyRankingsEfficiencyPhrase')) $('friendlyRankingsEfficiencyPhrase').textContent=`“${friendlyRankingsModel.efficiency.phrase}”`;
  if($('friendlyRankingsHotPhrase')) $('friendlyRankingsHotPhrase').textContent=`“${friendlyRankingsModel.hot.phrase}”`;
  if($('friendlyRankingsEfficiencyList')) $('friendlyRankingsEfficiencyList').innerHTML=friendlyRankingRows(friendlyRankingsModel.efficiency.ranking,'efficiency');
  if($('friendlyRankingsHotList')) $('friendlyRankingsHotList').innerHTML=friendlyRankingRows(friendlyRankingsModel.hot.ranking,'hot');
  if($('friendlyRankingsRecordsScope')) $('friendlyRankingsRecordsScope').textContent=`${state.activeLeague?.liga_nome||'Liga selecionada'} · ${seasonLabels(state.seasonContext).season}`;
  const records=friendlyRankingsModel.records.ranking;
  if($('friendlyRankingsRecordsList')) $('friendlyRankingsRecordsList').innerHTML=records.length
    ? `<ol class="friendly-rankings-list friendly-round-records">${records.map(item=>`<li class="${item.isCurrent?'is-me':''}">
      <span class="friendly-ranking-position">${item.position}º</span>
      <div><strong>${escapeHtml(item.name)}</strong>${item.isCurrent?'<small>VOCÊ</small>':''}<span>Rodada ${item.round}</span><span>${item.exact} exatos · ${item.fivePointHits} de 5 pts · ${item.threePointHits} de 3 pts</span></div>
      <b>${item.points}</b><em>pontos</em>
    </li>`).join('')}</ol>`
    : '<p class="muted-note friendly-rankings-empty">Ainda não há pontuações registradas em rodadas completamente encerradas nesta liga.</p>';
}

function openFriendlyRankings(trigger){
  if(!friendlyRankingsModel) renderRanking();
  friendlyRankingsReturnFocus=trigger||document.activeElement;
  friendlyRankingsView='efficiency';
  renderFriendlyRankingsModal();
  $('friendlyRankingsModal')?.classList.remove('hidden');
  document.body.classList.add('modal-open');
  setTimeout(()=>$('friendlyRankingsModalClose')?.focus(),40);
}

function closeFriendlyRankings(){
  $('friendlyRankingsModal')?.classList.add('hidden');
  document.body.classList.remove('modal-open');
  const target=friendlyRankingsReturnFocus;
  friendlyRankingsReturnFocus=null;
  target?.focus?.();
}

function rankingParticipantPick(picks,participant,gameId){
  return (picks||[]).find(pick=>{
    if(Number(pick?.id_jogo)!==Number(gameId)) return false;
    if(participant?.userId && pick?.user_id) return String(participant.userId)===String(pick.user_id);
    return canonicalName(pick?.usuario).toLowerCase()===String(participant?.name||"").trim().toLowerCase();
  }) || null;
}

function rankingPicksAvailableRounds(){
  return [...new Set((state.games||[]).map(game=>Number(game?.rodada)).filter(Number.isFinite))].sort((a,b)=>a-b);
}

function updateRankingPicksRoundControls(){
  const select=$("rankingPicksRoundSelect");
  const strip=$("rankingPicksRoundNumberStrip");
  if(!select || !strip) return;
  const rounds=renderScrollableRoundStrip(strip,select,"data-ranking-picks-round",renderRankingParticipantPicks);
  const selected=Number(select.value);
  const selectedIndex=Math.max(0,rounds.indexOf(selected));
  const previous=$("rankingPicksPrevRound");
  const next=$("rankingPicksNextRound");
  if(previous) previous.disabled=selectedIndex<=0;
  if(next) next.disabled=selectedIndex>=rounds.length-1;
  const currentButton=$("rankingPicksCurrentRoundBtn");
  const current=currentRoundNumber();
  if(currentButton){
    currentButton.disabled=selected===current || !rounds.includes(current);
    currentButton.setAttribute("aria-label", selected===current ? `Você já está na ${current}ª rodada, a rodada atual` : `Ir para a ${current}ª rodada, a rodada atual`);
    currentButton.title=selected===current ? `Rodada atual: ${current}ª` : `Ir para a rodada atual (${current}ª)`;
  }
}

function changeRankingPicksRound(delta){
  const select=$("rankingPicksRoundSelect");
  if(!select) return;
  const next=select.selectedIndex+delta;
  if(next<0 || next>=select.options.length) return;
  select.selectedIndex=next;
  renderRankingParticipantPicks();
}

function goToRankingPicksCurrentRound(){
  const select=$("rankingPicksRoundSelect");
  const round=currentRoundNumber();
  if(!select || Number(select.value)===round || ![...select.options].some(option=>Number(option.value)===round)) return;
  select.value=String(round);
  renderRankingParticipantPicks();
}

function renderRankingParticipantPicks(){
  const participant=rankingPicksParticipant;
  const select=$("rankingPicksRoundSelect");
  const content=$("rankingPicksGames");
  if(!participant || !select || !content) return;
  const round=Number(select.value);
  const games=(state.games||[])
    .filter(game=>Number(game?.rodada)===round)
    .sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const publicPicks=[...(state.publicPicks||[])];
  if(isCurrentRankingParticipant(participant)){
    for(const pick of state.ownPicks||[]){
      if(!publicPicks.some(item=>Number(item.id_jogo)===Number(pick.id_jogo)&&String(item.user_id||"")===String(pick.user_id||""))) publicPicks.push(pick);
    }
  }
  content.innerHTML=games.map(game=>{
    const reveal=isScorableGame(game);
    const pick=reveal?rankingParticipantPick(publicPicks,participant,game.id_jogo):null;
    const result=reveal?`${Number(game.gols_casa)} × ${Number(game.gols_fora)}`:"—";
    const home=`<span class="ranking-pick-team"><span class="ranking-pick-crest">${teamLogo(game.time_casa_logo,game.time_casa)}</span><span>${escapeHtml(teamDisplayName(game.time_casa))}</span></span>`;
    const away=`<span class="ranking-pick-team is-away"><span class="ranking-pick-crest">${teamLogo(game.time_fora_logo,game.time_fora)}</span><span>${escapeHtml(teamDisplayName(game.time_fora))}</span></span>`;
    if(!reveal) return `<article class="ranking-pick-game is-locked">
      <div class="ranking-pick-match">${home}<strong>×</strong>${away}</div>
      <div class="ranking-pick-detail"><span aria-hidden="true">🔒</span><div><strong>Palpites protegidos</strong><small>${isPostponed(game)?"Partida adiada":"Disponíveis após o encerramento oficial"}</small></div></div>
    </article>`;
    const earned=pick?points(pick,game):0;
    return `<article class="ranking-pick-game ${pick?"has-pick":"no-pick"}">
      <div class="ranking-pick-match">${home}<strong>${result}</strong>${away}</div>
      <div class="ranking-pick-detail">
        <div class="ranking-pick-prediction"><small>PALPITE</small><strong>${pick?`${Number(pick.gols_casa)} × ${Number(pick.gols_fora)}`:"Não registrado"}</strong></div>
        <div class="ranking-pick-points ${earned>0?"has-points":""} ${earned===10?"is-exact":""}"><small>PONTOS</small><strong>${pick?earned:"—"}</strong>${earned===10?"<em>Placar exato</em>":""}</div>
      </div>
    </article>`;
  }).join("") || '<p class="muted-note">Não há partidas cadastradas nesta rodada.</p>';
  updateRankingPicksRoundControls();
}

function currentRankingParticipant(){
  return (state.ranking||[]).find(isCurrentRankingParticipant) || null;
}

function participantDuelRoundHtml(item,model){
  const result=item.winner==="tie"
    ? "Empate"
    : item.winner==="current"
      ? `${escapeHtml(model.current.name)} venceu`
      : `${escapeHtml(model.opponent.name)} venceu`;
  return `<article class="ranking-duel-round winner-${item.winner}" aria-label="Rodada ${item.round}: ${escapeHtml(model.current.name)}, ${item.current} pontos; ${escapeHtml(model.opponent.name)}, ${item.opponent} pontos; ${result}">
    <div class="ranking-duel-round-meta"><strong>R${item.round}</strong>${item.provisional?'<small>PARCIAL</small>':''}</div>
    <div class="ranking-duel-round-score"><strong class="current-value">${item.current}</strong><i aria-hidden="true">VS</i><strong class="opponent-value">${item.opponent}</strong></div>
    <small class="ranking-duel-round-result">${result}</small>
  </article>`;
}

function renderParticipantDuel(){
  const content=$("rankingDuelView");
  const opponent=rankingPicksParticipant;
  const current=currentRankingParticipant();
  if(!content || !opponent) return;
  if(!current || isCurrentRankingParticipant(opponent)){
    content.innerHTML='<div class="ranking-duel-empty"><span aria-hidden="true">⚔️</span><strong>Escolha outro participante</strong><p>O duelo compara seu desempenho com outra pessoa do Ranking.</p></div>';
    return;
  }

  const model=buildParticipantDuelModel({
    games:state.games,
    picks:roundHighlightsPicks(),
    ranking:state.ranking,
    currentParticipant:current,
    opponent,
    isScorableGame,
    gameStatusDisplay,
    pointsForPick:(pick,game)=>points(pick,game),
  });
  if(!model.available){
    content.innerHTML=`<div class="ranking-duel-empty"><span aria-hidden="true">🌱</span><strong>Rivalidade em formação</strong><p>A comparação aparecerá quando vocês tiverem palpites públicos em uma mesma rodada válida.</p></div>`;
    return;
  }

  const sideCard=side=>`<article class="ranking-duel-side ${side.key}">
    ${rankingAvatar(side.name,"ranking-duel-avatar")}
    <strong>${escapeHtml(side.name)}</strong>
    <span class="ranking-duel-title">${escapeHtml(side.title.label)}</span>
    <small>${escapeHtml(side.title.evidence)}</small>
  </article>`;
  const metrics=[
    { icon:"🏆", label:"Posição", current:model.current.position, opponent:model.opponent.position, lowerWins:true, format:value=>value?`${value}º`:"—" },
    { icon:"★", label:"Pontos", current:model.current.officialPoints, opponent:model.opponent.officialPoints },
    { icon:"◎", label:"Placares exatos", current:model.current.officialExact, opponent:model.opponent.officialExact },
    { icon:"✓", label:"Jogos pontuados", current:model.current.officialScored, opponent:model.opponent.officialScored },
    { icon:"⚡", label:"Últimas 5", current:model.current.recentPoints, opponent:model.opponent.recentPoints, suffix:" pts" },
  ];
  const metricWinner=metric=>{
    if(!Number.isFinite(metric.current)||!Number.isFinite(metric.opponent)) return "neutral";
    if(metric.current===metric.opponent) return "tie";
    const currentWins=metric.lowerWins?metric.current<metric.opponent:metric.current>metric.opponent;
    return currentWins?"current":"opponent";
  };
  const metricScore=metrics.reduce((score,metric)=>{
    score[metricWinner(metric)]+=1;
    return score;
  },{ current:0, opponent:0, tie:0, neutral:0 });
  const metricSummary=`${metricScore.current} × ${metricScore.opponent} · ${metricScore.tie} empate${metricScore.tie===1?'':'s'}`;
  const metric=metric=>{
    const winner=metricWinner(metric);
    const format=metric.format||((value)=>`${value}${metric.suffix||""}`);
    const result=winner==="neutral"?"sem comparação":winner==="tie"?"empate":winner==="current"?`vantagem de ${model.current.name}`:`vantagem de ${model.opponent.name}`;
    return `<div class="ranking-duel-metric winner-${winner}" aria-label="${escapeHtml(metric.label)}: ${escapeHtml(model.current.name)}, ${format(metric.current)}; ${escapeHtml(model.opponent.name)}, ${format(metric.opponent)}; ${escapeHtml(result)}">
      <span class="ranking-duel-metric-label"><b aria-hidden="true">${metric.icon}</b>${escapeHtml(metric.label)}</span>
      <strong class="current-value">${format(metric.current)}</strong><i aria-hidden="true">VS</i><strong class="opponent-value">${format(metric.opponent)}</strong>
    </div>`;
  };
  const recent=model.recentRounds.map(item=>participantDuelRoundHtml(item,model)).join("");
  const allRounds=[...model.rounds].reverse().map(item=>participantDuelRoundHtml(item,model)).join("");
  const provisional=model.provisional?'<p class="ranking-duel-provisional">⚠️ O duelo inclui resultado parcial de rodada com jogo adiado e poderá mudar após sua conclusão.</p>':"";

  content.innerHTML=`
    <section class="ranking-duel-scoreboard" aria-label="Placar recreativo por rodadas vencidas">
      <span class="eyebrow">DUELO NA TEMPORADA</span>
      <div class="ranking-duel-score"><div><strong>${escapeHtml(model.current.name)}</strong><b>${model.current.wins}</b></div><i>×</i><div><strong>${escapeHtml(model.opponent.name)}</strong><b>${model.opponent.wins}</b></div></div>
      <p>${model.ties} empate${model.ties===1?'':'s'} em ${model.comparableRounds} rodada${model.comparableRounds===1?' comparável':'s comparáveis'}. O placar conta quem pontuou mais em cada rodada.</p>
    </section>
    <p class="ranking-duel-phrase">“${escapeHtml(model.phrase)}”</p>
    <section class="ranking-duel-titles">${sideCard(model.current)}${sideCard(model.opponent)}</section>
    <section class="ranking-duel-moment moment-${model.moment.key}"><span aria-hidden="true">${model.moment.icon}</span><div><small>MOMENTO DO DUELO</small><strong>${escapeHtml(model.moment.label)}</strong><p>${escapeHtml(model.moment.description)}</p></div></section>
    ${provisional}
    <section class="ranking-duel-metrics" aria-label="Indicadores oficiais lado a lado">
      <div class="ranking-duel-metrics-head">
        <div class="ranking-duel-metrics-person">${rankingAvatar(model.current.name,"ranking-duel-metrics-avatar")}<strong>${escapeHtml(model.current.name)}</strong></div>
        <div class="ranking-duel-metrics-summary"><span>INDICADORES OFICIAIS</span><small>${metricSummary}</small></div>
        <div class="ranking-duel-metrics-person opponent">${rankingAvatar(model.opponent.name,"ranking-duel-metrics-avatar")}<strong>${escapeHtml(model.opponent.name)}</strong></div>
      </div>
      ${metrics.map(metric).join("")}
    </section>
    <section class="ranking-duel-recent">
      <header><span class="eyebrow">ÚLTIMAS RODADAS</span><h3>Rodada a rodada</h3><p>A mesma ordem dos participantes é mantida em todos os confrontos.</p></header>
      <div class="ranking-duel-rounds">${recent}</div>
      ${model.rounds.length>5?`<details class="ranking-duel-all"><summary>Ver todas as ${model.rounds.length} rodadas comparáveis</summary><div>${allRounds}</div></details>`:""}
    </section>
    <p class="ranking-picks-privacy">Somente jogos oficialmente encerrados entram no duelo. O placar recreativo não altera a classificação.</p>`;
}

function setRankingPicksModalView(view){
  const duelButton=$("rankingDuelViewTab");
  const next=view==="duel"&&!duelButton?.disabled?"duel":"picks";
  rankingPicksModalView=next;
  const isDuel=next==="duel";
  $("rankingPicksView")?.toggleAttribute("hidden",isDuel);
  $("rankingDuelView")?.toggleAttribute("hidden",!isDuel);
  $("rankingPicksViewTab")?.classList.toggle("active",!isDuel);
  duelButton?.classList.toggle("active",isDuel);
  $("rankingPicksViewTab")?.setAttribute("aria-selected",String(!isDuel));
  duelButton?.setAttribute("aria-selected",String(isDuel));
  if($("rankingPicksModalEyebrow")) $("rankingPicksModalEyebrow").textContent=isDuel?"COMPARAÇÃO AMIGÁVEL":"PALPITES ENCERRADOS";
  if($("rankingPicksModalTitle")) $("rankingPicksModalTitle").textContent=isDuel?`Você × ${rankingPicksParticipant?.name||"participante"}`:`Palpites de ${rankingPicksParticipant?.name||"participante"}`;
  if($("rankingPicksModalSummary")) $("rankingPicksModalSummary").textContent=isDuel?"Um duelo divertido baseado somente em resultados oficiais.":"Somente partidas oficialmente encerradas são reveladas.";
  $("rankingPicksModalClose")?.setAttribute("aria-label",isDuel?"Fechar comparação":"Fechar palpites");
  if(isDuel) renderParticipantDuel();
}

function openRankingParticipantPicks(key,trigger){
  const participant=(state.ranking||[]).find(item=>item.key===key);
  if(!participant) return message("Participante não encontrado.",true);
  const rounds=rankingPicksAvailableRounds();
  if(!rounds.length) return message("Ainda não há rodadas disponíveis.",true);
  rankingPicksParticipant=participant;
  rankingPicksReturnFocus=trigger||document.activeElement;
  const duelButton=$("rankingDuelViewTab");
  const current=currentRankingParticipant();
  if(duelButton){
    duelButton.disabled=!current||isCurrentRankingParticipant(participant);
    duelButton.title=duelButton.disabled?"Escolha outro participante para comparar.":`Comparar seu desempenho com ${participant.name}`;
  }
  $("rankingPicksRoundSelect").innerHTML=rounds.map(round=>`<option value="${round}">Rodada ${round}</option>`).join("");
  const latestWithFinished=[...rounds].reverse().find(round=>state.games.some(game=>Number(game.rodada)===round&&isScorableGame(game)));
  $("rankingPicksRoundSelect").value=String(latestWithFinished||rounds.at(-1));
  renderRankingParticipantPicks();
  setRankingPicksModalView("picks");
  $("rankingPicksModal").classList.remove("hidden");
  requestAnimationFrame(()=>centerSelectedRoundInStrip($("rankingPicksRoundNumberStrip")));
  document.body.classList.add("modal-open");
  setTimeout(()=>$("rankingPicksModalClose")?.focus(),40);
}

function closeRankingParticipantPicks(){
  $("rankingPicksModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  rankingPicksParticipant=null;
  rankingPicksModalView="picks";
  const target=rankingPicksReturnFocus;
  rankingPicksReturnFocus=null;
  target?.focus?.();
}

function ownFinishedEntries(){
  return state.ownPicks.map(p=>({pick:p,game:state.games.find(g=>Number(g.id_jogo)===Number(p.id_jogo))})).filter(x=>isScorableGame(x.game));
}


function renderStatsMoment(model){
  const moment=model.moment;
  const title=model.dynamicTitle;
  const hero=$("statsTab")?.querySelector(".stats-hero");
  if(hero) hero.className=`stats-hero card tone-${moment.tone}`;
  const block=$("statsMomentBlock");
  if(block){
    block.classList.toggle("hidden",!moment.visible);
    block.closest(".stats-hero-footer")?.classList.toggle("without-moment",!moment.visible);
  }
  if($("statsMomentText")) $("statsMomentText").textContent=moment.text;
  if($("statsMomentBadge")){
    $("statsMomentBadge").textContent=`${title.icon} ${title.title}`;
  }
  if($("statsMomentDescription")) $("statsMomentDescription").textContent=title.description;
}

function renderStatsRecommendations(model){
  const panel=$("statsRecommendations");
  if(!panel) return;
  panel.innerHTML=model.recommendations.map(item=>`<article class="stats-recommendation-card"><span aria-hidden="true">${item.icon}</span><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></div></article>`).join("");
}

function renderStatsInsights(model){
  const panel=$("statsInsights");
  if(!panel) return;
  panel.innerHTML=model.insights.map(item=>`<article class="stats-insight-card ${item.tone||""}"><span class="stats-insight-icon">${item.icon}</span><div><small>${item.eyebrow}</small><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></div></article>`).join("");
}

function statsNumberCard(icon,label,value,detail,{gold=false,stars=false}={}){
  const secondary=String(detail).split(/(\d+(?:[.,]\d+)*%?)/g).map((part,index)=>index%2?`<b>${escapeHtml(part)}</b>`:escapeHtml(part)).join('');
  return `<article class="home-mini-card stats-number-card${gold?' mini-tone-gold':''}${stars?' is-stars':''}"><span class="mini-card-icon" aria-hidden="true">${icon}</span><span>${escapeHtml(label)}</span><strong>${escapeHtml(String(value))}</strong><small>${secondary}</small></article>`;
}

function renderStatsPersonal({finished,totalPoints,progress,executive}){
  const panel=$("statsPersonalNumbers");
  if(!panel) return;
  const relation=executive.available?executive.relationToAverage:null;
  const comparison=relation==null?'Nos palpites avaliados':`${Math.abs(relation).toFixed(0)} pts ${relation>=0?'acima':'abaixo'} da média do grupo`;
  panel.innerHTML=[
    statsNumberCard('⭐','Pontos conquistados',totalPoints,comparison,{gold:true}),
    statsNumberCard('📝','Palpites avaliados',finished,'Palpites em jogos encerrados'),
    statsNumberCard('📅','Participação',progress.completedEligible?`${progress.participationRate}%`:'—',progress.completedEligible?`${progress.completedWithPick} de ${progress.completedEligible} jogos encerrados com palpite`:'Sem jogos encerrados')
  ].join('');
}

function renderStatsRecords(model,finished){
  const panel=$("statsRecords");
  if(!panel) return;
  const records=model.records;
  const best=records.bestRound;
  panel.innerHTML=finished?`
    <div class="stats-dashboard-head"><div><span class="eyebrow">RECORDES PESSOAIS</span><h2>Suas melhores marcas</h2></div><span class="stats-profile-chip">temporada atual</span></div>
    <div class="stats-records-grid">
      ${statsNumberCard('🏆','Melhor rodada',best?`R${best.round}`:'—',best?`${best.points} pontos · ${best.exact} exato${best.exact===1?'':'s'}`:'Sem dados',{gold:true})}
      ${statsNumberCard('🔥','Sequência pontuando',records.bestScoringStreak||0,'jogos consecutivos')}
      ${statsNumberCard('🎯','Sequência de exatos',records.bestExactStreak||0,'placares consecutivos')}
      ${statsNumberCard('✅','Palpites com pontos',records.hits||0,`de ${records.evaluated||0} avaliados`)}
    </div>`:'<div class="stats-empty-state"><span aria-hidden="true">🥇</span><strong>Recordes em formação</strong><p>Suas melhores marcas aparecerão após os primeiros resultados.</p></div>';
}

function renderStatsMedals(model){
  const panel=$("statsMedals");
  if(!panel) return;
  const earned=model.medals.filter(item=>item.earned);
  panel.innerHTML=`<div class="stats-dashboard-head"><div><span class="eyebrow">CONQUISTAS</span><h2>Medalhas automáticas</h2></div><span class="stats-profile-chip">${earned.length} conquistada${earned.length===1?"":"s"}</span></div><div class="stats-medals-grid">${model.medals.map(item=>`<article class="stats-medal ${item.earned?'earned':'locked'}"><span aria-hidden="true">${item.earned?item.icon:'🔒'}</span><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.description)}</p></div></article>`).join('')}</div>`;
}

function renderStatsExecutive(model){
  const panel=$("statsAdvancedComparison");
  if(!panel) return;
  const executive=model.executive;
  if(!executive.available){
    panel.innerHTML='<div class="stats-empty-state"><span aria-hidden="true">👥</span><strong>Visão geral em formação</strong><p>Os indicadores serão liberados quando a classificação possuir dados válidos.</p></div>';
    return;
  }
  const gap=executive.nearestGap;
  panel.innerHTML=`<div class="stats-dashboard-head"><div><span class="eyebrow">VISÃO GERAL</span><h2>Como você está no bolão</h2><p>Sua posição, distância no ranking e regularidade.</p></div><span class="stats-profile-chip">${executive.position}º de ${executive.participantCount}</span></div>
    <div class="stats-executive-grid">
      ${statsNumberCard('🏅','Posição',`${executive.position}º`,executive.position===1?'Você está na liderança':`entre ${executive.participantCount} participantes`)}
      ${statsNumberCard('↔️',gap.label,gap.value,gap.detail)}
      ${statsNumberCard('⭐','Regularidade',"★".repeat(executive.consistency.stars)+"☆".repeat(5-executive.consistency.stars),executive.consistency.label+(executive.consistency.value==null?'':` · ${executive.consistency.value}%`),{gold:true,stars:true})}
    </div>`;
}

function renderStats(){
  calculateRanking();
  const entries=ownFinishedEntries().sort((a,b)=>new Date(a.game.inicio)-new Date(b.game.inicio));
  const counts={exact:0,difference:0,winner:0,inverted:0,miss:0};
  let totalPoints=0;
  entries.forEach(({pick,game})=>{
    const pts=points(pick,game);
    totalPoints+=pts;
    if(pts===10) counts.exact++;
    else if(pts===5) counts.difference++;
    else if(pts===3) counts.winner++;
    else if(pts===1) counts.inverted++;
    else counts.miss++;
  });

  const finished=entries.length;
  const scored=finished-counts.miss;
  const hitRate=finished?Math.round(scored/finished*100):0;
  const maxPossible=finished*10;
  const overallRate=maxPossible?Math.round(totalPoints/maxPossible*100):0;
  const averagePerGame=finished?totalPoints/finished:0;
  const exactRate=finished?Math.round(counts.exact/finished*100):0;

  const classification=classifyStatisticsGames({
    games:state.games,
    picks:state.ownPicks,
    isScorableGame,
    isLocked:locked,
    gameStatusDisplay,
  });
  const progress=classification.metrics;
  const quality=classification.dataQuality;
  const currentRoundGames=state.games.filter(game=>Number(game.rodada)===Number(currentRoundNumber()));
  const lifecycle=roundLifecycleSummary(currentRoundGames);
  const lifecycleView=roundLifecyclePresentation(lifecycle);
  const roundAnalysis=analyzeRoundPerformance({entries,pointsForEntry:({pick,game})=>points(pick,game)});
  const predictionProfile=analyzePredictionProfile({entries,pointsForEntry:({pick,game})=>points(pick,game)});
  const rounds=roundAnalysis.rounds;
  const bestRound=roundAnalysis.bestRound;
  const rankingHistory=currentRankingHistory(state.participant?.nome);
  const advancedStats=analyzeAdvancedStatistics({
    entries,
    rounds,
    ranking:state.ranking,
    selectedParticipant:state.participant?.nome,
    pointsForEntry:({pick,game})=>points(pick,game),
  });
  const dashboardModel=buildStatisticsDashboardModel({
    advancedStats,
    roundAnalysis,
    predictionProfile,
    totalPoints,
    counts,
    finished,
  });

  const integrityBadge=$("statsIntegrityBadge");
  if(integrityBadge){
    integrityBadge.className=`stats-integrity-badge tone-${lifecycleView.tone}`;
    integrityBadge.textContent=lifecycle.isProvisional?"PROVISÓRIO":lifecycle.status==="FINISHED"?"CONSOLIDADO":lifecycle.status==="IN_PROGRESS"?"EM ANDAMENTO":"PARCIAL";
    integrityBadge.title=`${lifecycleView.label}: ${lifecycle.concluded} de ${lifecycle.total} jogos concluídos`;
  }

  const ring=$("statsOverallRing");
  if(ring){
    ring.style.setProperty("--progress",overallRate);
    ring.innerHTML=finished
      ? `<strong>${overallRate}%</strong><span>eficiência</span>`
      : `<strong>—</strong><span>sem dados</span>`;
    ring.setAttribute("aria-label",finished?`Eficiência de ${overallRate}% nos palpites avaliados`:"Eficiência ainda indisponível");
  }

  renderStatsPersonal({finished,totalPoints,progress,executive:dashboardModel.executive});
  if($("statsSummaryText")) $("statsSummaryText").textContent=finished
    ? lifecycle.isProvisional?"Dados provisórios até a conclusão dos jogos pendentes.":"Acompanhe sua evolução no bolão."
    : progress.completedEligible
      ? `Ainda não há palpites avaliados. ${progress.missedCompleted} jogo${progress.missedCompleted===1?" foi encerrado":"s foram encerrados"} sem palpite.`
      : "Suas estatísticas aparecerão assim que houver jogos finalizados.";


  if($("statsHighlights")) $("statsHighlights").innerHTML=`
    <article><span>Acertos</span><strong>${finished?`${hitRate}%`:"—"}</strong><small>${finished?`${scored} de ${finished} palpites renderam pontos`:"Aguardando resultados"}</small></article>
    <article><span>Placares exatos</span><strong>${finished?counts.exact:"—"}</strong><small>${finished?`${exactRate}% dos palpites avaliados`:"Nenhum palpite avaliado"}</small></article>
    <article><span>Participação</span><strong>${progress.completedEligible?`${progress.participationRate}%`:"—"}</strong><small>${progress.completedEligible?`${progress.completedWithPick} de ${progress.completedEligible} jogos encerrados`:"Sem jogos encerrados"}</small></article>
    <article><span>Média por jogo</span><strong>${finished?averagePerGame.toFixed(1):"—"}</strong><small>${finished?`${totalPoints} pontos em ${finished} jogos`:"Aguardando resultados"}</small></article>`;

  if($("hitBreakdown")){
    const max=Math.max(1,...Object.values(counts));
    const labels=[['exact','Placar exato','10 pts'],['difference','Saldo exato ou empate correto','5 pts'],['winner','Vencedor','3 pts'],...(Number(state.activeLeague?.temporada_ano)===2027?[['inverted','Placar invertido','1 pt']]:[]),['miss','Sem pontos','0 pt']];
    $("hitBreakdown").innerHTML=finished
      ? labels.map(([key,label,value])=>`<div class="breakdown-row"><div><span>${label}<small>${value} · ${Math.round(counts[key]/finished*100)}%</small></span><strong>${counts[key]}</strong></div><div class="mini-track"><div style="width:${counts[key]/max*100}%"></div></div></div>`).join("")
      : '<div class="stats-empty-state"><span aria-hidden="true">🎯</span><strong>Nenhum palpite avaliado</strong><p>Os tipos de acerto serão detalhados após o encerramento dos primeiros jogos com palpite.</p></div>';
  }

  if($("seasonProgress")) $("seasonProgress").innerHTML=`
    <div class="season-ring" style="--progress:${progress.participationRate}">
      <strong>${progress.completedEligible?`${progress.participationRate}%`:"—"}</strong><span>participação</span>
    </div>
    <div class="season-progress-content">
      <div class="season-progress-head"><div><span>Cobertura da temporada</span><strong>${progress.seasonCoverageRate}%</strong></div><small>${progress.coveredSeasonGames} de ${progress.activeSeasonGames||0} jogos elegíveis têm palpite</small></div>
      <div class="season-coverage-track" role="progressbar" aria-label="Cobertura da temporada" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.seasonCoverageRate}"><i style="width:${progress.seasonCoverageRate}%"></i></div>
      <div class="season-metrics">
        <p><span>Encerrados com palpite</span><strong>${progress.completedWithPick}</strong></p>
        <p><span>Encerrados sem palpite</span><strong>${progress.missedCompleted}</strong></p>
        <p><span>Abertos pendentes</span><strong>${progress.openAvailable}</strong></p>
        <p><span>Palpites registrados</span><strong>${progress.registeredPicks}</strong></p>
      </div>
    </div>`;

  const qualityPanel=$("statsDataQuality");
  if(qualityPanel){
    const reasons=[];
    const postponedGames=classification.groups.postponed
      .map(entry=>entry.game)
      .sort((a,b)=>Number(a.rodada)-Number(b.rodada) || new Date(a.inicio)-new Date(b.inicio));
    const postponedDetails=postponedGames.length?`<div class="stats-postponed-details" aria-label="Partidas adiadas fora dos cálculos">
      <strong>Partidas adiadas por rodada original</strong>
      <div class="stats-postponed-list">${postponedGames.map(game=>`<div class="stats-postponed-row"><span>R${Number(game.rodada)||"—"}</span><p><b>${escapeHtml(teamDisplayName(game.time_casa||"Mandante a definir"))}</b><i aria-hidden="true">×</i><b>${escapeHtml(teamDisplayName(game.time_fora||"Visitante a definir"))}</b></p></div>`).join("")}</div>
    </div>`:"";
    if(quality.awaitingResult) reasons.push(`<li><strong>${quality.awaitingResult}</strong> aguardando resultado oficial</li>`);
    if(quality.postponed) reasons.push(`<li><strong>${quality.postponed}</strong> jogo${quality.postponed===1?"":"s"} adiado${quality.postponed===1?"":"s"} na temporada fora dos cálculos</li>`);
    if(quality.cancelled) reasons.push(`<li><strong>${quality.cancelled}</strong> cancelado${quality.cancelled===1?"":"s"} fora dos cálculos</li>`);
    if(quality.invalid) reasons.push(`<li><strong>${quality.invalid}</strong> com dados incompletos para revisão</li>`);
    qualityPanel.classList.toggle("hidden",!quality.hasAttention);
    qualityPanel.classList.toggle("is-warning",quality.level==="warning");
    qualityPanel.classList.toggle("is-note",quality.level==="info");
    if(quality.level==="warning") $("statsAdvancedComparison")?.before(qualityPanel);
    else $("statsTab")?.append(qualityPanel);
    qualityPanel.innerHTML=quality.hasAttention?`
      <div class="stats-quality-icon" aria-hidden="true">${quality.level==="warning"?"⚠️":"ℹ️"}</div>
      <div><span class="eyebrow">${quality.level==="warning"?"QUALIDADE DAS ESTATÍSTICAS":"SOBRE ESTES DADOS"}</span><h2>${quality.level==="warning"?"Alguns dados precisam de atenção":"Como estes números foram calculados"}</h2>
      <p>Os indicadores exibidos consideram somente partidas com situação e resultado válidos.</p><ul>${reasons.join("")}</ul>${postponedDetails}</div>`:"";
  }

  renderStatsMoment(dashboardModel);
  renderStatsRecommendations(dashboardModel);
  renderStatsInsights(dashboardModel);

  const profilePanel=$("statsPredictionProfile");
  if(profilePanel){
    const scenarioIcons={home:"🏠",draw:"⚖️",away:"✈️"};
    const scenarioRows=predictionProfile.scenarios.map(item=>`<div class="stats-scenario-row"><span class="stats-scenario-icon" aria-hidden="true">${scenarioIcons[item.key]}</span><div><span>${item.shortLabel}</span><small>${item.hits} acerto${item.hits===1?"":"s"} em ${item.games} jogo${item.games===1?"":"s"}</small></div><div class="stats-scenario-track"><i style="width:${item.rate}%"></i></div><strong>${item.games?`${item.rate}%`:"—"}</strong></div>`).join("");
    const strongest=predictionProfile.strongestScenario;
    const scenarioSummary=predictionProfile.hasEnoughData&&strongest
      ? `Seu melhor cenário até aqui é <strong>${escapeHtml(strongest.label.toLowerCase())}</strong>, com ${strongest.rate}% de acertos.`
      : "A leitura por resultado ficará mais precisa após pelo menos três palpites avaliados.";
    profilePanel.innerHTML=`<div class="stats-profile-head"><div><span class="eyebrow">CENÁRIOS DE RESULTADO</span><h2>Onde você acerta mais</h2></div><span class="stats-profile-chip">${finished} avaliados</span></div><div class="stats-scenario-list">${scenarioRows}</div><p class="stats-profile-note">${scenarioSummary}</p>`;
  }

  const affinityPanel=$("statsTeamAffinity");
  if(affinityPanel){
    const best=predictionProfile.bestTeam;
    const challenge=predictionProfile.challengeTeam;
    const teamItem=(type,icon,title,item,empty)=>item?`<article class="stats-team-affinity-item ${type}"><span class="stats-team-affinity-icon" aria-hidden="true">${icon}</span><div><small>${title}</small><strong>${escapeHtml(teamDisplayName(item.name))}</strong><p>${item.points} ponto${item.points===1?"":"s"} em ${item.games} jogo${item.games===1?"":"s"} · ${item.hitRate}% com pontos</p></div></article>`:`<article class="stats-team-affinity-item is-empty"><span class="stats-team-affinity-icon" aria-hidden="true">${icon}</span><div><small>${title}</small><strong>Em formação</strong><p>${empty}</p></div></article>`;
    affinityPanel.innerHTML=`<div class="stats-profile-head"><div><span class="eyebrow">AFINIDADE COM CLUBES</span><h2>Times no seu radar</h2></div><span class="stats-profile-chip">mín. 2 jogos</span></div><div class="stats-team-affinity-list">${teamItem("best","⭐","MAIS PONTOS",best,"Os resultados indicarão os clubes em que você mais pontua.")}${teamItem("challenge","🧩","MAIOR DESAFIO",challenge,"Ainda não há erros suficientes para identificar um desafio recorrente.")}</div><p class="stats-profile-note">A análise considera os dois clubes de cada partida e não interfere na pontuação oficial.</p>`;
  }


  renderStatsRecords(dashboardModel,finished);
  renderStatsMedals(dashboardModel);
  renderStatsExecutive(dashboardModel);

  const rankingHistoryPanel=$("statsRankingHistory");
  if(rankingHistoryPanel){
    const history=rankingHistory.selectedSeries;
    const summary=rankingHistory.summary;
    const maxParticipants=Math.max(1,summary.participantCount);
    const chartRows=history.map((item,index)=>{
      const previous=index?history[index-1]:null;
      const movement=previous?previous.position-item.position:0;
      const movementLabel=!previous?"início":movement>0?`↑ ${movement}`:movement<0?`↓ ${Math.abs(movement)}`:"→";
      const movementClass=!previous||movement===0?"stable":movement>0?"up":"down";
      const positionPercent=maxParticipants===1?50:((maxParticipants-item.position)/(maxParticipants-1))*100;
      return `<div class="ranking-history-point ${movementClass}"><span>R${item.round}</span><div class="ranking-history-axis"><i style="left:${Math.max(0,Math.min(100,positionPercent))}%" aria-hidden="true"></i></div><strong>${item.position}º</strong><small>${item.points} pts</small><em>${movementLabel}</em></div>`;
    }).reverse().join("");
    const movementText=summary.biggestClimb?`R${summary.biggestClimb.round} · +${summary.biggestClimb.places}`:"—";
    const dropText=summary.biggestDrop?`R${summary.biggestDrop.round} · -${summary.biggestDrop.places}`:"—";
    rankingHistoryPanel.innerHTML=history.length?`
      <div class="stats-ranking-history-head"><div><span class="eyebrow">HISTÓRICO DO RANKING</span><h2>Sua trajetória no bolão</h2><p>Posição acumulada após cada rodada encerrada.</p></div><span class="stats-profile-chip">${summary.completedRounds} rodada${summary.completedRounds===1?'':'s'}</span></div>
      <div class="ranking-history-summary">
        <article><span>Melhor posição</span><strong>${summary.bestPosition}º</strong><small>ao longo do campeonato</small></article>
        <article><span>Pior posição</span><strong>${summary.worstPosition}º</strong><small>ao longo do campeonato</small></article>
        <article><span>Maior subida</span><strong>${movementText}</strong><small>${summary.biggestClimb?`${summary.biggestClimb.from}º → ${summary.biggestClimb.to}º`:'sem variação positiva'}</small></article>
        <article><span>Maior queda</span><strong>${dropText}</strong><small>${summary.biggestDrop?`${summary.biggestDrop.from}º → ${summary.biggestDrop.to}º`:'sem variação negativa'}</small></article>
      </div>
      <div class="ranking-history-layout">
        <div class="ranking-history-chart" aria-label="Evolução da posição por rodada">${chartRows}</div>
        <div class="ranking-history-action"><span class="eyebrow">RANKING</span><strong>Veja a classificação completa</strong><p>Confira sua posição e o desempenho de todos os participantes.</p><button type="button" class="primary" data-stats-action="ranking">Ver classificação completa</button></div>
      </div>`:'<div class="stats-empty-state"><span aria-hidden="true">🏆</span><strong>Histórico do ranking em formação</strong><p>As posições por rodada aparecerão quando houver resultados oficiais e palpites pontuáveis.</p></div>';
  }

  const top=Math.max(1,...rounds.map(item=>item.points));
  const liveRound=currentRoundNumber();
  const extraHighlightsAccess=$("statsLiveRoundHighlights");
  if(extraHighlightsAccess){
    const available=[liveRound,...pendingEarlierRounds()].filter((round,index,all)=>all.indexOf(round)===index && roundHighlightsAvailable(round) && !rounds.some(item=>Number(item.round)===round));
    extraHighlightsAccess.innerHTML=available.map(round=>`<button type="button" class="secondary" data-stats-round-highlights="${round}">Ver Destaques da Rodada ${round}${round===liveRound?" em andamento":" (jogos pendentes)"}</button>`).join("");
  }
  const biggestEvolution=rounds.reduce((best,item,index)=>{
    if(!index) return best;
    const previous=rounds[index-1];
    const gain=Number(item.points||0)-Number(previous.points||0);
    return !best||gain>best.gain?{from:previous.round,to:item.round,gain}:best;
  },null);
  if($("bestRoundBadge")) $("bestRoundBadge").textContent=bestRound?`Melhor rodada: R${bestRound.round} · ${bestRound.points} pts`:"Melhor rodada: —";
  if($("statsEvolutionHighlight")) $("statsEvolutionHighlight").textContent=biggestEvolution&&biggestEvolution.gain>0?`Maior evolução: +${biggestEvolution.gain} pts · R${biggestEvolution.from} → R${biggestEvolution.to}`:"Maior evolução: —";
  if($("roundHistory")) $("roundHistory").innerHTML=rounds.length?rounds.map((data,index)=>{
    const previous=index?rounds[index-1]:null;
    const change=!previous?null:data.average-previous.average;
    const changeLabel=change===null?"Sem comparação anterior":Math.abs(change)<.05?"→ Média estável":change>0?`↑ +${change.toFixed(1).replace(".",",")} pts/jogo`:`↓ −${Math.abs(change).toFixed(1).replace(".",",")} pts/jogo`;
    const changeClass=change===null||Math.abs(change)<.05?"stable":change>0?"up":"down";
    return `<button type="button" class="round-history-item ${bestRound&&data.round===bestRound.round?'best':''}" data-stats-round-highlights="${data.round}" aria-label="Ver Destaques da Rodada ${data.round}"><span>R${data.round}</span><div class="history-track"><div style="width:${data.points/top*100}%"></div></div><strong>${data.points} pts</strong><small>${data.hits}/${data.games} acertos · ${data.average.toFixed(1)} pts/jogo</small><em class="round-change ${changeClass}">${changeLabel}</em><span class="round-history-chevron" aria-hidden="true">›</span></button>`;
  }).reverse().join(""):'<div class="stats-empty-state"><span aria-hidden="true">📈</span><strong>Sem evolução por rodada ainda</strong><p>O gráfico será exibido após os primeiros jogos finalizados com palpite.</p></div>';
}

function standingsZone(position, totalTeams){
  if(position <= 4) return "libertadores";
  if(position <= 6) return "prelibertadores";
  if(position <= 12) return "sulamericana";
  if(position > Math.max(0, totalTeams - 4)) return "relegation";
  return "";
}

function standingsZoneLabel(zone){
  return ({libertadores:"Libertadores",prelibertadores:"Pré-Libertadores",sulamericana:"Sul-Americana",relegation:"Rebaixamento"})[zone] || "Meio da tabela";
}

function campaignClubs(){
  const clubs=new Map(availableTeams().map(team=>[team.key,team]));
  for(const row of state.standings?.table||[]){
    const key=normalizeTeamKey(row.team);
    if(!clubs.has(key)) clubs.set(key,{key,name:row.team,logo:row.crest||""});
  }
  return [...clubs.values()].sort((a,b)=>teamDisplayName(a.name).localeCompare(teamDisplayName(b.name),"pt-BR"));
}

function renderTeamCampaign(){
  const team=campaignClubs().find(item=>item.key===$("teamCampaignSelect").value);
  if(!team) return;
  const favorite=campaignClubs().find(club=>club.key===normalizeTeamKey(state.participant?.time_favorito||""));
  const shortcut=$("teamCampaignFavorite");
  shortcut.hidden=!favorite||favorite.key===team.key;
  if(favorite){
    shortcut.innerHTML=teamLogo(favorite.logo,teamDisplayName(favorite.name));
    shortcut.title="Ver campanha do favorito: "+teamDisplayName(favorite.name);
    shortcut.setAttribute("aria-label",shortcut.title);
    shortcut.dataset.club=favorite.key;
  }
  const official=(state.standings?.table||[]).find(row=>normalizeTeamKey(row.team)===team.key)||null;
  const model=buildTeamCampaign({team,games:state.games,official,normalizeTeamKey,isScorableGame,gameStatusDisplay,hasValidScore});
  const data=official||model.calculated;
  const name=teamDisplayName(team.name);
  $("teamCampaignTitle").textContent=`Campanha do ${name}`;
  $("teamCampaignSummary").textContent=isPreseasonStandings(state.standings)?PRESEASON_STANDINGS_LABEL:official?"Resumo da classificação oficial · acumulado calculado pelos resultados disponíveis":"Classificação oficial indisponível · resumo calculado pelos resultados disponíveis";
  $("teamCampaignOverview").innerHTML=`<div class="team-campaign-club">${teamLogo(team.logo||official?.crest,name)}<strong>${escapeHtml(name)}</strong></div><div class="team-campaign-metrics">${[[official?.position==null?"—":official.position+"º","Posição"],[data.points,"Pontos"],[data.playedGames,"Jogos"],[data.won,"Vitórias"],[data.draw,"Empates"],[data.lost,"Derrotas"]].map(([value,label])=>`<div><strong>${escapeHtml(value??"—")}</strong><span>${label}</span></div>`).join("")}</div>${model.difference!=null&&model.difference!==0?`<p class="team-campaign-notice">Os resultados disponíveis somam ${model.calculated.points} pontos; a classificação oficial informa ${official.points}. Pode haver resultados ausentes ou ajustes oficiais.</p>`:""}`;
  const current=currentRoundNumber();
  $("teamCampaignSelect").innerHTML=teamLogo(team.logo||official?.crest,name)+"<span>"+escapeHtml(name)+'</span><span aria-hidden="true">⌄</span>';
  const positions=new Map(favoriteTeamPositionHistory(team,model.rounds.filter(item=>item.round<=current&&item.fixtures.some(match=>match.points!=null)).map(item=>item.round)).map(item=>[item.round,item.position]));
  const rows=model.rounds.filter(item=>item.round<=current).reverse().map(item=>{
    const fixtures=item.fixtures.length?item.fixtures:[null];
    return fixtures.map(match=>{
      const position=match?.points!=null?positions.get(item.round):null;
      const trend=campaignPositionTrend(position,positions.get(item.round-1),item.round);
      const trendHtml=trend?`<span class="campaign-trend is-${trend.tone}" role="img" aria-label="${trend.label}" title="${trend.label}">${trend.arrow}</span>`:"";
      const opponent=match?teamDisplayName(match.opponent):"Partida não disponível";
      const logo=match?.opponentLogo||findTeam(match?.opponent)?.logo||"";
      const date=match?.inicio?new Date(match.inicio).toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"}):"A definir";
      return `<div class="team-campaign-round${item.round===current?" is-current":""}" data-campaign-round="${item.round}" role="row"><span role="cell" class="team-campaign-round-number">${item.round}</span><span role="cell" class="team-campaign-opponent" title="${escapeHtml(opponent)}">${match?teamLogo(logo,opponent):""}<span>${escapeHtml(opponent)}</span></span><span role="cell" title="${match?.venue||"Mando indisponível"}">${match?match.venue==="Casa"?"M":"V":"—"}</span><span role="cell" class="team-campaign-date" title="${match?.inicio?escapeHtml(formatDate(match.inicio)):"Data a definir"}">${date}</span><span role="cell" class="team-campaign-position" title="Posição calculada pelos resultados disponíveis até esta rodada">${position?position+"º":"—"}${trendHtml}</span><strong role="cell">${match?.score||"—"}</strong><span role="cell" class="team-campaign-game-points" title="Pontos da partida">${match?.points??"—"}</span><span role="cell" title="Pontos acumulados até a rodada">${item.accumulated}</span></div>`;
    }).join("");
  }).join("");
  $("teamCampaignRounds").innerHTML='<div class="team-campaign-table" role="table" aria-label="Campanha por rodada"><div class="team-campaign-table-heading" role="row"><span role="columnheader">R</span><span role="columnheader">Adversário</span><span role="columnheader" title="Mandante ou visitante">M/V</span><span role="columnheader">Data</span><span role="columnheader">Posição</span><span role="columnheader">Placar</span><span role="columnheader" title="Pontos da partida">Pts</span><span role="columnheader" title="Pontos acumulados">Acum.</span></div>'+rows+'</div>';
  requestAnimationFrame(()=>{
    const scroller=$("teamCampaignRounds"),row=scroller.querySelector('[data-campaign-round="'+current+'"]');
    if(row) scroller.scrollTop=row.offsetTop;
  });
}

function openTeamCampaign(teamName,trigger){
  const clubs=campaignClubs();
  teamCampaignReturnFocus=trigger||document.activeElement;
  $("teamCampaignOptions").innerHTML=clubs.map(team=>`<button type="button" role="option" data-campaign-club="${escapeHtml(team.key)}" aria-selected="false">${teamLogo(team.logo,teamDisplayName(team.name))}<span>${escapeHtml(teamDisplayName(team.name))}</span></button>`).join("");
  $("teamCampaignSelect").value=clubs.find(team=>team.key===normalizeTeamKey(teamName))?.key||clubs[0]?.key||"";
  setCampaignPickerOpen(false);
  renderTeamCampaign();
  $("teamCampaignModal").classList.remove("hidden");
  document.body.classList.add("modal-open");
  $("teamCampaignSelect").focus();
  if(!state.standings) loadStandings().then(()=>{if(!$("teamCampaignModal").classList.contains("hidden")) renderTeamCampaign();});
}

function setCampaignPickerOpen(open){
  $("teamCampaignOptions").hidden=!open;
  $("teamCampaignSelect").setAttribute("aria-expanded",String(open));
  if(open){
    const options=[...$("teamCampaignOptions").querySelectorAll("[data-campaign-club]")];
    options.forEach(option=>option.setAttribute("aria-selected",String(option.dataset.campaignClub===$("teamCampaignSelect").value)));
    (options.find(option=>option.dataset.campaignClub===$("teamCampaignSelect").value)||options[0])?.focus();
  }
}

function closeTeamCampaign(){
  setCampaignPickerOpen(false);
  $("teamCampaignModal").classList.add("hidden");
  document.body.classList.remove("modal-open");
  teamCampaignReturnFocus?.focus?.();
  teamCampaignReturnFocus=null;
}

function standingsFavoriteData(teamName){
  const favoriteKey=normalizeTeamKey(state.participant?.time_favorito || "");
  const rowKey=normalizeTeamKey(teamName);
  const isFavorite=Boolean(favoriteKey) && (rowKey===favoriteKey || rowKey.includes(favoriteKey) || favoriteKey.includes(rowKey));
  return {favoriteKey,rowKey,isFavorite,colors:TEAM_THEMES[favoriteKey] || ["#35dc83","#ffffff","#ffffff"]};
}


function standingsTeamExpandedContent(row){
  const displayName=teamDisplayName(row.team);
  const team=findTeam(row.team) || {name:row.team,key:normalizeTeamKey(row.team),logo:row.crest||""};
  const games=favoriteTeamGames(team);
  const recent=games.filter(isScorableGame).sort((a,b)=>Number(b.rodada)-Number(a.rodada)||new Date(b.inicio)-new Date(a.inicio)).slice(0,5).sort((a,b)=>Number(a.rodada)-Number(b.rodada)||new Date(a.inicio)-new Date(b.inicio));
  const form=recent.map(game=>({round:Number(game.rodada),result:favoriteTeamResult(game,team)})).filter(item=>item.result);
  const positions=favoriteTeamPositionHistory(team,form.map(item=>item.round));
  const byRound=new Map(positions.map(item=>[Number(item.round),item.position]));
  const historyContent=form.length?`<div class="standings-expanded-history"><span class="standings-expanded-label">Últimos jogos</span><div class="standings-history-grid">${form.map((item,index)=>{const pos=byRound.get(item.round);const prev=index?byRound.get(form[index-1].round):null;const arrow=!prev||!pos?'':pos<prev?'↗':pos>prev?'↘':'→';const cls=!arrow?'start':pos<prev?'up':pos>prev?'down':'flat';return `<span class="standings-history-item ${cls}"><small>${item.round}</small><b class="result-${item.result.toLowerCase()}">${item.result}</b><span>${pos?`${pos}º`:"—"}${arrow?`<i>${arrow}</i>`:""}</span></span>`;}).join("")}</div><small class="standings-history-caption">Rodada · resultado · posição</small></div>`:`<p class="standings-no-history">Ainda não há resultados concluídos para este clube.</p>`;
  const history=`<div class="standings-history-level">
    <button class="standings-history-toggle" type="button" aria-expanded="false">
      <span><b aria-hidden="true">⌄</b> Desempenho recente</span><small>Últimos 5 jogos</small>
    </button>
    <div class="standings-history-panel" hidden aria-hidden="true">${historyContent}</div>
  </div>`;
  return `<div class="standings-expanded-content">
    <div class="standings-card-stats">
      <span><small>PJ</small><strong>${row.playedGames}</strong></span><span><small>V</small><strong>${row.won}</strong></span><span><small>E</small><strong>${row.draw}</strong></span><span><small>D</small><strong>${row.lost}</strong></span><span><small>SG</small><strong class="${Number(row.goalDifference)>0?'positive':Number(row.goalDifference)<0?'negative':''}">${Number(row.goalDifference)>0?'+':''}${row.goalDifference}</strong></span>
    </div>
    <div class="standings-card-details">
      <span><small>Gols pró</small><strong>${row.goalsFor}</strong></span><span><small>Gols contra</small><strong>${row.goalsAgainst}</strong></span><span><small>Aproveitamento</small><strong>${row.playedGames?Math.round((Number(row.points)/(Number(row.playedGames)*3))*100):0}%</strong></span>
    </div>
    ${history}
    <button class="standings-team-games-action" type="button" data-standings-team-games="${escapeHtml(row.team)}">Ver campanha do ${escapeHtml(displayName)} <b aria-hidden="true">›</b></button>
  </div>`;
}

function standingsMatchSeason(result,year=state.seasonContext?.ano){
  return Boolean(result?.ok && result.provider==="api-football" && [2026,2027].includes(Number(result.season))
    && (year==null || Number(result.season)===Number(year)) && Array.isArray(result.table)
    && (result.availability!=="pending" || result.table.length===0));
}

function renderStandings(){
  if(!standingsMatchSeason(state.standings)){
    state.standings=null;
    show("standingsTableWrap",false);show("standingsMobileList",false);
    return;
  }
  const pending=state.standings.availability==="pending";
  $("standingsSeasonLabel").textContent=`SÉRIE A ${state.standings.season}`;
  show("standingsPending",pending);
  if(pending){
    $("standingsSubtitle").textContent=`Temporada ${state.standings.season}`;
    $("standingsPending").textContent=`Classificação ainda não disponível para ${state.standings.season}. Você pode continuar usando o app e consultar novamente mais tarde.`;
    show("standingsLoading",false);show("standingsError",false);
    show("standingsTableWrap",false);show("standingsMobileList",false);
    $("standingsBody").innerHTML="";$("standingsMobileList").innerHTML="";
    renderHomeFavoriteTeam();
    return;
  }
  const table = state.standings?.table || [];
  const totalTeams = table.length;
  const mobileCards=[];
  $("standingsBody").innerHTML = table.map(row => {
    const displayName=teamDisplayName(row.team);
    const zone = standingsZone(Number(row.position), totalTeams);
    const crest = row.crest
      ? `<img src="${escapeHtml(row.crest)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
      : `<span>${initials(displayName).slice(0,2)}</span>`;
    const goalDiff = Number(row.goalDifference || 0);
    const favorite=standingsFavoriteData(row.team);
    const favoriteStyle=favorite.isFavorite?` style="--favorite-primary:${favorite.colors[0]};--favorite-secondary:${favorite.colors[1]};--favorite-text:${favorite.colors[2]}"`:"";
    mobileCards.push(`<article class="standings-mobile-card zone-${zone} ${favorite.isFavorite?"is-favorite-standing":""}" data-team-key="${escapeHtml(favorite.rowKey)}"${favoriteStyle}>
      <button class="standings-card-summary" type="button" aria-expanded="false">
        <span class="standings-mobile-position">${row.position}º</span>
        <span class="standings-mobile-team"><span class="standings-crest">${crest}</span><span><strong>${escapeHtml(displayName)}${favorite.isFavorite?'<span class="favorite-mini-heart" aria-label="Time favorito">♥</span>':''}</strong><small>${standingsZoneLabel(zone)}</small></span></span>
        <span class="standings-mobile-points"><strong>${row.points}</strong><small>pts</small></span>
        <span class="standings-card-chevron" aria-hidden="true">⌄</span>
      </button>
      <div class="standings-card-expandable" hidden aria-hidden="true">${standingsTeamExpandedContent(row)}</div>
    </article>`);
    return `<tr class="standings-row zone-${zone} ${favorite.isFavorite?"is-favorite-standing":""}" data-team-key="${escapeHtml(favorite.rowKey)}">
      <td><strong>${row.position}º</strong></td>
      <td><div class="standings-team"><span class="standings-crest">${crest}</span><strong>${escapeHtml(displayName)}</strong></div></td>
      <td class="standings-points"><strong>${row.points}</strong></td><td>${row.playedGames}</td><td>${row.won}</td><td>${row.draw}</td><td>${row.lost}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td>
      <td class="${goalDiff > 0 ? "positive" : goalDiff < 0 ? "negative" : ""}">${goalDiff > 0 ? "+" : ""}${goalDiff}</td>
    </tr>`;
  }).join("");
  $("standingsMobileList").innerHTML=mobileCards.join("");

  const preseason=isPreseasonStandings(state.standings);
  const matchday = state.standings?.currentMatchday;
  const updated = state.standings?.updatedAt ? new Date(state.standings.updatedAt).toLocaleString("pt-BR", {day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}) : "";
  $("standingsSubtitle").textContent = `${preseason?PRESEASON_STANDINGS_LABEL:matchday ? `Após a ${matchday}ª rodada` : "Tabela oficial"}${updated ? ` • atualizada em ${updated}` : ""}`;
  show("standingsLoading", false); show("standingsError", false); show("standingsTableWrap", true); show("standingsMobileList",true);
  renderHomeFavoriteTeam();
}


const STANDINGS_REFRESH_INTERVAL=60*60*1000;
let standingsLastAttemptAt=null;
let standingsLoadInFlight=false;

async function refreshStandingsIfVisible(){
  if(!state.user || document.hidden || $("standingsTab")?.classList.contains("hidden") || !$("standingsTab")) return;
  if(standingsLastAttemptAt!==null && Date.now()-standingsLastAttemptAt<STANDINGS_REFRESH_INTERVAL) return;
  await loadStandings();
}

async function loadStandings(force=false){
  if(standingsLoadInFlight) return;
  if(state.standings && !standingsMatchSeason(state.standings)) state.standings=null;
  if(state.seasonContext?.ano) $("standingsSeasonLabel").textContent=`SÉRIE A ${state.seasonContext.ano}`;
  if(state.standings && !force && standingsLastAttemptAt!==null && Date.now()-standingsLastAttemptAt<STANDINGS_REFRESH_INTERVAL){
    renderStandings();
    return;
  }

  standingsLoadInFlight=true;
  standingsLastAttemptAt=Date.now();
  const hasPrevious=Boolean(state.standings);
  const button = $("refreshStandingsBtn");
  if(button){ button.disabled = true; button.textContent = "Buscando…"; }
  show("standingsLoading", !hasPrevious || state.standings?.availability==="pending");
  show("standingsPending",false);
  show("standingsError", false);
  if(!hasPrevious){
    show("standingsTableWrap", false); show("standingsMobileList", false);
    $("standingsBody").innerHTML="";$("standingsMobileList").innerHTML="";
    $("standingsSubtitle").textContent=state.seasonContext?.ano?`Temporada ${state.seasonContext.ano}`:"Classificação oficial";
  }

  try{
    const response = await fetch("/.netlify/functions/classificacao-brasileirao", {
      headers: { Accept: "application/json" },
      cache: force ? "reload" : "default"
    });
    const result = await response.json();
    if(!response.ok || !standingsMatchSeason(result)) throw new Error("Não foi possível carregar a classificação desta temporada. Tente novamente.");
    state.standings = result;
    renderStandings();
    if(!$("homeV2Tab")?.classList.contains("hidden")) renderHomeV2();
  }catch(err){
    const keptPrevious=standingsMatchSeason(state.standings) && state.standings.availability!=="pending";
    if(!keptPrevious){state.standings=null;show("standingsTableWrap",false);show("standingsMobileList",false);}
    $("standingsError").textContent = `${err.message || "Não foi possível carregar a classificação."}${keptPrevious?" A última tabela carregada foi mantida.":""}`;
    show("standingsLoading", false);
    show("standingsError", true);
  }finally{
    standingsLoadInFlight=false;
    if(button){ button.disabled = false; button.textContent = "Buscar classificação oficial"; }
  }
}


function isAdminUser(){
  const email=String(state.user?.email||"").toLowerCase();
  const dynamic=state.authorizedParticipants?.find(item=>String(item.email||"").toLowerCase()===email);
  return Boolean(email) && isAdministrator(dynamic || state.membership);
}

function adminCurrentRound(){
  const round=currentRoundNumber();
  const games=state.games.filter(game=>Number(game.rodada)===Number(round));
  return {round,games};
}

function pickTimestamp(pick){
  const value=pick?.updated_at || pick?.atualizado_em || pick?.created_at || pick?.criado_em;
  const time=value ? new Date(value).getTime() : 0;
  return Number.isFinite(time) ? time : 0;
}

function formatRemaining(ms){
  if(ms<=0) return "encerrado";
  const totalMinutes=Math.max(1,Math.ceil(ms/60000));
  const days=Math.floor(totalMinutes/1440);
  const hours=Math.floor((totalMinutes%1440)/60);
  const minutes=totalMinutes%60;
  if(days) return `${days}d ${hours}h`;
  if(hours) return `${hours}h ${minutes}min`;
  return `${minutes}min`;
}

const adminDetailStates=new WeakMap();
let adminReadingRevision=0;

function adminDetailKey(detail,index){
  return detail.dataset.adminDetail || detail.id || `${detail.querySelector("summary")?.textContent.trim() || "detalhe"}:${index}`;
}

function setAdminContent(container,html){
  if(!container) return;
  const previous=adminDetailStates.get(container) || new Map();
  [...container.querySelectorAll("details")].forEach((detail,index)=>previous.set(adminDetailKey(detail,index),detail.open));
  const active=document.activeElement;
  const hadFocus=active && container.contains(active);
  const focusedDetail=hadFocus && active.tagName==="SUMMARY"?active.closest("details"):null;
  const focusedDetailKey=focusedDetail?adminDetailKey(focusedDetail,[...container.querySelectorAll("details")].indexOf(focusedDetail)):null;
  const identity=hadFocus?[...active.attributes].filter(item=>item.name==="id" || item.name.startsWith("data-")).map(item=>[item.name,item.value]):[];
  container.innerHTML=html;
  container.dataset.adminLoaded="true";
  [...container.querySelectorAll("details")].forEach((detail,index)=>{
    const key=adminDetailKey(detail,index);
    if(previous.has(key)) detail.open=previous.get(key);
  });
  adminDetailStates.set(container,previous);
  if(focusedDetailKey && document.activeElement===document.body){
    [...container.querySelectorAll("details")].find((detail,index)=>adminDetailKey(detail,index)===focusedDetailKey)?.querySelector("summary")?.focus({preventScroll:true});
  }else if(hadFocus && identity.length && document.activeElement===document.body){
    const replacement=[...container.querySelectorAll(active.tagName)].find(item=>identity.every(([name,value])=>item.getAttribute(name)===value));
    replacement?.focus({preventScroll:true});
  }
}

function captureAdminReadingPosition(){
  if($("adminTab")?.classList.contains("hidden")) return null;
  for(const area of document.querySelectorAll("[data-admin-group]:not(.hidden)")){
    const anchor=[...area.querySelectorAll("h2,h3,summary,[data-admin-participant-detail],.admin-member-copy strong")].find(item=>{
      const rect=item.getBoundingClientRect();
      return rect.height>0 && rect.top>=0 && rect.top<window.innerHeight;
    });
    if(anchor) return {area:area.dataset.adminGroup,text:anchor.textContent,tag:anchor.tagName,top:anchor.getBoundingClientRect().top,revision:adminReadingRevision};
  }
  return null;
}

function restoreAdminReadingPosition(reading){
  if(!reading || reading.revision!==adminReadingRevision || $("adminTab")?.classList.contains("hidden")) return;
  const area=[...document.querySelectorAll("[data-admin-group]:not(.hidden)")].find(group=>group.dataset.adminGroup===reading.area);
  if(!area) return;
  const anchor=[...area.querySelectorAll(reading.tag)].find(item=>item.textContent===reading.text && item.getClientRects().length);
  if(anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-reading.top,behavior:"instant"});
}

function renderAdminSystemSignals(){
  const signals=[
    {value:state.adminDiagnosticSummary,target:"adminDiagnosticCard",name:"Diagnóstico"},
    {value:state.adminAuditSignal,target:"adminAuditCard",name:"Integridade"},
    {value:state.adminRecoverySignal,target:"adminRecoveryCard",name:"Recuperação"}
  ];
  const alerts=signals.filter(item=>item.value?.warning);
  const box=$("adminSystemSignals"),badge=$("adminNavSystemBadge");
  if(box) box.innerHTML=alerts.map(item=>`<button type="button" data-admin-target="${item.target}">⚠ ${item.name}: ${escapeHtml(item.value.label)}</button>`).join("");
  if(badge){
    badge.textContent=String(alerts.length);
    badge.classList.toggle("hidden",alerts.length===0);
    badge.setAttribute("aria-label",`${alerts.length} verificação(ões) do sistema requerem atenção`);
  }
}

function buildAdminSnapshot(){
  const {round,games}=adminCurrentRound();
  const participantEntries=(state.participants||[]).map(profile=>({email:String(profile.email||"").toLowerCase(),name:profile.nome,userId:profile.user_id}));
  const gameIds=new Set(games.map(game=>Number(game.id_jogo)));

  // A view administrativa informa somente a existência do palpite, nunca o placar.
  // A identificação usa user_id como chave principal e o nome apenas como compatibilidade.
  // Se a view ainda não existir, os palpites do próprio administrador continuam disponíveis.
  const ownFallback=state.ownPicks.map(pick=>({
    ...pick,
    user_id:pick.user_id||state.user?.id,
    usuario:pick.usuario||state.participant?.nome||participantDirectory()?.[state.user?.email?.toLowerCase()]
  }));
  const progressSource=state.adminPickProgress.length
    ? [...state.adminPickProgress, ...ownFallback]
    : [...state.publicPicks, ...ownFallback];

  const deduplicated=new Map();
  for(const pick of progressSource){
    const gameId=Number(pick.id_jogo);
    if(!gameIds.has(gameId)) continue;
    const identity=pick.user_id ? `id:${pick.user_id}` : `nome:${String(pick.usuario||"").trim().toLowerCase()}`;
    const key=`${identity}::${gameId}`;
    const current=deduplicated.get(key);
    if(!current || pickTimestamp(pick)>pickTimestamp(current)) deduplicated.set(key,pick);
  }
  const picks=[...deduplicated.values()];
  const expected=games.length;

  const participants=participantEntries.map(entry=>{
    const profile=state.participants.find(item=>
      String(item.email||"").toLowerCase()===entry.email ||
      String(item.nome||"").trim().toLowerCase()===String(entry.name).trim().toLowerCase()
    );
    const participantPicks=picks.filter(pick=>{
      if(profile?.user_id && pick.user_id) return String(pick.user_id)===String(profile.user_id);
      if(entry.email===String(state.user?.email||"").toLowerCase() && pick.user_id) return String(pick.user_id)===String(state.user?.id);
      return String(pick.usuario||"").trim().toLowerCase()===String(entry.name).trim().toLowerCase();
    });
    const uniqueGames=new Set(participantPicks.map(pick=>Number(pick.id_jogo)));
    const lastUpdate=Math.max(0,...participantPicks.map(pickTimestamp));
    return {name:entry.name,email:entry.email,userId:profile?.user_id||null,count:uniqueGames.size,total:expected,lastUpdate,pickedGameIds:[...uniqueGames],status:uniqueGames.size===0?"not-started":uniqueGames.size>=expected&&expected>0?"complete":"in-progress"};
  });
  const completed=participants.filter(item=>item.status==="complete");
  const pending=participants.filter(item=>item.status!=="complete");
  const openGames=games.filter(game=>!locked(game) && !isFinished(game));
  const openGameIds=new Set(openGames.map(game=>Number(game.id_jogo)));
  const actionablePending=participants.filter(item=>[...openGameIds].some(id=>!item.pickedGameIds.includes(id)));
  const closeTimes=openGames.map(game=>new Date(game.inicio).getTime()-CONFIG.lockMinutesBefore*60000).filter(Number.isFinite).sort((a,b)=>a-b);
  const closeAt=closeTimes[0]||null;
  const now=Date.now();
  const roundFinished=games.length>0 && games.every(isFinished);
  const roundClosed=games.length>0 && games.every(game=>locked(game));
  return {round,games,participants,completed,pending,openGames,actionablePending,closeAt,remaining:closeAt?closeAt-now:null,roundFinished,roundClosed,updatedAt:now,progressAvailable:state.adminProgressAvailable!==false};
}

function adminState(snapshot){
  if(snapshot.progressAvailable===false) return {key:"error",label:"Progresso indisponível",title:"Não foi possível confirmar os palpites da rodada.",description:"Atualize a ADM antes de conferir pendências ou preparar lembretes.",action:"refresh"};
  const pending=snapshot.actionablePending;
  if(!snapshot.games.length) return {key:"error",label:"Sem jogos",title:"Não há jogos cadastrados para a rodada atual.",description:"Verifique a sincronização dos jogos.",action:"refresh"};
  if(snapshot.roundFinished) return {key:"finished",label:"Ranking atualizado",title:"A rodada foi finalizada.",description:"Os resultados já podem ser consultados no ranking.",action:"ranking"};
  if(snapshot.roundClosed) return {key:"closed",label:"Rodada encerrada",title:"Os palpites desta rodada estão bloqueados.",description:"Aguardando a conclusão e os resultados oficiais dos jogos.",action:"games"};
  if(!pending.length) return {key:"ready",label:"Tudo pronto",title:"Todos os jogos ainda abertos têm palpites registrados.",description:`${snapshot.participants.length} participantes verificados para os jogos abertos.`,action:"participants"};
  const remaining=snapshot.remaining ?? Infinity;
  if(remaining<=2*3600000) return {key:"urgent",label:"Urgente",title:`${pending.length===1?pending[0].name:`${pending.length} participantes`} ainda ${pending.length===1?"não concluiu":"não concluíram"} os jogos abertos.`,description:`Faltam ${formatRemaining(remaining)} para o próximo fechamento.`,action:"reminder"};
  if(remaining<=6*3600000) return {key:"near",label:"Prazo próximo",title:`Ainda ${pending.length===1?"falta 1 participante":`faltam ${pending.length} participantes`} nos jogos abertos.`,description:`O próximo jogo fecha em ${formatRemaining(remaining)}.`,action:"reminder"};
  return {key:"attention",label:"Atenção",title:`Ainda ${pending.length===1?"falta 1 participante":`faltam ${pending.length} participantes`} nos jogos abertos.`,description:snapshot.closeAt?`Próximo fechamento em ${formatRemaining(remaining)}.`:"Há palpites pendentes nos jogos abertos.",action:"reminder"};
}

function sortAdminPendingParticipants(participants,mode="name"){
  return [...participants].sort((a,b)=>{
    if(mode==="recent" || mode==="oldest"){
      const left=Number.isFinite(a.lastUpdate) && a.lastUpdate>0?a.lastUpdate:0;
      const right=Number.isFinite(b.lastUpdate) && b.lastUpdate>0?b.lastUpdate:0;
      if(Boolean(left)!==Boolean(right)) return left?-1:1;
      if(left!==right) return mode==="recent"?right-left:left-right;
    }
    return String(a.name||"").localeCompare(String(b.name||""),"pt-BR",{sensitivity:"base"});
  });
}

function renderAdminControlCenter(snapshot=state.adminSnapshot || buildAdminSnapshot()){
  if(!isAdminUser() || !$("adminControlCenter")) return;
  const progressAvailable=snapshot.progressAvailable!==false;
  const completed=snapshot.participants.length-snapshot.actionablePending.length;
  const totalParticipants=snapshot.participants.length;
  const pending=snapshot.actionablePending.length;
  const finished=snapshot.games.filter(isFinished).length;
  const totalGames=snapshot.games.length;
  const live=snapshot.games.filter(game=>adminGamePhase(game)==="live").length;
  const active=(state.authorizedParticipants||[]).filter(item=>item.ativo!==false).length || totalParticipants;
  $("adminControlPicks").textContent=progressAvailable?`${completed}/${totalParticipants || 0} em dia`:"Indisponível";
  $("adminControlPicksHint").textContent=progressAvailable?(pending?`${pending} pendente${pending===1?"":"s"}`:"Nenhuma pendência"):"Atualize a ADM";
  $("adminControlGames").textContent=`${finished}/${totalGames || 0} encerrados`;
  $("adminControlGamesHint").textContent=live?`${live} jogo${live===1?"":"s"} ao vivo`:snapshot.roundFinished?"Rodada concluída":`Rodada ${snapshot.round}`;
  $("adminControlParticipants").textContent=`${active} ativo${active===1?"":"s"}`;
  $("adminControlParticipantsHint").textContent=`${(state.authorizedParticipants||[]).filter(item=>item.administrador).length || 1} administrador${((state.authorizedParticipants||[]).filter(item=>item.administrador).length || 1)===1?"":"es"}`;
  const diagnostic=state.adminDiagnosticSummary;
  const health=$("adminControlHealth"), healthHint=$("adminControlHealthHint"), badge=$("adminControlCenterBadge");
  if(diagnostic){
    health.textContent=diagnostic.label;
    healthHint.textContent=`Autoteste ${diagnostic.score}/100`;
    badge.textContent=`Diagnóstico: ${diagnostic.label.toLowerCase()}`;
    badge.className=`admin-control-center-badge ${diagnostic.score>=90 && diagnostic.label==="Saudável"?"is-ok":diagnostic.score>=70?"is-warning":"is-error"}`;
  }else{
    health.textContent="Verificando"; healthHint.textContent="API, banco e cache";
    badge.textContent=pending?`${pending} pendência${pending===1?"":"s"} na liga`:"Diagnóstico em verificação";
    badge.className=`admin-control-center-badge ${pending?"is-warning":"is-checking"}`;
  }
  if(!progressAvailable){badge.textContent="Progresso indisponível";badge.className="admin-control-center-badge is-warning";}
  $("adminControlDeadline").textContent=snapshot.closeAt?`${formatRemaining(snapshot.closeAt-Date.now())} · ${formatDate(snapshot.closeAt)}`:snapshot.roundClosed||snapshot.roundFinished?"Palpites encerrados":"Sem fechamento previsto";
  const view=adminState(snapshot);
  $("adminControlCenterSummary").textContent=view.title;
  $("adminControlUpdatedAt").textContent=`Atualizado às ${new Date(snapshot.updatedAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}`;
  const action=$("adminControlPrimaryAction");
  action.textContent=!progressAvailable?"Verificar progresso":pending?`Ver ${pending} pendência${pending===1?"":"s"}`:"Ver situação da rodada";
  action.dataset.adminTarget=!progressAvailable||pending?"adminAttentionCard":"adminRoundCard";
}

function renderAdminAttention(){
  if(!isAdminUser()) return;
  const snapshot=buildAdminSnapshot();
  const progressAvailable=snapshot.progressAvailable!==false;
  state.adminSnapshot=snapshot;
  const view=adminState(snapshot);
  const card=$("adminAttentionCard");
  const wasCollapsed=card.classList.contains("is-collapsed");
  card.className=`card admin-attention-card state-${view.key}${wasCollapsed?" is-collapsed":""}`;
  $("adminAttentionBadge").textContent=view.label;
  $("adminRoundContext").textContent=`${activeLeagueName(state.activeLeague)} • Rodada ${snapshot.round} • ${snapshot.games.length} jogo${snapshot.games.length===1?"":"s"}`;

  const completedCount=snapshot.participants.length-snapshot.actionablePending.length;
  const participantSummary=progressAvailable?`<div class="admin-participant-summary ${snapshot.actionablePending.length?'has-pending':'is-complete'}"><span class="admin-participant-summary-label">Em dia nos jogos abertos</span><strong aria-label="${completedCount} de ${snapshot.participants.length} participantes em dia">${completedCount}<small>/${snapshot.participants.length}</small></strong></div>`:"";
  const participantCard=item=>{
    const pct=item.total?Math.min(100,Math.round(item.count/item.total*100)):0;
    const isComplete=!snapshot.actionablePending.includes(item);
    const remaining=snapshot.openGames.filter(game=>!item.pickedGameIds.includes(Number(game.id_jogo))).length;
    const status=isComplete?"Em dia nos jogos abertos":`${remaining} por palpitar`;
    const icon=isComplete?"✅":item.status==="not-started"?"🔴":"🟡";
    const updated=item.lastUpdate?new Date(item.lastUpdate).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"Sem registro";
    const participant=resolveAttentionWhatsAppParticipant(item,state.authorizedParticipants);
    const communication=(state.adminCommunicationStatus?.participants||[]).find(entry=>String(entry.participantId)===String(participant?.id));
    const pushUser=state.participants.find(entry=>normalizeParticipantEmail(entry.email)===normalizeParticipantEmail(item.email));
    const pushEnabled=!isComplete && Number(communication?.activeDevices)>0 && Boolean(pushUser?.user_id);
    const pushTitle=isComplete?"Participante sem palpites pendentes":pushEnabled?"Enviar notificação individual":"Participante sem notificações ativas";
    const pushButton=`<button type="button" class="secondary admin-attention-push" data-attention-push-user="${escapeHtml(pushUser?.user_id||"")}" ${pushEnabled?"":"disabled"} title="${pushTitle}" aria-label="${pushTitle}">🔔 <span>Notificação</span></button>`;
    return `<article class="admin-pending-person status-${item.status}"><button class="admin-pending-detail" type="button" data-admin-participant-detail="${escapeHtml(item.email)}" aria-label="Ver detalhes dos palpites de ${escapeHtml(item.name)}"><div class="admin-person-row"><strong>${icon} ${escapeHtml(item.name)}</strong><span>${item.count}/${item.total}</span></div><div class="admin-progress-track"><i style="width:${pct}%"></i></div><small class="admin-pending-meta"><span>${status}</span><span> · ${item.lastUpdate?`Atualizado ${updated}`:updated}</span></small></button><div class="admin-pending-actions">${adminWhatsAppButton(participant,"admin-attention-whatsapp")}${pushButton}<button class="admin-person-detail-hint" type="button" data-admin-participant-detail="${escapeHtml(item.email)}" aria-label="Ver jogos e palpites de ${escapeHtml(item.name)}">Ver jogos <span aria-hidden="true">›</span></button></div></article>`;
  };
  const showComplete=progressAvailable && (adminPendingFilter==="all" || adminPendingFilter==="complete");
  const showPending=progressAvailable && (adminPendingFilter==="all" || adminPendingFilter==="pending");
  const inTime=progressAvailable?sortAdminPendingParticipants(snapshot.participants.filter(item=>!snapshot.actionablePending.includes(item)),adminPendingSort):[];
  const pendingParticipants=progressAvailable?sortAdminPendingParticipants(snapshot.actionablePending,adminPendingSort):[];
  const completedHtml=showComplete && inTime.length?`<section class="admin-progress-group admin-completed-group"><div class="admin-progress-group-title"><strong>🟢 Em dia nos jogos abertos</strong><span>${inTime.length}</span></div><div class="admin-pending-list">${inTime.map(participantCard).join("")}</div></section>`:"";
  const pendingHtml=showPending && pendingParticipants.length?`<section class="admin-progress-group admin-incomplete-group"><div class="admin-progress-group-title"><strong>🟡 Palpites ainda possíveis</strong><span>${pendingParticipants.length}</span></div><div class="admin-pending-list">${pendingParticipants.map(participantCard).join("")}</div></section>`:"";
  const emptyFilter=progressAvailable&&!completedHtml&&!pendingHtml?`<div class="admin-filter-empty">Nenhum participante neste filtro.</div>`:"";
  setAdminContent($("adminAttentionContent"),`<h3>${escapeHtml(view.title)}</h3><p>${escapeHtml(view.description)}</p>${participantSummary}<div class="admin-participant-groups">${pendingHtml}${completedHtml}${emptyFilter}</div>`);
  setAnimatedText("adminFilterAllCount",snapshot.participants.length);
  setAnimatedText("adminFilterPendingCount",progressAvailable?snapshot.actionablePending.length:"—");
  setAnimatedText("adminFilterCompleteCount",progressAvailable?inTime.length:"—");
  document.querySelectorAll("[data-admin-pending-filter]").forEach(filter=>{
    const active=filter.dataset.adminPendingFilter===adminPendingFilter;
    filter.classList.toggle("active",active);
    filter.setAttribute("aria-pressed",String(active));
  });
  const deadline=$("adminPickDeadline");
  if(deadline){
    const label=deadline.querySelector("strong");
    deadline.classList.remove("is-urgent","is-closed","is-ready");
    if(snapshot.roundFinished || snapshot.roundClosed){ label.textContent="Palpites encerrados"; deadline.classList.add("is-closed"); }
    else if(!snapshot.closeAt){ label.textContent="Sem horário disponível"; }
    else{
      label.textContent=`${formatRemaining(snapshot.closeAt-Date.now())} • ${new Date(snapshot.closeAt).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}`;
      if(snapshot.closeAt-Date.now()<=2*3600000) deadline.classList.add("is-urgent");
      else if(!snapshot.actionablePending.length) deadline.classList.add("is-ready");
    }
  }
  $("adminDataFreshness").textContent=progressAvailable?`Atualizado agora • ${new Date(snapshot.updatedAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}`:"Progresso indisponível. Recarregue o painel.";
  const button=$("adminAttentionAction");
  const actions={reminder:"📲 Enviar lembrete",ranking:"🏆 Ver Ranking Completo",games:"⚽ Ver jogos",participants:"👥 Ver participantes",refresh:"🔄 Recarregar dados"};
  button.textContent=actions[view.action]||"";
  button.dataset.action=view.action;
  show("adminAttentionAction",Boolean(actions[view.action]) && !(view.action==="participants"));
  show("adminPushReminderAction",progressAvailable && snapshot.actionablePending.length>0 && !snapshot.roundClosed && !snapshot.roundFinished);
  renderAdminQuickActions();
  renderAdminParticipants();
  renderAdminExecutiveDashboard();
  updateAdminExperience(snapshot);
  renderAdminControlCenter(snapshot);
}

function renderAdminQuickActions(){
  const button=document.querySelector('[data-admin-quick-action="share-round"] strong');
  if(button){ const summary=currentAdminRoundSummary(); button.textContent=summary.available?`Compartilhar resumo · Rodada ${summary.round}`:"Compartilhar resumo da rodada"; }
}

function membershipStatusLabel(item){
  const status=item.status || (item.ativo===false?"inactive":"approved");
  if(status==="pending") return "⏳ Aguardando aprovação";
  if(status==="rejected") return "🚫 Solicitação recusada";
  if(status==="inactive" || item.ativo===false) return "🔒 Acesso desativado";
  return item.administrador?"👑 Administrador":"✅ Participante ativo";
}

function setAdminParticipantsFeedback(text,type="info"){
  const feedback=$("adminParticipantsFeedback");
  if(!feedback) return;
  feedback.textContent=text||"";
  feedback.classList.toggle("hidden",!text);
  feedback.classList.toggle("is-error",type==="error");
  feedback.classList.toggle("is-success",type==="success");
  feedback.classList.toggle("is-info",type==="info");
}

function participantLimitReached(){
  const active=(state.authorizedParticipants||[]).filter(item=>(!item.status || item.status==="approved") && item.ativo!==false).length;
  return active>=Math.max(1,Number(state.participantLimit)||10);
}

async function saveParticipantLimit(event){
  event.preventDefault();
  const input=$("adminParticipantLimitInput");
  const button=$("saveParticipantLimitBtn");
  const limit=Number.parseInt(input?.value,10);
  const maximum=standardRequired(state.seasonContext)?30:100;
  if(!Number.isInteger(limit) || limit<1 || limit>maximum){
    setAdminParticipantsFeedback(`Informe um limite entre 1 e ${maximum} participantes.`,"error");
    input?.focus();
    return;
  }
  button.disabled=true;
  button.textContent="Salvando…";
  setAdminParticipantsFeedback("Salvando o novo limite…","info");
  try{
    const {data,error}=await sb.rpc("definir_limite_participantes_ativos",{p_limite:limit});
    if(error) throw error;
    state.participantLimit=Math.max(1,Number(data)||limit);
    renderAdminParticipants();
    setAdminParticipantsFeedback(`Limite atualizado para ${state.participantLimit} participantes ativos.`,"success");
  }catch(err){
    console.error("Falha ao salvar limite de participantes",err);
    setAdminParticipantsFeedback(err?.message||"Não foi possível salvar o limite de participantes.","error");
  }finally{
    button.disabled=false;
    button.textContent="Salvar limite";
  }
}

function renderAdminParticipants(){
  if(!isAdminUser() || !$("adminParticipantsList")) return;
  if(state.adminParticipantDataAvailable===false){
    $("adminParticipantsCount").textContent="Participantes indisponíveis";
    show("adminPendingRequestsBadge",false);
    if($("adminParticipantLimitStatus")) $("adminParticipantLimitStatus").textContent="Contagem de participantes indisponível";
    if($("adminCommunicationSummary")) $("adminCommunicationSummary").textContent="Dados dos participantes indisponíveis";
    setAdminContent($("adminParticipantsList"),'<p class="muted-note" role="status">Não foi possível carregar a lista completa de participantes e designações. Atualize os dados na ADM e tente novamente.</p>');
    return;
  }
  const items=[...(state.authorizedParticipants||[])];
  const approved=items.filter(item=>(!item.status || item.status==="approved") && item.ativo!==false).length;
  const pending=items.filter(item=>item.status==="pending").length;
  const limit=Math.max(1,Number(state.participantLimit)||10);
  const atLimit=approved>=limit;
  const communicationByParticipant=new Map((state.adminCommunicationStatus?.participants||[]).map(item=>[String(item.participantId),item]));
  const approvedItems=items.filter(item=>(!item.status || item.status==="approved") && item.ativo!==false);
  const phonesAvailable=approvedItems.filter(item=>Boolean(normalizeBrazilPhone(item.celular))).length;
  $("adminParticipantsCount").textContent=pending?`${approved}/${limit} ativos • ${pending} pendente${pending===1?"":"s"}`:`${approved}/${limit} participante${approved===1?"":"s"} ativo${approved===1?"":"s"}`;
  const limitInput=$("adminParticipantLimitInput");
  if(limitInput) limitInput.max=String(standardRequired(state.seasonContext)?30:100);
  if(limitInput && document.activeElement!==limitInput && (limitInput.dataset.adminRenderedLimit==null || limitInput.value===limitInput.dataset.adminRenderedLimit || limitInput.value===String(limit))){
    limitInput.value=String(limit);
    limitInput.dataset.adminRenderedLimit=String(limit);
  }
  if($("adminParticipantLimitStatus")) $("adminParticipantLimitStatus").textContent=atLimit?`${approved} de ${limit} ativos — limite atingido`:`${approved} de ${limit} ativos — ${limit-approved} vaga${limit-approved===1?"":"s"} disponível${limit-approved===1?"":"is"}`;
  $("adminPendingRequestsBadge").textContent=String(pending);
  show("adminPendingRequestsBadge",pending>0);
  if($("adminCommunicationSummary")) $("adminCommunicationSummary").innerHTML=state.adminCommunicationStatus
    ? `<span>🔔 Notificações: <strong>${Number(state.adminCommunicationStatus.enabledParticipants)||0} de ${approved}</strong></span><span>📱 Celular: <strong>${phonesAvailable} de ${approved}</strong></span>`
    : '<span>⚠️ Status de notificações indisponível</span><span>📱 Celular: <strong>'+phonesAvailable+' de '+approved+'</strong></span>';
  setAdminContent($("adminParticipantsList"),items.length?items.map(item=>{
    const status=item.status || (item.ativo===false?"inactive":"approved");
    const phone=item.celular?formatBrazilPhone(item.celular):"Celular não informado";
    const communication=communicationByParticipant.get(String(item.id));
    const activeDevices=Number(communication?.activeDevices)||0;
    const requested=item.solicitado_em?new Date(item.solicitado_em).toLocaleDateString("pt-BR"):"";
    const team=participantTeam({name:item.nome,email:item.email});
    const teamLabel=team?.name || "Time do coração não escolhido";
    const isCurrentUser=String(item.email||"").toLowerCase()===String(state.user?.email||"").toLowerCase();
    const canDelete=!item.administrador && !isCurrentUser;
    const whatsappButton=adminWhatsAppButton(item);
    const assignments=(state.leagueAssignments||[]).filter(row=>String(row.participante_autorizado_id)===String(item.id)&&row.estado==="pendente");
    const situation=(state.participantSituations||[]).find(row=>String(row.participante_autorizado_id)===String(item.id));
    const activeLeagues=Number(situation?.ligas_ativas)||0,pendingLeagues=Number(situation?.designacoes_pendentes)||assignments.length,archivedPending=Number(situation?.pendencias_arquivadas)||0;
    const journeyLabel=status==="pending"?"Aguardando aprovação":activeLeagues?`Ativo em ${activeLeagues} liga${activeLeagues===1?'':'s'}`:situation?.sem_liga?"Aprovado sem liga":pendingLeagues?(archivedPending?"Liga arquivada — designação pendente":situation?.perfil_consolidado?"Ativação pendente":"Aprovado — aguardando primeiro acesso"):status==="approved"?"Aprovado — aguardando primeiro acesso":"";
    const assignmentLabel=assignments.some(row=>row.sem_liga)?"Editar designação sem liga":assignments.length?`Editar ${assignments.length} liga${assignments.length===1?'':'s'} pendente${assignments.length===1?'':'s'}`:"";
    const notificationLabel=status!=="approved"||item.ativo===false?"Notificações não aplicáveis":communication?.hasAccount===false?"Aguardando primeiro acesso":activeDevices?`Ativas · ${activeDevices} aparelho${activeDevices===1?'':'s'}`:"Notificações não ativadas";
    const notificationClass=activeDevices?"is-available":communication?.hasAccount===false?"is-waiting":"is-missing";
    const phoneClass=item.celular?"is-available":"is-missing";
    const addLeagueButton=status==="approved"&&item.ativo!==false&&!item.administrador?`<button type="button" class="secondary" data-participant-add-leagues="${escapeHtml(item.id)}">Adicionar a ligas</button>`:"";
    const notificationButton=status==="approved"&&item.ativo!==false?`<button type="button" class="secondary" data-participant-notification="${escapeHtml(item.id)}">Enviar notificação</button>`:"";
    const pendingActions=status==="pending"?`<div class="admin-member-actions">${whatsappButton}<button type="button" class="primary" data-participant-league-approval="${escapeHtml(item.id)}" ${atLimit?'disabled title="Aumente o limite ou desative um participante ativo para aprovar"':''}>${atLimit?"Limite atingido":"Aprovar"}</button><button type="button" class="secondary" data-membership-decision="reject" data-participant-id="${escapeHtml(item.id)}">Recusar</button><button type="button" class="danger admin-member-delete" data-participant-delete="${escapeHtml(item.id)}" data-participant-name="${escapeHtml(item.nome)}" ${canDelete?"":"disabled"}>Deletar</button></div>`:
      `<div class="admin-member-actions">${whatsappButton}${assignments.length?`<button type="button" class="secondary" data-participant-league-approval="${escapeHtml(item.id)}">${escapeHtml(assignmentLabel)}</button>`:addLeagueButton}<button type="button" class="secondary admin-member-toggle" data-participant-id="${escapeHtml(item.id)}" data-participant-active="${item.ativo!==false}">${item.ativo===false?"Reativar":"Desativar"}</button><button type="button" class="danger admin-member-delete" data-participant-delete="${escapeHtml(item.id)}" data-participant-name="${escapeHtml(item.nome)}" ${canDelete?"":"disabled"}>Deletar</button></div>`;
    return `<div class="admin-member-row status-${escapeHtml(status)}">
      ${participantAvatar(item.nome,team,"admin-member-avatar")}
      <div class="admin-member-copy"><strong>${escapeHtml(item.nome)}</strong><small>${escapeHtml(journeyLabel||membershipStatusLabel(item))}</small><div class="admin-communication-badges"><span class="${notificationClass}">${activeDevices?'🔔':'🔕'} ${escapeHtml(notificationLabel)}</span><span class="${phoneClass}">${item.celular?'📱 Celular informado':'📵 Celular não informado'}</span></div>
      <details class="admin-member-details" data-admin-detail="participant-${escapeHtml(item.id)}"><summary>Dados e gestão do participante</summary><span class="admin-member-team${team?"":" is-unset"}">${escapeHtml(teamLabel)}</span><span>${escapeHtml(item.email)}</span><span>${escapeHtml(phone)}</span>${requested&&status==="pending"?`<small>Solicitado em ${escapeHtml(requested)}</small>`:""}${status==="pending"?"":pendingActions}${notificationButton}</details></div>
      ${status==="pending"?pendingActions:""}
    </div>`;
  }).join(""):`<p class="muted-note">Nenhum participante cadastrado.</p>`);
}

function renderParticipantLeagueApproval(){
  configureSeasonApproval("participantApproveWithoutLeague");
  const target=state.participantApprovalTarget;
  if(!target)return;
  $("participantLeagueApprovalSummary").textContent=`${target.nome} · ${target.email}`;
  $("participantLeagueApprovalOptions").innerHTML=(state.administeredLeagues||[]).filter(league=>league.liga_status==="ativa").map(league=>{
    const required=standardRequired(state.seasonContext)&&String(league.liga_id)===String(state.seasonContext.standard_id);
    const checked=required||selectedParticipantApprovalLeagues.has(String(league.liga_id));
    return `<label class="participant-league-option"><input type="checkbox" value="${escapeHtml(league.liga_id)}" ${checked?'checked':''} ${required?'disabled':''}><span><strong>${escapeHtml(league.liga_nome)}</strong><small>${league.liga_tipo==='standard'?'Liga Standard':'Liga privada'} · ${Number(league.membros_ativos)||0} membros</small></span></label>`;
  }).join("")||'<p class="muted-note">Nenhuma liga ativa disponível.</p>';
  $("participantLeagueAssignmentsCancel").classList.toggle("hidden",!(state.leagueAssignments||[]).some(row=>String(row.participante_autorizado_id)===String(target.id)&&row.estado==="pendente"));
}

async function openParticipantLeagueApproval(id,mode="approve"){
  state.participantApprovalTarget=(state.authorizedParticipants||[]).find(item=>String(item.id)===String(id));
  if(!state.participantApprovalTarget)return;
  state.participantApprovalMode=mode;
  if(!state.administeredLeagues.length)await loadAdministeredLeagues();
  const pending=(state.leagueAssignments||[]).filter(row=>String(row.participante_autorizado_id)===String(id)&&row.estado==="pendente");
  selectedParticipantApprovalLeagues=new Set(pending.filter(row=>row.liga_id).map(row=>String(row.liga_id)));
  const withoutLeague=mode==="approve"&&pending.some(row=>row.sem_liga);
  if(!pending.length&&mode==="approve"){const standard=state.administeredLeagues.find(row=>row.liga_tipo==="standard"&&row.liga_status==="ativa");if(standard)selectedParticipantApprovalLeagues.add(String(standard.liga_id));}
  $("participantApproveWithoutLeague").checked=withoutLeague;
  $("participantApproveWithoutLeague").closest("label").classList.toggle("hidden",mode==="add");
  $("participantLeagueApprovalTitle").textContent=mode==="add"?"Adicionar a ligas":"Aprovar participante";
  $("participantLeagueApprovalSubmit").textContent=mode==="add"?"Adicionar ligas":"Aprovar e designar ligas";
  $("participantLeagueApprovalStatus").textContent="";
  renderParticipantLeagueApproval();
  show("participantLeagueApprovalModal",true);document.body.classList.add("modal-open");setTimeout(()=>$("participantLeagueApprovalOptions")?.querySelector("input")?.focus(),30);
}
function closeParticipantLeagueApproval(){show("participantLeagueApprovalModal",false);document.body.classList.remove("modal-open");state.participantApprovalTarget=null;selectedParticipantApprovalLeagues.clear();}
async function submitParticipantLeagueApproval(event){
  event.preventDefault();const target=state.participantApprovalTarget;if(!target)return;
  const withoutLeague=!standardRequired(state.seasonContext)&&$("participantApproveWithoutLeague").checked;
  selectedParticipantApprovalLeagues=new Set(approvalLeagueIds([...selectedParticipantApprovalLeagues],state.seasonContext));
  if(!withoutLeague&&!selectedParticipantApprovalLeagues.size){$("participantLeagueApprovalStatus").textContent="Selecione ao menos uma liga ou confirme a aprovação sem liga.";return;}
  const button=$("participantLeagueApprovalSubmit");button.disabled=true;$("participantLeagueApprovalStatus").textContent="Aprovando e registrando as ligas…";
  try{const rpc=state.participantApprovalMode==="add"?"adicionar_ligas_participante_autorizado":"aprovar_participante_com_ligas";const params=state.participantApprovalMode==="add"?{p_participante_autorizado_id:target.id,p_liga_ids:[...selectedParticipantApprovalLeagues]}:{p_participante_autorizado_id:target.id,p_liga_ids:[...selectedParticipantApprovalLeagues],p_sem_liga:withoutLeague};const {error}=await sb.rpc(rpc,params);if(error)throw error;await loadData();renderAdminParticipants();closeParticipantLeagueApproval();setAdminParticipantsFeedback(state.participantApprovalMode==="add"?"Ligas adicionadas ou reservadas para o próximo acesso.":withoutLeague?"Participante aprovado sem liga.":"Participante aprovado. As ligas serão aplicadas no próximo acesso.","success");}
  catch(error){$("participantLeagueApprovalStatus").textContent=error.message||"Não foi possível concluir a aprovação.";}finally{button.disabled=false;}
}
async function cancelPendingParticipantLeagueAssignments(){
  const target=state.participantApprovalTarget;if(!target||!confirm("Cancelar todas as designações ainda pendentes deste participante?"))return;
  try{const {error}=await sb.rpc("cancelar_designacoes_pendentes_participante",{p_participante_autorizado_id:target.id});if(error)throw error;await loadData();renderAdminParticipants();closeParticipantLeagueApproval();setAdminParticipantsFeedback("Designações pendentes canceladas.","success");}catch(error){$("participantLeagueApprovalStatus").textContent=error.message||"Não foi possível cancelar as designações.";}
}


function normalizeWhatsAppPhone(value){
  let digits=String(value||"").replace(/\D/g,"");
  if(!digits) return "";
  if(digits.startsWith("00")) digits=digits.slice(2);
  if(digits.startsWith("55")) return digits.length>=12 && digits.length<=13?digits:"";
  if(digits.length===10 || digits.length===11) return `55${digits}`;
  return "";
}

function adminWhatsAppButton(participant,extraClass=""){
  const hasPhone=Boolean(participant?.id && normalizeWhatsAppPhone(participant.celular));
  const title=hasPhone?"Enviar mensagem individual pelo WhatsApp":"Cadastre o celular do participante para habilitar";
  const className=["whatsapp","admin-member-whatsapp",extraClass].filter(Boolean).join(" ");
  return `<button type="button" class="${className}" data-participant-whatsapp="${escapeHtml(participant?.id||"")}" ${hasPhone?"":"disabled"} title="${title}" aria-label="${title}">WhatsApp</button>`;
}

function whatsappTemplateText(type,participant){
  if(type==="installation") return buildInstallationMessage(configuredPoolUrl(),seasonLabels(state.seasonContext).appName);
  if(type==="notifications") return buildNotificationsMessage(configuredPoolUrl(),seasonLabels(state.seasonContext).appName);
  const snapshot=state.adminSnapshot || buildAdminSnapshot();
  const round=snapshot.round || currentRoundNumber();
  const name=String(participant.nome||"Participante").trim().split(/\s+/)[0];
  const progress=snapshot.participants?.find(item=>item.email===String(participant.email||"").toLowerCase());
  const remaining=progress?snapshot.openGames.filter(game=>!progress.pickedGameIds.includes(Number(game.id_jogo))).length:null;
  const close=snapshot.closeAt?new Date(snapshot.closeAt).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"em breve";
  const templates={
    picks:`Olá, ${name}! 👋\n\nVocê ainda tem ${remaining==null?"palpites pendentes":`${remaining} palpite${remaining===1?"":"s"} pendente${remaining===1?"":"s"}`} nos jogos abertos da Rodada ${round} do ${seasonLabels(state.seasonContext).appName}. Complete antes do prazo. Boa sorte! ⚽`,
    closes:`Olá, ${name}! ⏰\n\nO próximo jogo aberto da Rodada ${round} fecha em ${close}. Confira seus palpites ainda possíveis. ⚽`,
    approved:`Olá, ${name}! ✅\n\nSua inscrição no ${seasonLabels(state.seasonContext).appName} foi aprovada. Você já pode entrar com sua conta Google e preencher os palpites.`,
    welcome:`Olá, ${name}! 🏆\n\nBem-vindo ao ${seasonLabels(state.seasonContext).appName}! Faça seus palpites, acompanhe o ranking e boa sorte na disputa.`,
  };
  return appendPoolLinkToWhatsAppMessage(templates[type]||"",configuredPoolUrl());
}

function selectWhatsAppTemplate(type){
  const participant=state.whatsappParticipant;
  if(!participant) return;
  const text=whatsappTemplateText(type,participant);
  if($("adminWhatsAppMessage")) $("adminWhatsAppMessage").value=text;
  document.querySelectorAll("[data-whatsapp-template]").forEach(button=>button.classList.toggle("active",button.dataset.whatsappTemplate===type));
}

function openParticipantWhatsApp(id){
  const participant=(state.authorizedParticipants||[]).find(item=>String(item.id)===String(id));
  if(!participant) return message("Participante não encontrado.",true);
  if(!normalizeWhatsAppPhone(participant.celular)) return message("Este participante não possui um celular válido cadastrado.",true);
  state.whatsappParticipant=participant;
  $("adminWhatsAppParticipantName").textContent=participant.nome||"Participante";
  $("adminWhatsAppParticipantPhone").textContent=formatBrazilPhone(participant.celular);
  selectWhatsAppTemplate("picks");
  show("adminWhatsAppModal",true);
  document.body.classList.add("modal-open");
  setTimeout(()=>$('adminWhatsAppMessage')?.focus(),60);
}

function closeParticipantWhatsApp(){
  show("adminWhatsAppModal",false);
  document.body.classList.remove("modal-open");
  state.whatsappParticipant=null;
}

function sendParticipantWhatsApp(){
  const participant=state.whatsappParticipant;
  if(!participant) return;
  const phone=normalizeWhatsAppPhone(participant.celular);
  const text=String($("adminWhatsAppMessage")?.value||"").trim();
  if(!phone) return message("Celular inválido para WhatsApp.",true);
  if(!text) return message("Escolha um modelo ou escreva uma mensagem.",true);
  if(!confirm(`Abrir o WhatsApp para enviar esta mensagem individual a ${participant.nome}?`)) return;
  const url=`https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  const opened=window.open(url,"_blank","noopener,noreferrer");
  if(!opened) window.location.href=url;
  closeParticipantWhatsApp();
  message(`Mensagem preparada para ${participant.nome}. Revise e toque em enviar no WhatsApp.`);
}

async function decideMembership(id,decision){
  const action=decision==="approve"?"aprovar":"recusar";
  if(decision==="approve" && participantLimitReached()){
    setAdminParticipantsFeedback(`Não foi possível aprovar. O bolão atingiu o limite configurado de ${state.participantLimit} participantes ativos.`,"error");
    return;
  }
  if(!confirm(`${action[0].toUpperCase()+action.slice(1)} esta solicitação?`)) return;
  const row=document.querySelector(`[data-participant-id="${CSS.escape(String(id))}"]`)?.closest(".admin-member-row");
  const buttons=row?[...row.querySelectorAll("button")]:[];
  const actionButton=row?.querySelector(`[data-membership-decision="${decision}"]`);
  const originalText=actionButton?.textContent;
  buttons.forEach(button=>button.disabled=true);
  if(actionButton) actionButton.textContent=decision==="approve"?"Aprovando…":"Recusando…";
  setAdminParticipantsFeedback(decision==="approve"?"Aprovando a solicitação…":"Recusando a solicitação…","info");
  try{
    const {error}=await sb.rpc("decidir_solicitacao_participacao",{p_id:id,p_decisao:decision});
    if(error) throw error;
    await loadData(); renderAdminParticipants(); renderAdminAttention(); renderAdminExecutiveDashboard();
    const success=decision==="approve"?"Participante aprovado. O acesso será liberado no próximo login.":"Solicitação recusada.";
    setAdminParticipantsFeedback(success,"success");
    message(success);
  }catch(err){
    console.error("Falha ao analisar solicitação de participante",err);
    const detail=err?.message||"Não foi possível analisar a solicitação.";
    setAdminParticipantsFeedback(detail,"error");
    message(detail,true);
    buttons.forEach(button=>button.disabled=false);
    if(actionButton && originalText) actionButton.textContent=originalText;
  }
}

function registrationLink(){
  return buildRegistrationLink(location.origin+location.pathname);
}
async function copyRegistrationLink(){
  const link=registrationLink();
  await navigator.clipboard.writeText(link);
  message("Link de cadastro copiado.");
}

async function copyRegistrationInvite(){
  if(!isAdminUser()) return;
  const button=$("copyRegistrationInviteBtn");
  if(button.disabled) return;
  const restoreFocus=document.activeElement===button;
  button.disabled=true;
  try{
    const text=buildRegistrationInvitation(location.origin+location.pathname,seasonLabels(state.seasonContext).appName);
    await navigator.clipboard.writeText(text);
    setAdminParticipantsFeedback("Convite copiado. Cole no WhatsApp e escolha para quem enviar.","success");
  }catch(_error){
    setAdminParticipantsFeedback("Não foi possível copiar o convite. Tente novamente.","error");
  }finally{
    button.disabled=false;
    if(restoreFocus && document.activeElement===document.body) button.focus();
  }
}

function configureSeasonApproval(checkboxId){
  const input=$(checkboxId),required=standardRequired(state.seasonContext);
  if(input){ input.checked=required?false:input.checked; input.disabled=required; input.closest("label")?.classList.toggle("hidden",required||(checkboxId==="participantApproveWithoutLeague"&&state.participantApprovalMode==="add")); }
}
function renderManualParticipantLeagues(){
  configureSeasonApproval("newParticipantWithoutLeague");
  if($("newParticipantLeagueHint")) $("newParticipantLeagueHint").textContent=standardRequired(state.seasonContext)?"A Liga Standard é obrigatória em 2027.":"A Liga Standard é apenas uma sugestão.";
  selectedManualParticipantLeagues=new Set(approvalLeagueIds([...selectedManualParticipantLeagues],state.seasonContext));
  $("newParticipantLeagueOptions").innerHTML=(state.administeredLeagues||[]).filter(league=>league.liga_status==="ativa").map(league=>`<label class="participant-league-option"><input type="checkbox" value="${escapeHtml(league.liga_id)}" ${selectedManualParticipantLeagues.has(String(league.liga_id))?'checked':''} ${standardRequired(state.seasonContext)&&String(league.liga_id)===String(state.seasonContext.standard_id)?'disabled':''}><span><strong>${escapeHtml(league.liga_nome)}</strong><small>${league.liga_tipo==='standard'?'Liga Standard':'Liga privada'}</small></span></label>`).join("")||'<p class="muted-note">Nenhuma liga ativa disponível.</p>';
}
async function openParticipantManager(){
  $(`adminParticipantForm`).reset();
  $(`adminParticipantFormStatus`).textContent="";
  if(!state.administeredLeagues.length)await loadAdministeredLeagues();
  const standard=state.administeredLeagues.find(league=>league.liga_tipo==="standard"&&league.liga_status==="ativa");
  selectedManualParticipantLeagues=new Set(standard?[String(standard.liga_id)]:[]);renderManualParticipantLeagues();
  show("adminParticipantManagerModal",true);
  setTimeout(()=>$(`newParticipantName`)?.focus(),50);
}
function closeParticipantManager(){ show("adminParticipantManagerModal",false); }

async function saveAuthorizedParticipant(event){
  event.preventDefault();
  const nome=$(`newParticipantName`).value.trim();
  const email=$(`newParticipantEmail`).value.trim().toLowerCase();
  const withoutLeague=!standardRequired(state.seasonContext)&&$("newParticipantWithoutLeague").checked;
  selectedManualParticipantLeagues=new Set(approvalLeagueIds([...selectedManualParticipantLeagues],state.seasonContext));
  const status=$(`adminParticipantFormStatus`);
  const button=$(`saveParticipantBtn`);
  if(!nome || !/^\S+@\S+\.\S+$/.test(email)){ status.textContent="Informe um nome e um e-mail válidos."; return; }
  if(!withoutLeague&&!selectedManualParticipantLeagues.size){status.textContent="Selecione ao menos uma liga ou confirme a aprovação sem liga.";return;}
  button.disabled=true; button.textContent="Salvando…";
  try{
    const {error}=await sb.rpc("salvar_participante_autorizado_com_ligas",{p_nome:nome,p_email:email,p_liga_ids:[...selectedManualParticipantLeagues],p_sem_liga:withoutLeague});
    if(error) throw error;
    await loadData(); renderAdminParticipants(); renderAdminAttention(); renderAdminExecutiveDashboard();
    closeParticipantManager();
    message(withoutLeague?`${nome} foi autorizado sem liga.`:`${nome} foi autorizado com as ligas selecionadas.`);
  }catch(err){ status.textContent=err.message||"Não foi possível salvar o participante. Consulte o diagnóstico administrativo e as migrações versionadas do Supabase."; }
  finally{ button.disabled=false; button.textContent="Salvar participante"; }
}

async function toggleAuthorizedParticipant(id,isActive){
  if(isActive && !confirm("Desativar este participante? O histórico de palpites será preservado.")) return;
  try{
    const {error}=await sb.rpc("alterar_status_participante_autorizado",{p_id:id,p_ativo:!isActive});
    if(error) throw error;
    await loadData(); renderAdminParticipants(); renderAdminAttention(); renderAdminExecutiveDashboard();
    message(isActive?"Acesso desativado. Histórico preservado.":"Participante reativado.");
  }catch(err){ message(err.message||"Não foi possível alterar o participante.",true); }
}

async function deleteParticipantPermanently(id,name){
  const participantName=name||"este participante";
  const first=confirm(`Deletar permanentemente ${participantName}? Todos os palpites, pontos, perfil e cadastro no bolão serão apagados. Esta ação não pode ser desfeita.`);
  if(!first) return;
  const typed=prompt(`Para confirmar, digite exatamente o nome do participante:
${participantName}`);
  if(typed!==participantName){
    message("Exclusão cancelada: o nome informado não confere.",true);
    return;
  }
  try{
    const {error}=await sb.rpc("deletar_participante_bolao",{p_id:id});
    if(error) throw error;
    await loadData();
    renderAdminParticipants(); renderAdminAttention(); renderAdminExecutiveDashboard(); renderRanking(); renderHome(); renderStatistics(); renderMyTeam();
    message(`${participantName} e todos os dados do bolão foram excluídos.`);
  }catch(err){ message(err.message||"Não foi possível excluir o participante.",true); }
}

function adminGamePhase(game){
  const phase=gameStatusDisplay(game).key;
  if(phase==="finished" || phase==="cancelled") return "finished";
  if(phase==="live") return "live";
  if(phase==="postponed") return "postponed";
  return "upcoming";
}

function renderAdminRoundStatus(){
  if(!isAdminUser()) return;
  const snapshot=state.adminSnapshot || buildAdminSnapshot();
  const games=[...snapshot.games].sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const now=Date.now();
  const groups={finished:[],live:[],upcoming:[],postponed:[]};
  games.forEach(game=>groups[adminGamePhase(game,now)].push(game));
  const total=games.length;
  const finished=groups.finished.length;
  const live=groups.live.length;
  const upcoming=groups.upcoming.length;
  const postponed=groups.postponed.length;
  const progress=total?Math.round(finished/total*100):0;
  const next=groups.upcoming[0]||null;
  const badge=live?`${live} ao vivo`:postponed?`Parcial • ${postponed} adiado${postponed===1?"":"s"}`:finished===total&&total?"Concluída":upcoming?`${upcoming} pendentes`:"Sem jogos";
  $("adminRoundBadge").textContent=badge;
  $("adminRoundBadge").className=`admin-round-badge ${live?"is-live":postponed?"is-postponed":finished===total&&total?"is-finished":"is-scheduled"}`;

  const metrics=`<div class="admin-round-metrics">
    <div><strong>${live}</strong><span>Em andamento</span></div>
    <div><strong>${upcoming}</strong><span>Próximos</span></div>
    <div><strong>${postponed}</strong><span>Adiados</span></div>
  </div>`;
  const progressHtml=`<div class="admin-round-progress"><div class="admin-round-progress-label"><span>Progresso da rodada</span><strong>${finished}/${total || 0} • ${progress}%</strong></div><div class="admin-round-progress-track"><i style="width:${progress}%"></i></div></div>`;
  const postponedRows=groups.postponed.map(game=>{
    const kickoff=new Date(game.inicio);
    const hasValidKickoff=Number.isFinite(kickoff.getTime());
    const originalDate=hasValidKickoff
      ? kickoff.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"})
      : "Não informada";
    const originalTime=hasValidKickoff
      ? kickoff.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})
      : "Não informado";
    const venue=game.local_partida||game.local||"Local a definir";
    const round=Number.isFinite(Number(game.rodada))?`Rodada ${Number(game.rodada)}`:"Rodada a definir";
    return `<article class="admin-postponed-game">
      <div class="admin-postponed-matchup">
        <span class="admin-postponed-team"><span class="admin-postponed-crest">${teamLogo(game.time_casa_logo,game.time_casa)}</span><strong>${escapeHtml(teamDisplayName(game.time_casa||"Mandante a definir"))}</strong></span>
        <span class="admin-postponed-versus">×</span>
        <span class="admin-postponed-team is-away"><span class="admin-postponed-crest">${teamLogo(game.time_fora_logo,game.time_fora)}</span><strong>${escapeHtml(teamDisplayName(game.time_fora||"Visitante a definir"))}</strong></span>
      </div>
      <div class="admin-postponed-meta">
        <span><b>📅 Nova data:</b> a definir</span>
        <span><b>◷ Novo horário:</b> a definir</span>
        <span><b>⌖ Local:</b> ${escapeHtml(venue)}</span>
        <span><b>🏁 ${escapeHtml(round)}</b></span>
      </div>
      <small class="admin-postponed-original">Programação original: ${escapeHtml(originalDate)} às ${escapeHtml(originalTime)}. Palpite preservado e pontuação pendente.</small>
    </article>`;
  }).join("");
  const postponedHtml=postponed?`<details class="admin-postponed-games" data-admin-detail="postponed">
    <summary>
      <span><span class="admin-next-label">JOGOS ADIADOS</span><strong>${postponed} partida${postponed===1?"":"s"} aguardando nova data</strong><small>Toque para ver partidas, datas, horários e locais.</small></span>
      <span class="admin-postponed-toggle" aria-hidden="true">⌄</span>
    </summary>
    <div class="admin-postponed-list">${postponedRows}</div>
  </details>`:"";
  const nextHtml=next?`<section class="admin-next-game"><span class="admin-next-label">PRÓXIMO JOGO</span><div class="admin-next-match"><strong>${escapeHtml(teamDisplayName(next.time_casa))} <span>×</span> ${escapeHtml(teamDisplayName(next.time_fora))}</strong><small>${escapeHtml(formatDate(next.inicio))}${next.local?` • ${escapeHtml(next.local)}`:""}</small></div><span class="admin-next-countdown">${formatRemaining(new Date(next.inicio).getTime()-now)}</span></section>`:`<section class="admin-next-game is-empty"><strong>${!total?"Nenhum jogo cadastrado para esta rodada.":live?"Há jogos em andamento. Nenhum próximo jogo agendado.":postponed?"Há jogos adiados aguardando nova programação.":games.every(game=>isFinished(game)||isCancelled(game))?"Todos os jogos da rodada foram concluídos.":"Nenhum próximo jogo agendado."}</strong></section>`;
  const gameRows=games.map(game=>{
    const phase=adminGamePhase(game,now);
    const displayStatus=gameStatusDisplay(game);
    const icon=displayStatus.icon;
    const label=displayStatus.label;
    const score=game.gols_casa!=null&&game.gols_fora!=null?`<strong class="admin-round-score">${game.gols_casa} × ${game.gols_fora}</strong>`:"";
    return `<article class="admin-round-game status-${phase}"><span class="admin-round-game-icon">${icon}</span><div class="admin-round-game-main"><strong>${escapeHtml(teamDisplayName(game.time_casa))} × ${escapeHtml(teamDisplayName(game.time_fora))}</strong><small>${escapeHtml(formatDate(game.inicio))} • ${label}</small></div>${score}</article>`;
  }).join("");
  const earlierGames=pendingEarlierRounds().flatMap(round=>state.games.filter(game=>Number(game.rodada)===round && !isFinished(game) && !isCancelled(game)));
  const earlierOpen=earlierGames.filter(game=>!locked(game));
  const earlierHtml=earlierGames.length?`<details class="admin-round-details" data-admin-detail="earlier"><summary>Jogos pendentes de rodadas anteriores <span>${earlierGames.length}</span></summary><div class="admin-round-games">${earlierGames.map(game=>{
    const phase=gameStatusDisplay(game).key;
    const schedule=isUndatedPostponement(game)?"Nova data a definir":`${formatDate(game.inicio)}${game.situacao_agendamento==="provisorio"?" · data em verificação":""}`;
    const deadline=locked(game)?"Palpites fechados":`Palpites abertos até ${new Date(new Date(game.inicio).getTime()-CONFIG.lockMinutesBefore*60000).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"})}`;
    const missing=!locked(game)&&state.adminProgressAvailable?state.participants.filter(profile=>!state.adminPickProgress.some(pick=>Number(pick.id_jogo)===Number(game.id_jogo) && String(pick.user_id)===String(profile.user_id))).length:0;
    return `<article class="admin-round-game status-${adminGamePhase(game)}"><span class="admin-round-game-icon">${gameStatusDisplay(game).icon}</span><div class="admin-round-game-main"><strong>R${Number(game.rodada)} · ${escapeHtml(teamDisplayName(game.time_casa))} × ${escapeHtml(teamDisplayName(game.time_fora))}</strong><small>${escapeHtml(schedule)} · ${escapeHtml(deadline)}${!locked(game)&&state.adminProgressAvailable?` · ${missing} participante${missing===1?"":"s"} sem palpite`:""}</small></div></article>`;
  }).join("")}${earlierOpen.length?`<div class="diagnostic-actions"><button type="button" class="secondary" data-admin-earlier-manual="${Number(earlierOpen[0].rodada)}">Compartilhar lembrete · R${Number(earlierOpen[0].rodada)}</button><button type="button" class="secondary" data-admin-earlier-push="${Number(earlierOpen[0].rodada)}">Prévia de notificações · R${Number(earlierOpen[0].rodada)}</button></div>`:""}</div></details>`:"";
  setAdminContent($("adminRoundContent"),`${metrics}${progressHtml}${earlierHtml}${postponedHtml}${nextHtml}<details class="admin-round-details" data-admin-detail="all-games"><summary>Ver todos os jogos <span>${total}</span></summary><div class="admin-round-games">${gameRows||'<p class="muted-note">Nenhum jogo disponível.</p>'}</div></details>`);
}

function auditGameContext(game){
  if(!game) return null;
  const kickoff=new Date(game.inicio);
  return {
    id:String(game.id_jogo??"—"),
    home:String(game.time_casa||"Mandante a definir"),
    away:String(game.time_fora||"Visitante a definir"),
    round:Number.isFinite(Number(game.rodada))?Number(game.rodada):null,
    kickoff:Number.isFinite(kickoff.getTime())?formatDate(game.inicio):"Data inválida",
    venue:String(game.local_partida||game.local||"Local não informado"),
    rawStatus:String(game.status||"Sem status"),
    status:gameStatusDisplay(game).label,
    score:hasValidScore(game)?`${Number(game.gols_casa)} × ${Number(game.gols_fora)}`:"Sem placar válido",
  };
}

function auditFinding(text,{game=null,code="generic"}={}){
  return {text,code,game:auditGameContext(game)};
}

function buildAuditReport(){
  const issues=[];
  const warnings=[];
  const gameIds=new Map();
  const pickKeys=new Map();
  const games=state.games||[];
  const picks=state.publicPicks||[];

  for(const game of games){
    const id=String(game.id_jogo);
    gameIds.set(id,(gameIds.get(id)||0)+1);
    if(!Number.isFinite(new Date(game.inicio).getTime())) issues.push(auditFinding("Data ou horário inválido.",{game,code:"invalid-date"}));
    const displayStatus=gameStatusDisplay(game);
    const validScore=hasValidScore(game);
    if(isFinished(game) && !isCancelled(game) && !validScore) issues.push(auditFinding("Partida finalizada sem placar válido.",{game,code:"finished-without-score"}));
    // Placar parcial é esperado em partidas ao vivo e não constitui inconsistência.
    // Alertamos apenas quando o placar está associado a um estado incompatível.
    if(validScore && displayStatus.key==="future") warnings.push(auditFinding("Possui placar, mas está classificada como Futura.",{game,code:"future-with-score"}));
    if(validScore && displayStatus.key==="postponed") warnings.push(auditFinding("Possui placar, mas está classificada como Adiada.",{game,code:"postponed-with-score"}));
    if(validScore && displayStatus.key==="cancelled") warnings.push(auditFinding("Possui placar, mas está classificada como Cancelada.",{game,code:"cancelled-with-score"}));
  }
  for(const [id,count] of gameIds) if(count>1) issues.push(auditFinding(`Jogo ${id}: registro duplicado (${count} ocorrências).`,{code:"duplicate-game"}));

  for(const pick of picks){
    const key=`${pick.usuario||"?"}:${pick.id_jogo}`;
    pickKeys.set(key,(pickKeys.get(key)||0)+1);
    if(!gameIds.has(String(pick.id_jogo))) issues.push(auditFinding(`Palpite de ${pick.usuario||"participante"}: jogo ${pick.id_jogo} não encontrado.`,{code:"orphan-pick"}));
    if(!hasScoreValue(pick.gols_casa) || !hasScoreValue(pick.gols_fora)) issues.push(auditFinding(`Palpite de ${pick.usuario||"participante"} no jogo ${pick.id_jogo}: placar inválido.`,{code:"invalid-pick"}));
  }
  for(const [key,count] of pickKeys) if(count>1) issues.push(auditFinding(`Palpite duplicado: ${key} (${count} ocorrências).`,{code:"duplicate-pick"}));

  const scoredGames=games.filter(isScorableGame).length;
  const liveGames=games.filter(game=>gameStatusDisplay(game).key==="live").length;
  const liveGamesWithScore=games.filter(game=>gameStatusDisplay(game).key==="live" && hasValidScore(game)).length;
  const futureGames=games.filter(game=>gameStatusDisplay(game).key==="future").length;
  const postponedGames=games.filter(game=>gameStatusDisplay(game).key==="postponed").length;
  const cancelledGames=games.filter(game=>gameStatusDisplay(game).key==="cancelled").length;
  const rankedPoints=(state.ranking||[]).reduce((sum,item)=>sum+(Number(item.total)||0),0);
  const invalidRanking=(state.ranking||[]).filter(item=>item.total<0 || item.exact<0 || item.scored<0);
  if(invalidRanking.length) issues.push(auditFinding('Ranking contém valores negativos.',{code:"negative-ranking"}));

  return {issues,warnings,summary:{games:games.length,scoredGames,liveGames,liveGamesWithScore,futureGames,postponedGames,cancelledGames,picks:picks.length,participants:(state.ranking||[]).length,rankedPoints}};
}

function auditFindingHtml(row){
  if(!row.game) return `<div class="admin-audit-item ${row.type}"><span>${row.icon}</span><p>${escapeHtml(row.text)}</p></div>`;
  const game=row.game;
  const round=game.round?`Rodada ${game.round}`:"Rodada não informada";
  return `<article class="admin-audit-item admin-audit-game ${row.type}" data-audit-code="${escapeHtml(row.code)}">
    <span class="admin-audit-icon">${row.icon}</span>
    <div class="admin-audit-game-content">
      <div class="admin-audit-game-title"><strong>${escapeHtml(teamDisplayName(game.home))} <b>${escapeHtml(game.score)}</b> ${escapeHtml(teamDisplayName(game.away))}</strong><span>${escapeHtml(game.status)}</span></div>
      <p>${escapeHtml(row.text)}</p>
      <div class="admin-audit-game-meta">
        <span>🏁 ${escapeHtml(round)}</span><span>📅 ${escapeHtml(game.kickoff)}</span><span>🏟 ${escapeHtml(game.venue)}</span>
      </div>
      <div class="admin-audit-technical"><span>Status gravado: <strong>${escapeHtml(game.rawStatus)}</strong></span><span>ID: <code>${escapeHtml(game.id)}</code></span></div>
      ${row.code==="postponed-with-score"?'<small class="admin-audit-guidance">A próxima sincronização removerá automaticamente o placar incompatível e manterá a partida fora da pontuação.</small>':''}
    </div>
  </article>`;
}

function renderAdminAudit(){
  const target=$("adminAuditContent");
  const badge=$("adminAuditBadge");
  if(!target) return;
  calculateRanking();
  const report=buildAuditReport();
  if(badge){
    badge.textContent=report.issues.length?`${report.issues.length} erro${report.issues.length===1?'':'s'}`:report.warnings.length?`${report.warnings.length} alerta${report.warnings.length===1?'':'s'}`:'Tudo consistente';
    badge.className=`admin-audit-badge ${report.issues.length?'has-errors':report.warnings.length?'has-warnings':'is-ok'}`;
  }
  state.adminAuditSignal={warning:report.issues.length+report.warnings.length>0,label:report.issues.length?`${report.issues.length} erro(s) de integridade`:report.warnings.length?`${report.warnings.length} alerta(s) de integridade`:"Integridade sem ocorrências"};
  renderAdminSystemSignals();
  const s=report.summary;
  const rows=[...report.issues.map(item=>({...item,type:'error',icon:'❌'})),...report.warnings.map(item=>({...item,type:'warning',icon:'⚠️'}))];
  setAdminContent(target,`
    <details class="admin-secondary-details"><summary>Totais e critérios da verificação</summary><div class="admin-audit-summary">
      <article><span>Jogos</span><strong>${s.games}</strong><small>${s.scoredGames} finalizados válidos</small></article>
      <article><span>Ao vivo</span><strong>${s.liveGames}</strong><small>${s.liveGamesWithScore} com placar parcial • não pontuam</small></article>
      <article><span>Palpites registrados</span><strong>${s.picks}</strong><small>total da competição · ${s.participants} participantes</small></article>
      <article><span>Pontos</span><strong>${s.rankedPoints}</strong><small>soma geral calculada</small></article>
    </div>
    <div class="admin-audit-rule"><strong>Regra crítica aplicada:</strong> somente partidas oficialmente finalizadas, não canceladas e com placar válido geram pontos e estatísticas. Placar parcial em jogo ao vivo é uma condição normal e não gera alerta.</div></details>
    ${state.lastSyncReport?.repairedCount?`<div class="admin-audit-ok">🔧 Última sincronização corrigiu automaticamente <strong>${state.lastSyncReport.repairedCount}</strong> registro${state.lastSyncReport.repairedCount===1?'':'s'}. ${escapeHtml((state.lastSyncReport.repairs||[]).slice(0,4).map(item=>`Jogo ${item.id_jogo}: ${item.reason}`).join(' • '))}</div>`:''}
    ${rows.length?`<div class="admin-audit-list">${rows.map(auditFindingHtml).join('')}</div>`:`<div class="admin-audit-ok">✅ Nenhuma inconsistência estrutural encontrada nos dados carregados.</div>`}
    <small class="muted-note">Auditoria executada com os dados atuais do Supabase. Status e placar são atualizados juntos; partidas futuras, adiadas ou canceladas não conservam placares incompatíveis após a sincronização.</small>`);
}

function recoveryDate(value){
  return value?new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"short"}).format(new Date(value)):"—";
}
function recoveryScore(home,away){
  return home==null||away==null?"—":`${Number(home)} × ${Number(away)}`;
}
function renderRecoveryOccurrence(occurrence){
  const model=recoveryOccurrenceModel(occurrence);
  const preserved=recoveryScore(occurrence.gols_casa_preservado,occurrence.gols_fora_preservado);
  const current=recoveryScore(occurrence.gols_casa_atual,occurrence.gols_fora_atual);
  const checkpoint=occurrence.checkpoint_consistente===false
    ?"Checkpoint divergente"
    :occurrence.checkpoint_consistente===true
      ?"Checkpoint consistente"
      :"Sem checkpoint da rodada";
  const comparison=occurrence.tipo==="jogo_sem_snapshot"
    ?`Resultado atual: ${current}`
    :`Primeira captura: ${preserved} · Atual: ${current}`;
  return `<article class="admin-recovery-occurrence is-${model.tone}">
    <header><div><small>Rodada ${Number(occurrence.rodada)||"—"} · jogo ${Number(occurrence.id_jogo)||"—"}</small><strong>${escapeHtml(teamDisplayName(occurrence.time_casa||"Mandante"))} × ${escapeHtml(teamDisplayName(occurrence.time_fora||"Visitante"))}</strong></div><span>${escapeHtml(model.label)}</span></header>
    <p>${escapeHtml(occurrence.explicacao||"Ocorrência detectada pela proteção de recuperação.")}</p>
    <div class="admin-recovery-comparison">${escapeHtml(comparison)}</div>
    <ul><li>${occurrence.alteracao_registrada?"Alteração registrada no histórico":"Sem alteração correspondente no histórico"}</li><li>${Number(occurrence.palpites_afetados)||0} palpite(s) com pontuação diferente entre os placares</li><li>${escapeHtml(checkpoint)}</li></ul>
    ${occurrence.conferida?`<small class="admin-recovery-checked-at">Conferida em ${recoveryDate(occurrence.conferido_em)}</small>`:""}
    ${model.canCheck?`<button class="secondary admin-recovery-check" type="button" data-recovery-check="${encodeURIComponent(occurrence.chave||"")}">Marcar como conferida</button>`:""}
  </article>`;
}
async function markRecoveryOccurrenceChecked(button){
  const key=decodeURIComponent(button.dataset.recoveryCheck||"");
  if(!key||!window.confirm("Marcar esta ocorrência como conferida? Isso registra a revisão administrativa, sem alterar jogos, palpites ou pontos.")) return;
  button.disabled=true;
  const original=button.textContent;
  button.textContent="Registrando…";
  try{
    const {error}=await sb.rpc("marcar_divergencia_recuperacao_conferida",{p_chave:key});
    if(error) throw error;
    message("Conferência registrada sem alterar os dados competitivos.");
    await renderAdminRecoveryProtection();
  }catch(error){
    button.disabled=false;
    button.textContent=original;
    message(error.message||"Não foi possível registrar a conferência.",true);
  }
}
async function renderAdminRecoveryProtection(){
  if(!isAdminUser()) return;
  const content=$("adminRecoveryContent"),badge=$("adminRecoveryBadge");
  if(!content) return;
  if(!content.dataset.adminLoaded) content.innerHTML='<p class="muted-note">Consultando a última proteção realizada…</p>';
  if(badge){badge.textContent="Verificando…";badge.className="admin-recovery-badge";}
  try{
    const {data,error}=await sb.rpc("obter_detalhes_protecao_recuperacao");
    if(error) throw error;
    const model=buildRecoveryProtectionModel(data);
    state.adminRecoverySignal={warning:model.pending>0,label:model.pending?`${model.pending} pendência(s) de recuperação`:"Recuperação sem pendências"};
    renderAdminSystemSignals();
    if(badge){badge.textContent=model.label;badge.className=`admin-recovery-badge is-${model.tone}`;}
    const checkpoint=data.checkpoint_tipo==="rodada"?`Rodada ${data.checkpoint_rodada}`:"Baseline inicial";
    const statusIcon=model.tone==="warning"?"⚠️":model.tone==="info"?"ℹ️":"✅";
    const occurrences=model.occurrences.length?model.occurrences.map(renderRecoveryOccurrence).join(""):'<p class="muted-note">Nenhuma ocorrência registrada.</p>';
    setAdminContent(content,`<div class="admin-recovery-status is-${model.tone}"><strong>${statusIcon} ${escapeHtml(model.title)}</strong><p>${escapeHtml(model.detail)}</p></div>
      <div class="admin-recovery-metrics"><article><span>Última captura</span><strong>${recoveryDate(data.ultima_captura)}</strong><small>${escapeHtml(recoveryOriginLabel(data.ultima_origem))}${data.ultima_rodada?` • rodada ${Number(data.ultima_rodada)}`:""}</small></article><article><span>Cobertura</span><strong>${Number(data.jogos_preservados)||0} jogos</strong><small>${Number(data.palpites_preservados)||0} palpites preservados</small></article><article><span>Último checkpoint</span><strong>${escapeHtml(checkpoint)}</strong><small>${recoveryDate(data.checkpoint_criado_em)}</small></article><article><span>Integridade</span><strong>${model.pending} pendência(s)</strong><small>${model.informational} alteração(ões) registrada(s) · ${model.checked} conferida(s)</small></article></div>
      <details class="admin-recovery-details"><summary>Ver detalhes da proteção</summary><div class="admin-recovery-occurrences">${occurrences}</div><p><strong>Alterações registradas no histórico:</strong> ${Number(data.alteracoes_registradas)||0}</p><p><strong>Próxima captura:</strong> após a finalização do próximo jogo.</p><p>Esta proteção não substitui o backup integral do Supabase. A restauração permanece manual e revisada.</p></details>`);
    content.querySelectorAll("[data-recovery-check]").forEach(button=>button.addEventListener("click",()=>markRecoveryOccurrenceChecked(button)));
  }catch(error){
    const model=buildRecoveryProtectionModel(null);
    state.adminRecoverySignal={warning:true,label:"Proteção de recuperação indisponível"};
    renderAdminSystemSignals();
    if(badge){badge.textContent=model.label;badge.className="admin-recovery-badge is-error";}
    setAdminContent(content,`<div class="admin-recovery-status is-error"><strong>🔴 ${escapeHtml(model.title)}</strong><p>${escapeHtml(error.message||model.detail)}</p><button id="adminRecoveryRetryBtn" class="secondary" type="button">Tentar novamente</button></div>`);
    $("adminRecoveryRetryBtn")?.addEventListener("click",renderAdminRecoveryProtection);
  }
}

function renderAdminExecutiveDashboard(){
  if(!isAdminUser() || !$('adminExecutiveContent')) return;
  const snapshot=state.adminSnapshot || buildAdminSnapshot();
  const participants=Math.max(snapshot.participants.length,state.ranking.length,Object.keys(participantDirectory()).length);
  const finishedGames=state.games.filter(isFinished).length;
  const totalGames=state.games.length || 380;
  const totalPicks=(state.pickCounts||[]).reduce((sum,item)=>sum+(Number(item.quantidade)||0),0);
  const scoredPlayers=(state.ranking||[]).filter(item=>Number(item.scored)>0);
  const groupAverage=scoredPlayers.length
    ? scoredPlayers.reduce((sum,item)=>sum+(Number(item.total)||0)/(Number(item.scored)||1),0)/scoredPlayers.length
    : 0;
  const leader=state.ranking?.[0] || null;
  const exactLeader=[...(state.ranking||[])].sort((a,b)=>(Number(b.exact)||0)-(Number(a.exact)||0)||(Number(b.total)||0)-(Number(a.total)||0))[0] || null;
  const progressAvailable=snapshot.progressAvailable!==false;
  const completion=progressAvailable?(snapshot.participants.length ? Math.round((snapshot.participants.length-snapshot.actionablePending.length)/snapshot.participants.length*100) : 0):null;
  const roundLifecycle=roundLifecycleSummary(snapshot.games);
  const roundLifecycleView=roundLifecyclePresentation(roundLifecycle);
  const seasonProgress=Math.min(100,Math.round((snapshot.round||0)/38*100));
  const leaderText=leader?`${escapeHtml(leader.name)}<small>${Number(leader.total)||0} ponto${Number(leader.total)===1?'':'s'}</small>`:'—<small>Sem pontuação</small>';
  const exactText=exactLeader&&Number(exactLeader.exact)>0?`${escapeHtml(exactLeader.name)}<small>${Number(exactLeader.exact)} placar${Number(exactLeader.exact)===1?'':'es'} exato${Number(exactLeader.exact)===1?'':'s'}</small>`:'—<small>Aguardando resultados</small>';

  setAdminContent($('adminExecutiveContent'),`
    <details class="admin-secondary-details"><summary>Ver indicadores do bolão</summary><div class="admin-executive-metrics">
      <article><span class="admin-executive-icon">👥</span><div><small>Participantes · liga selecionada</small><strong>${participants}</strong><em>${progressAvailable?`${snapshot.participants.length-snapshot.actionablePending.length}/${snapshot.participants.length || participants} em dia nos jogos abertos`:"Progresso indisponível"}</em></div></article>
      <article><span class="admin-executive-icon">⚽</span><div><small>Rodada atual</small><strong>${snapshot.round || '—'}<b>/38</b></strong><em>${seasonProgress}% da temporada</em></div></article>
      <article><span class="admin-executive-icon">🎯</span><div><small>Palpites · liga selecionada</small><strong>${totalPicks}</strong><em>em todas as rodadas</em></div></article>
      <article><span class="admin-executive-icon">🏟️</span><div><small>Jogos · campeonato</small><strong>${finishedGames}<b>/${totalGames}</b></strong><em>com resultado disponível</em></div></article>
      <article><span class="admin-executive-icon">📊</span><div><small>Média · liga selecionada</small><strong>${groupAverage.toFixed(1)}</strong><em>pontos por jogo pontuado</em></div></article>
      <article class="is-leader"><span class="admin-executive-icon">🥇</span><div><small>Líder · liga selecionada</small><strong>${leaderText}</strong></div></article>
    </div>
    <div class="admin-round-integrity tone-${roundLifecycleView.tone}"><div><small>Integridade da rodada</small><strong>${roundLifecycleView.label}</strong><span>${roundLifecycle.concluded}/${roundLifecycle.total} jogos concluídos · ${roundLifecycle.completion}%</span></div><b>${roundLifecycle.isProvisional?"PONTUAÇÃO PROVISÓRIA":"STATUS CONSOLIDADO"}</b></div>
    <div class="admin-executive-health">
      <div class="admin-executive-health-head"><span>Adesão aos jogos abertos</span><strong>${completion===null?"—":`${completion}%`}</strong></div>
      <div class="admin-executive-health-track"><i style="width:${completion??0}%"></i></div>
      <p>${!progressAvailable?"Atualize a ADM para conferir os palpites da rodada.":snapshot.actionablePending.length?`${snapshot.actionablePending.length} participante${snapshot.actionablePending.length===1?'':'s'} ainda ${snapshot.actionablePending.length===1?'precisa':'precisam'} palpitar nos jogos abertos.`:'Todos os jogos abertos têm palpites.'}</p>
    </div>
    <div class="admin-executive-highlight"><span>🔥 Destaque de precisão</span><strong>${exactText}</strong></div></details>`);
}

function openAdminParticipantDetail(email){
  const snapshot=state.adminSnapshot || buildAdminSnapshot();
  const participant=snapshot.participants.find(item=>item.email===String(email||"").toLowerCase());
  if(!participant) return message("Participante não encontrado.",true);
  const pickedIds=new Set((participant.pickedGameIds||[]).map(Number));
  const games=[...snapshot.games].sort((a,b)=>new Date(a.inicio)-new Date(b.inicio));
  const complete=participant.status==="complete";
  $("adminParticipantModalTitle").textContent=participant.name;
  $("adminParticipantModalSummary").textContent=`Rodada ${snapshot.round} • ${participant.count}/${participant.total} palpites preenchidos`;
  $("adminParticipantModalStatus").textContent=complete?"Completo":participant.status==="not-started"?"Nenhum palpite":"Parcial";
  $("adminParticipantModalStatus").className=`admin-detail-status status-${participant.status}`;
  $("adminParticipantGames").innerHTML=games.map((game,index)=>{
    const hasPick=pickedIds.has(Number(game.id_jogo));
    const date=formatDate(game.inicio);
    return `<article class="admin-detail-game ${hasPick?"has-pick":"missing-pick"}"><span class="admin-detail-game-icon" aria-hidden="true">${hasPick?"✅":"❌"}</span><div><strong>Jogo ${index+1}: ${escapeHtml(teamDisplayName(game.time_casa))} × ${escapeHtml(teamDisplayName(game.time_fora))}</strong><small>${escapeHtml(date)} • ${hasPick?"Palpite preenchido":"Palpite pendente"}</small></div></article>`;
  }).join("") || `<p class="muted-note">Não há jogos cadastrados nesta rodada.</p>`;
  $("adminParticipantModal").classList.remove("hidden");
  document.body.classList.add("modal-open");
  $("adminParticipantModalClose")?.focus();
}

function closeAdminParticipantDetail(){
  $("adminParticipantModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

async function sendAdminReminder(){
  if(state.adminProgressAvailable===false) return message("O progresso dos palpites está indisponível. Atualize a ADM antes de preparar o lembrete.",true);
  const pending=state.adminSnapshot?.actionablePending||[];
  if(!pending.length){ message("Todos os jogos ainda abertos têm palpites registrados."); return; }
  const names=pending.map(item=>item.name).join(", ");
  const round=state.adminSnapshot.round;
  const close=state.adminSnapshot.closeAt?new Date(state.adminSnapshot.closeAt).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}):"em breve";
  const text=appendPoolLinkToWhatsAppMessage(`Olá! Ainda há palpites pendentes nos jogos abertos da Rodada ${round} do ${seasonLabels(state.seasonContext).appName}. Pendentes: ${names}. O próximo fechamento será ${close}. Por favor, concluam os palpites antes do prazo. Boa sorte!`,configuredPoolUrl());
  try{
    if(navigator.share) await navigator.share({title:`Bolão • Rodada ${round}`,text});
    else { await navigator.clipboard.writeText(text); message("Lembrete copiado. Agora cole no WhatsApp."); }
  }catch(err){ if(err?.name!=="AbortError") message("Não foi possível compartilhar o lembrete.",true); }
}

async function sendEarlierRoundReminder(round){
  const games=state.games.filter(game=>Number(game.rodada)===round && !locked(game));
  if(!games.length) return message("Não há palpites abertos nesta rodada.");
  if(!state.adminProgressAvailable) return message("O progresso dos palpites está indisponível. Atualize a ADM antes de preparar o lembrete.",true);
  const pending=state.participants.filter(profile=>games.some(game=>!state.adminPickProgress.some(pick=>Number(pick.id_jogo)===Number(game.id_jogo) && String(pick.user_id)===String(profile.user_id))));
  if(!pending.length) return message("Todos os jogos ainda abertos têm palpites registrados.");
  const closeAt=Math.min(...games.map(game=>new Date(game.inicio).getTime()-CONFIG.lockMinutesBefore*60000));
  const close=new Date(closeAt).toLocaleString("pt-BR",{weekday:"short",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});
  const names=pending.map(profile=>profile.nome).join(", ");
  const text=appendPoolLinkToWhatsAppMessage(`Olá! Ainda há palpites possíveis nos jogos reagendados da Rodada ${round}. Pendentes: ${names}. O próximo fechamento será ${close}. Confira seus palpites antes do prazo.`,configuredPoolUrl());
  try{
    if(navigator.share) await navigator.share({title:`Bolão • Rodada ${round}`,text});
    else {await navigator.clipboard.writeText(text);message("Lembrete copiado. Agora cole no WhatsApp.");}
  }catch(error){if(error?.name!=="AbortError") message("Não foi possível compartilhar o lembrete.",true);}
}

async function requestAdminPush(mode,details={}){
  if(state.adminProgressAvailable===false) throw new Error("O progresso dos palpites está indisponível. Atualize a ADM antes de preparar o lembrete.");
  const token=await sessionToken();
  const snapshot=state.adminSnapshot||buildAdminSnapshot();
  const response=await fetch("/.netlify/functions/enviar-lembrete-palpites",{
    method:"POST",
    headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json",Accept:"application/json"},
    body:JSON.stringify({mode,round:snapshot.round,leagueId:state.activeLeague?.liga_id,...details}),
  });
  const result=await response.json();
  if(!response.ok || !result?.ok){
    const error=new Error(result?.error||"Não foi possível preparar os lembretes.");
    error.code=result?.code; error.status=response.status;
    throw error;
  }
  return result;
}

function selectedAdminPushUsers(){
  return [...document.querySelectorAll('[data-admin-push-user]:checked')].map(input=>input.value);
}

function updateAdminPushSelection(){
  const selectable=[...document.querySelectorAll('[data-admin-push-user]:not(:disabled)')];
  const selected=selectedAdminPushUsers();
  $("adminPushSelectionCount").textContent=`${selected.length} selecionado${selected.length===1?"":"s"}`;
  $("adminPushSelectAll").checked=selectable.length>0 && selected.length===selectable.length;
  $("adminPushSelectAll").indeterminate=selected.length>0 && selected.length<selectable.length;
  $("adminPushReminderSend").disabled=!selected.length;
}

function closeAdminPushReminder(){
  $("adminPushReminderModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  (adminPushReminderReturnFocus||$("adminPushReminderAction"))?.focus();
  adminPushReminderReturnFocus=null;
}

function openAdminPushReminder(preview,selectedUserId=""){
  state.adminPushPreview=preview;
  const participants=preview.participants||[];
  $("adminPushReminderSummary").textContent=`Rodada ${state.adminPushRound||state.adminSnapshot.round} • ${preview.eligibleParticipants} participante${preview.eligibleParticipants===1?"":"s"} com notificações ativas`;
  $("adminPushParticipantList").innerHTML=participants.map(participant=>{
    const eligible=participant.eligibleDevices>0;
    const devices=eligible?`${participant.eligibleDevices} aparelho${participant.eligibleDevices===1?"":"s"}`:"Notificações não ativadas";
    const pendingLabel=participant.pendingOpenPicks===1?"1 palpite disponível":`${participant.pendingOpenPicks} palpites disponíveis`;
    const selected=eligible && (!selectedUserId || String(participant.userId)===String(selectedUserId));
    return `<label class="admin-push-participant${eligible?"":" is-unavailable"}"><input type="checkbox" data-admin-push-user value="${escapeHtml(participant.userId)}" ${selected?"checked":""} ${eligible?"":"disabled"}><span><strong>${escapeHtml(participant.name)}</strong><small>${pendingLabel} • ${devices}</small><em>${escapeHtml(participant.message)}</em></span></label>`;
  }).join("");
  $("adminPushReminderNote").textContent=preview.participantsWithoutNotifications?`${preview.participantsWithoutNotifications} participante${preview.participantsWithoutNotifications===1?"":"s"} aparece${preview.participantsWithoutNotifications===1?"":"m"} apenas para informação porque ainda não ativou notificações neste aparelho.`:"A situação será conferida novamente antes do envio.";
  $("adminPushReminderModal").classList.remove("hidden");
  document.body.classList.add("modal-open");
  updateAdminPushSelection();
  $("adminPushReminderClose")?.focus();
}

async function confirmAdminPushReminder(){
  const preview=state.adminPushPreview;
  const selectedUserIds=selectedAdminPushUsers();
  if(!preview || !selectedUserIds.length) return;
  const button=$("adminPushReminderSend");
  button.disabled=true; button.textContent="Enviando…";
  try{
    const result=await requestAdminPush("send",{round:state.adminPushRound||state.adminSnapshot.round,selectedUserIds,audienceVersion:preview.audienceVersion});
    closeAdminPushReminder();
    message(`${result.sent} notificação(ões) enviada(s) para ${result.selectedParticipants} participante(s).${result.expired?` ${result.expired} assinatura(s) expirada(s) foram desativadas.`:""}`,result.failed>0);
  }catch(error){
    message(error.message||"Não foi possível enviar os lembretes.",true);
    if(error.code==="audience_changed") closeAdminPushReminder();
  }finally{
    button.disabled=false; button.textContent="Enviar lembretes";
  }
}

async function sendAdminPushReminder(){
  const button=$("adminPushReminderAction");
  if(!button || button.disabled) return;
  button.disabled=true;
  const original=button.textContent;
  adminPushReminderReturnFocus=button;
  state.adminPushRound=state.adminSnapshot?.round;
  button.textContent="Verificando…";
  try{
    const preview=await requestAdminPush("preview");
    if(!preview.pendingParticipants){ message("Não há palpites ainda disponíveis pendentes nesta rodada."); return; }
    if(!preview.eligibleDevices){
      message(`${preview.pendingParticipants} participante(s) estão pendentes, mas nenhum ativou notificações.`,true);
      return;
    }
    openAdminPushReminder(preview);
  }catch(error){
    message(error.message||"Não foi possível enviar os lembretes.",true);
  }finally{
    button.disabled=false;
    button.textContent=original;
  }
}

async function previewEarlierRoundPush(round,button){
  if(!Number.isInteger(round) || !button || button.disabled) return;
  button.disabled=true;
  const original=button.textContent;
  adminPushReminderReturnFocus=button;
  state.adminPushRound=round;
  button.textContent="Verificando…";
  try{
    const preview=await requestAdminPush("preview",{round});
    if(!preview.pendingParticipants) return message("Não há palpites ainda disponíveis pendentes nesta rodada.");
    if(!preview.eligibleDevices) return message(`${preview.pendingParticipants} participante(s) estão pendentes, mas nenhum ativou notificações.`,true);
    openAdminPushReminder(preview);
  }catch(error){message(error.message||"Não foi possível preparar os lembretes.",true);}
  finally{button.disabled=false;button.textContent=original;}
}

async function sendAdminPushReminderForParticipant(userId,button){
  if(!userId || !button || button.disabled) return;
  button.disabled=true;
  const original=button.innerHTML;
  adminPushReminderReturnFocus=button;
  state.adminPushRound=state.adminSnapshot?.round;
  button.textContent="Verificando…";
  try{
    const preview=await requestAdminPush("preview");
    const participant=(preview.participants||[]).find(item=>String(item.userId)===String(userId));
    if(!participant){ message("Este participante não possui palpites disponíveis pendentes."); return; }
    if(!participant.eligibleDevices){ message("Este participante não possui notificações ativas.",true); return; }
    openAdminPushReminder(preview,userId);
  }catch(error){
    message(error.message||"Não foi possível preparar a notificação.",true);
  }finally{
    button.disabled=false;
    button.innerHTML=original;
  }
}

function currentAdminRoundSummary(){
  if(!isAdminUser()) return {available:false,reason:"unauthorized"};
  calculateRanking();
  const currentRound=currentRoundNumber();
  const currentLifecycle=roundLifecycleSummary(state.games.filter(game=>Number(game?.rodada)===currentRound));
  if(currentLifecycle.live>0) return {available:false,reason:"live"};
  const candidate=latestRoundHighlightsCandidate(Infinity);
  if(!candidate) return {available:false,reason:"no-results"};
  const highlights=buildRoundHighlights(Number(candidate.round));
  return buildAdminRoundSummary({
    round:candidate.round,
    lifecycle:highlights.lifecycle,
    facts:highlights.facts.group,
    ranking:state.ranking
  });
}

function closeAdminRoundShare(){
  $("adminRoundShareModal")?.classList.add("hidden");
  document.body.classList.remove("modal-open");
  adminRoundShareOriginalText="";
  const target=adminRoundShareReturnFocus;
  adminRoundShareReturnFocus=null;
  target?.focus?.();
}

function openAdminRoundShare(trigger){
  const summary=currentAdminRoundSummary();
  if(!summary.available) return message("O resumo estará disponível quando houver resultados válidos e nenhum jogo ao vivo.",true);
  adminRoundShareOriginalText=summary.text;
  adminRoundShareReturnFocus=trigger||document.activeElement;
  $("adminRoundShareTitle").textContent=`Resumo da Rodada ${summary.round}`;
  $("adminRoundShareStatus").textContent=summary.isProvisional?"PROVISÓRIO":"CONSOLIDADO";
  $("adminRoundShareStatus").className=`admin-round-share-status ${summary.isProvisional?"is-provisional":"is-complete"}`;
  $("adminRoundShareContext").textContent=summary.isProvisional
    ? `${summary.consideredGames} de ${summary.totalGames} jogos concluídos • ${summary.postponedGames} adiados`
    : `${summary.consideredGames} jogos considerados • resultados consolidados`;
  $("adminRoundShareMessage").value=summary.text;
  $("adminRoundShareModal")?.classList.remove("hidden");
  document.body.classList.add("modal-open");
  setTimeout(()=>$('adminRoundShareMessage')?.focus(),40);
}

function restoreAdminRoundShare(){
  if($("adminRoundShareMessage")) $("adminRoundShareMessage").value=adminRoundShareOriginalText;
  message("Texto original restaurado.");
}

async function copyAdminRoundShare(){
  const text=String($("adminRoundShareMessage")?.value||"").trim();
  if(!text) return message("O resumo não pode ficar vazio.",true);
  await copyTextWithFallback(text);
  message("Resumo da rodada copiado.");
}

async function shareAdminRoundSummary(){
  const text=String($("adminRoundShareMessage")?.value||"").trim();
  if(!text) return message("O resumo não pode ficar vazio.",true);
  try{
    if(navigator.share) await navigator.share({title:$("adminRoundShareTitle")?.textContent||"Resumo da rodada",text});
    else { await copyTextWithFallback(text); message("Resumo copiado. Agora cole no aplicativo desejado."); }
  }catch(err){ if(err?.name!=="AbortError") message("Não foi possível compartilhar o resumo da rodada.",true); }
}

function goToNextAdminRound(){
  const current=state.adminSnapshot?.round || currentRoundNumber();
  const rounds=[...new Set(state.games.map(game=>Number(game.rodada)).filter(Number.isFinite))].sort((a,b)=>a-b);
  const next=rounds.find(round=>round>current);
  navigateTo("games");
  const select=$("roundSelect");
  if(next && select){ select.value=String(next); renderGames(); message(`Rodada ${next} aberta para consulta.`); }
  else message("Ainda não há uma rodada posterior cadastrada.");
}

function configuredPoolUrl(){
  const configured=String(CONFIG.bolaoUrl||"").trim();
  if(configured) return configured.endsWith("/")?configured:`${configured}/`;
  return `${window.location.origin}/`;
}

async function copyTextWithFallback(text){
  if(navigator.clipboard?.writeText){
    await navigator.clipboard.writeText(text);
    return;
  }
  const area=document.createElement("textarea");
  area.value=text;
  area.setAttribute("readonly","");
  area.style.position="fixed";
  area.style.opacity="0";
  document.body.appendChild(area);
  area.select();
  const copied=document.execCommand("copy");
  area.remove();
  if(!copied) throw new Error("Não foi possível copiar automaticamente.");
}

async function copyPoolLink(){
  await copyTextWithFallback(configuredPoolUrl());
  message("Link do bolão copiado!");
}

function diagnosticStatusLabel(status){
  if(status==="online") return ["🟢","Online"];
  if(status==="degraded") return ["🟠","Atenção"];
  if(status==="standby") return ["⚪","Em espera"];
  return ["⚪","Indeterminado"];
}
function diagnosticProviderName(provider){
  return provider==="api-football" ? "API-Football" : "Fonte esportiva";
}
function diagnosticProviderPresentation(d){
  return {
    provider:"api-football",
    activeName:diagnosticProviderName("api-football"),
    active:d?.services?.apiFootball,
  };
}
function diagnosticServiceLabel(item){
  if(item?.dataStatus==="delayed") return ["🟠","Online · dados atrasados"];
  if(item?.dataStatus==="unknown" && item?.status==="online") return ["🟡","Online · dados indeterminados"];
  return diagnosticStatusLabel(item?.status);
}
function diagnosticDate(value){ return value ? new Intl.DateTimeFormat("pt-BR",{dateStyle:"short",timeStyle:"medium"}).format(new Date(value)) : "—"; }
function diagnosticDuration(value){ return Number.isFinite(Number(value)) ? `${(Number(value)/1000).toFixed(Number(value)>=1000?1:2)} s` : "—"; }
function diagnosticCacheStatus(cache){
  if(!cache?.available) return ["🔴","Ausente"];
  if(cache.status==="fresh") return ["🟢","Válido"];
  if(cache.status==="stale") return ["🟡","Antigo"];
  return ["🟠","Expirado"];
}
function diagnosticCheckDetail(check){
  if(check?.detail==null || check.detail==="") return "";
  return `<small>${escapeHtml(String(check.detail))}</small>`;
}
function diagnosticAge(value){
  if(value==null) return "—";
  const min=Math.max(0,Math.floor(value/60000));
  if(min<1) return "agora"; if(min<60) return `${min} min`;
  const h=Math.floor(min/60); return h<48?`${h} h`:`${Math.floor(h/24)} d`;
}
async function fetchAdminDiagnostic(){
  const {data:{session}}=await sb.auth.getSession();
  if(!session?.access_token) throw new Error("Sessão administrativa expirada.");
  const response=await fetch("/.netlify/functions/diagnostico-sistema",{cache:"no-store",headers:{Authorization:`Bearer ${session.access_token}`,Accept:"application/json"}});
  const result=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(result.error||"Não foi possível obter o diagnóstico.");
  return result;
}
async function renderAdminDiagnostic(){
  if(!isAdminUser()) return;
  const content=$("adminDiagnosticContent"), badge=$("adminDiagnosticBadge");
  if(!content) return;
  if(!content.dataset.adminLoaded) content.innerHTML='<p class="muted-note">Consultando a saúde do sistema…</p>';
  if(badge){ badge.textContent="Verificando…"; badge.className="admin-diagnostic-badge"; }
  try{
    const d=await fetchAdminDiagnostic();
    const providerView=diagnosticProviderPresentation(d);
    const services=Object.entries({"Supabase":d.services.supabase,"Netlify Functions":d.services.netlifyFunctions,[`${providerView.activeName} · fonte oficial`]:providerView.active});
    const last=d.sync.last, lastSuccess=d.sync.lastSuccess;
    const quota=d.sync.quota||{};
    const quotaHtml=providerView.provider==="api-football"?`<div><span>Cota diária restante</span><strong>${quota.dailyRemaining??"—"} / ${quota.dailyLimit??"—"}</strong></div><div><span>Cota por minuto restante</span><strong>${quota.minuteRemaining??"—"} / ${quota.minuteLimit??"—"}</strong></div>`:"";
    const [cacheIcon,cacheLabel]=diagnosticCacheStatus(d.cache);
    const earlierSchedule=pendingEarlierRounds().flatMap(round=>state.games.filter(game=>Number(game.rodada)===round && !isFinished(game) && !isCancelled(game)));
    const awaitingDate=earlierSchedule.filter(isUndatedPostponement).length;
    const provisionalDates=earlierSchedule.filter(game=>game.situacao_agendamento==="provisorio").length;
    setAdminContent(content,`
      <div class="diagnostic-health-grid">${services.map(([name,item])=>{const [icon,label]=diagnosticServiceLabel(item);return `<article><span>${escapeHtml(name)}</span><strong>${icon} ${label}</strong></article>`}).join("")}</div>
      <small class="diagnostic-note">A API-Football é a fonte esportiva oficial exclusiva.</small>
      <div class="diagnostic-section"><h3>Agenda de rodadas anteriores</h3><p class="muted-note">Saúde da API e confirmação do calendário são verificações diferentes. ${earlierSchedule.length} jogo${earlierSchedule.length===1?"":"s"} pendente${earlierSchedule.length===1?"":"s"}; ${provisionalDates} data${provisionalDates===1?"":"s"} em verificação; ${awaitingDate} sem nova data.</p></div>
      ${d.sportsData?.status==="delayed"?`<div class="diagnostic-data-alert" role="alert"><strong>⚠ Dados esportivos aguardando atualização</strong><p>${Number(d.sportsData.delayedCount)||0} jogo(s) permanecem agendados mais de ${Number(d.sportsData.thresholdMinutes)||30} minutos após o início informado. A API pode estar online sem ter publicado o conteúdo atual.</p><ul>${(d.sportsData.delayedGames||[]).slice(0,6).map(game=>`<li>${escapeHtml(teamDisplayName(game.home))} × ${escapeHtml(teamDisplayName(game.away))} · ${diagnosticDate(game.kickoff)}</li>`).join("")}</ul></div>`:""}
      <div class="diagnostic-section"><h3>Sincronização</h3><div class="diagnostic-metrics">
        <div><span>Última execução</span><strong>${diagnosticDate(last?.criado_em)}</strong></div>
        <div><span>Resultado</span><strong>${last?(last.sucesso?"🟢 Sucesso":"🔴 Erro"):"—"}</strong></div>
        <div><span>Próxima verificação</span><strong>${diagnosticDate(d.sync.nextScheduledCheck)}</strong></div>
      </div><small>${escapeHtml(d.sync.scheduleMode)}</small></div>
      ${d.cache.lookup==="latest-fallback"?`<small class="diagnostic-cache-warning">⚠ Cache localizado pelo registro mais recente; o identificador esperado para ${escapeHtml(providerView.activeName)} é ${escapeHtml(d.cache.expectedId||"—")}.</small>`:""}
      <details class="admin-secondary-details"><summary>Detalhes técnicos</summary>
      <div class="diagnostic-section"><h3>Detalhes da última sincronização</h3><div class="diagnostic-metrics">
        <div><span>Duração</span><strong>${diagnosticDuration(last?.duracao_ms)}</strong></div><div><span>Jogos atualizados</span><strong>${last?.jogos_atualizados??"—"}</strong></div>
        <div><span>Chamadas nesta execução</span><strong>${last?.chamadas_api??"—"} / 8</strong></div>
      ${quotaHtml}</div></div>
      <div class="diagnostic-section"><h3>Banco e cache</h3><div class="diagnostic-metrics">
        <div><span>Jogos cadastrados</span><strong>${d.database.jogos.count??"—"}</strong></div><div><span>Palpites registrados</span><strong>${d.database.palpites.count??"—"}</strong></div>
        <div><span>Participantes</span><strong>${d.database.participantes.count??"—"}</strong></div><div><span>Cache da tabela</span><strong>${cacheIcon} ${cacheLabel}</strong></div>
        <div><span>Atualização do cache</span><strong>${diagnosticDate(d.cache.updatedAt)}</strong></div><div><span>Idade do cache</span><strong>${diagnosticAge(d.cache.ageMs)}</strong></div>
        <div><span>Clubes no cache</span><strong>${d.cache.clubs??"—"}</strong></div><div><span>Rodada atual do Bolão</span><strong>${state.games.length?currentRoundNumber():"—"}</strong></div>
        <div><span>Identificador</span><strong>${escapeHtml(d.cache.id||"—")}</strong></div><div><span>Origem</span><strong>${escapeHtml(d.cache.source||"—")}</strong></div>
      </div></div>
      <div class="diagnostic-section"><div class="diagnostic-autotest-head"><h3>Autoteste detalhado</h3><strong>${d.autotest.score}/100</strong></div><div class="diagnostic-checks">${d.autotest.checks.map(c=>`<div class="${c.ok?"ok":"fail"}"><span>${c.ok?"✔":"✕"}</span><span>${escapeHtml(c.label)}${diagnosticCheckDetail(c)}</span></div>`).join("")}</div></div>
      <div class="diagnostic-section"><h3>Logs recentes</h3><div class="diagnostic-log-list">${d.logs.slice(0,8).map(log=>`<div><span>${diagnosticDate(log.criado_em)}</span><strong>${log.sucesso?"🟢":"🔴"} ${escapeHtml(log.origem||"sincronização")}</strong><small>${escapeHtml(diagnosticProviderName(log?.detalhes?.provider))} • ${log.sucesso?`${log.jogos_atualizados??0} jogos • ${diagnosticDuration(log.duracao_ms)}`:escapeHtml(log.erro||"Falha sem detalhes")}</small></div>`).join("")||'<p class="muted-note">Nenhum log disponível.</p>'}</div></div>
      </details>
      <div class="diagnostic-actions"><button id="diagnosticRefreshBtn" class="secondary" type="button">🔄 Refazer diagnóstico</button><button id="diagnosticSyncBtn" class="primary" type="button">⚽ Sincronizar jogos</button><button id="diagnosticExportBtn" class="secondary" type="button">📥 Exportar logs</button></div>
      <small class="diagnostic-note">A disponibilidade da fonte oficial é inferida apenas por seus próprios logs para não consumir cota; a atualidade do conteúdo é verificada separadamente nos jogos armazenados.</small>`);
    const sportsDelayed=d.sportsData?.status==="delayed";
    state.adminDiagnosticSummary={score:Number(d.autotest.score)||0,label:sportsDelayed?"Dados atrasados":d.cache.lookup==="latest-fallback"?"Cache em verificação":d.autotest.score>=90?"Saudável":d.autotest.score>=70?"Atenção":"Problemas",warning:sportsDelayed||Number(d.autotest.score)<90||d.cache.lookup==="latest-fallback"};
    renderAdminControlCenter();
    renderAdminSystemSignals();
    if(badge){ badge.textContent=state.adminDiagnosticSummary.label; badge.className=`admin-diagnostic-badge ${d.autotest.score<70?"is-error":state.adminDiagnosticSummary.warning?"is-warning":"is-ok"}`; }
    $("diagnosticRefreshBtn")?.addEventListener("click",renderAdminDiagnostic);
    $("diagnosticSyncBtn")?.addEventListener("click",async e=>{await syncGames(e.currentTarget); await renderAdminDiagnostic();});
    $("diagnosticExportBtn")?.addEventListener("click",()=>{
      const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),diagnostic:d},null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`bolao-diagnostico-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    });
  }catch(error){
    setAdminContent(content,`<div class="diagnostic-error"><strong>🔴 Não foi possível concluir o diagnóstico</strong><p>${escapeHtml(error.message||"Erro desconhecido")}</p><button id="diagnosticRetryBtn" class="secondary" type="button">Tentar novamente</button></div>`);
    state.adminDiagnosticSummary={score:0,label:"Indisponível",warning:true};
    renderAdminControlCenter();
    renderAdminSystemSignals();
    if(badge){badge.textContent="Indisponível";badge.className="admin-diagnostic-badge is-error";}
    $("diagnosticRetryBtn")?.addEventListener("click",renderAdminDiagnostic);
  }
}

async function handleAdminQuickAction(event){
  const button=event.target.closest("[data-admin-quick-action]");
  if(!button || button.disabled) return;
  const action=button.dataset.adminQuickAction;
  const status=button.closest(".admin-area")?.querySelector(".admin-quick-action-status") || $("adminQuickActionStatus");
  try{
    button.classList.add("is-busy");
    button.disabled=true;
    if(status) status.textContent="Executando ação…";
    if(action==="sync") await syncGames(button);
    else if(action==="temporary-ranking") openTemporaryRanking(button,{allowUnavailable:true});
    else if(action==="share-round") openAdminRoundShare(button);
    else if(action==="next-round") goToNextAdminRound();
    else if(action==="copy-pool-link") await copyPoolLink();
    if(status) status.textContent="Ação concluída. Os dados do painel permanecem sincronizados.";
  }catch(err){
    if(status) status.textContent=err.message||"Não foi possível concluir a ação.";
    message(err.message||"Não foi possível concluir a ação.",true);
  }finally{
    button.classList.remove("is-busy");
    button.disabled=false;
    renderAdminQuickActions();
  }
}

async function handleAdminAction(){
  const action=$("adminAttentionAction")?.dataset.action;
  if(action==="reminder") return sendAdminReminder();
  if(action==="ranking") return navigateTo("ranking");
  if(action==="games") return navigateTo("games");
  if(action==="refresh") return refresh();
}

async function refresh(){
  const button=$("refreshBtn");
  if(button){ button.disabled=true; button.textContent="Recarregando…"; }
  try{
    await loadData();
    renderGames(); renderRanking(); renderStats(); renderHome();
    renderAdminAttention(); renderAdminRoundStatus(); renderAdminQuickActions(); renderAdminParticipants(); renderAdminDiagnostic(); renderAdminExecutiveDashboard(); renderAdminAudit(); renderAdminRecoveryProtection();
    message("Dados recarregados.");
  }catch(err){
    message(err.message||"Não foi possível recarregar os dados.",true);
    throw err;
  }finally{
    if(button){ button.disabled=false; button.textContent="↻ Recarregar ranking"; }
  }
}

async function refreshAllAdminData(){
  const button=$("adminRefreshBtn");
  const label=button?.querySelector(".admin-refresh-label");
  const feedback=$("adminRefreshFeedback");
  if(!button || button.disabled) return;

  button.disabled=true;
  button.classList.add("is-refreshing");
  if(label) label.textContent="Recarregando…";
  if(feedback) feedback.textContent="Consultando jogos, palpites, ranking, estatísticas e participantes…";

  const modules=[];
  const reading=captureAdminReadingPosition();
  try{
    await loadData();
    const renderers=[
      ["jogos",renderGames],
      ["ranking",renderRanking],
      ["estatísticas",renderStats],
      ["Central de Atenção",renderAdminAttention],
      ["Situação da Rodada",renderAdminRoundStatus],
      ["Central de Ações",renderAdminQuickActions],
      ["participantes",renderAdminParticipants],
      ["Dashboard Executivo",renderAdminExecutiveDashboard],
      ["Auditoria",renderAdminAudit],
      ["Proteção de recuperação",renderAdminRecoveryProtection]
    ];
    for(const [name,renderer] of renderers){
      try{ await renderer(); }
      catch(err){ modules.push(name); console.warn(`Falha ao atualizar ${name}.`,err); }
    }
    updateAdminExperience(state.adminSnapshot || buildAdminSnapshot());
    restoreAdminReadingPosition(reading);
    adminLastBackgroundRefresh=Date.now();
    const time=new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
    const autoStatus=$("adminAutoRefreshStatus");
    if(autoStatus) autoStatus.textContent=`Atualizado manualmente às ${time}`;
    if(modules.length){
      const warning=`Dados carregados, mas houve falha em: ${modules.join(", ")}.`;
      if(feedback) feedback.textContent=`⚠️ ${warning}`;
      message(warning,true);
    }else{
      if(feedback) feedback.textContent=`✅ Todos os dados atualizados às ${time}`;
      message("Os dados do painel foram recarregados.");
    }
  }catch(err){
    if(feedback) feedback.textContent=`⚠️ ${err.message||"Não foi possível atualizar os dados."}`;
    message(err.message||"Não foi possível atualizar os dados.",true);
  }finally{
    button.disabled=false;
    button.classList.remove("is-refreshing");
    if(label) label.textContent="Recarregar painel";
  }
}

async function syncGames(triggerButton=null){
  const profileBtn=$("syncGamesBtn");
  const btn=triggerButton || profileBtn;
  const originalText=btn?.textContent;
  if(btn){ btn.disabled=true; btn.textContent=triggerButton?"Sincronizando…":"Sincronizando…"; }
  if(profileBtn && profileBtn!==btn) profileBtn.disabled=true;
  if($("adminSyncResult")) $("adminSyncResult").textContent="";
  try{
    const {data:{session}}=await sb.auth.getSession();
    if(!session?.access_token) throw new Error("Sua sessão expirou. Entre novamente para sincronizar.");
    const response=await fetch("/.netlify/functions/sincronizar-jogos",{
      method:"POST",
      headers:{"Authorization":`Bearer ${session.access_token}`,"Accept":"application/json"}
    });
    const result=await response.json();
    if(!response.ok||!result.ok) throw new Error(result.error||result.message||"Falha na sincronização");
    state.lastSyncReport=result;
    const repaired=Number(result.repairedCount)||0;
    if($("adminSyncResult")) $("adminSyncResult").textContent=`${result.imported} jogos atualizados${repaired?` • ${repaired} inconsistência${repaired===1?"":"s"} reparada${repaired===1?"":"s"}`:""}.`;
    await refresh();
    message(`${result.imported} jogos sincronizados${repaired?` e ${repaired} inconsistência${repaired===1?"":"s"} reparada${repaired===1?"":"s"}`:""}.`);
  }catch(err){
    if($("adminSyncResult")) $("adminSyncResult").textContent=err.message;
    message(err.message,true);
    throw err;
  }finally{
    if(btn){ btn.disabled=false; btn.textContent=originalText||"Sincronizar jogos agora"; }
    if(profileBtn){ profileBtn.disabled=false; if(profileBtn===btn) profileBtn.textContent="Sincronizar jogos agora"; }
  }
}


// v4.6.0 — refinamento da experiência administrativa
let adminAutoRefreshTimer=null;
let adminLastBackgroundRefresh=0;
let adminPendingFilter="all";
let adminPendingSort="name";

function setAnimatedText(id,value){
  const element=$(id);
  if(!element) return;
  const next=String(value);
  if(element.textContent===next) return;
  element.textContent=next;
  element.classList.remove("admin-value-updated");
  requestAnimationFrame(()=>element.classList.add("admin-value-updated"));
  setTimeout(()=>element.classList.remove("admin-value-updated"),650);
}

function updateAdminExperience(snapshot=state.adminSnapshot || buildAdminSnapshot()){
  if(!isAdminUser() || !snapshot) return;
  const now=Date.now();
  const nextGame=[...snapshot.games]
    .filter(game=>!isFinished(game) && new Date(game.inicio).getTime()>now)
    .sort((a,b)=>new Date(a.inicio)-new Date(b.inicio))[0];
  setAnimatedText("adminSmartNext",nextGame?formatRemaining(new Date(nextGame.inicio).getTime()-now):(snapshot.roundFinished?"Rodada encerrada":"Sem jogo agendado"));

  const attentionBadge=$("adminNavAttentionBadge");
  if(attentionBadge){
    attentionBadge.textContent=snapshot.progressAvailable===false?"—":String(snapshot.actionablePending.length);
    attentionBadge.classList.toggle("hidden",snapshot.progressAvailable!==false && snapshot.actionablePending.length===0);
    attentionBadge.classList.toggle("is-urgent",snapshot.progressAvailable!==false && Boolean(snapshot.remaining!=null && snapshot.remaining<=2*3600000));
  }
  const liveCount=snapshot.games.filter(game=>adminGamePhase(game,now)==="live").length;
  const roundBadge=$("adminNavRoundBadge");
  if(roundBadge){
    roundBadge.textContent=liveCount?String(liveCount):"•";
    roundBadge.classList.toggle("hidden",liveCount===0);
    roundBadge.classList.toggle("is-live",liveCount>0);
  }
}

const ADMIN_CARD_IDS=["adminAttentionCard","adminRoundCard","adminLeaguesCard","adminParticipantsCard","adminDiagnosticCard","adminAuditCard","adminRecoveryCard","adminExecutiveCard"];

function setAdminCardCollapsed(card,collapsed,{animate=true}={}){
  if(!card) return;
  const alreadyCollapsed=card.classList.contains("is-collapsed");
  const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const shouldAnimate=animate && !reduceMotion && alreadyCollapsed!==collapsed && card.isConnected;
  const content=[...card.children].filter(child=>!child.matches("[data-admin-card-header]"));

  card.getAnimations?.().forEach(animation=>animation.cancel());
  content.forEach(child=>child.getAnimations?.().forEach(animation=>animation.cancel()));

  if(!shouldAnimate){
    card.classList.toggle("is-collapsed",collapsed);
  }else{
    const startHeight=card.getBoundingClientRect().height;
    card.style.height=`${startHeight}px`;
    card.style.overflow="hidden";
    card.classList.toggle("is-collapsed",collapsed);
    const endHeight=card.scrollHeight;

    card.animate(
      [{height:`${startHeight}px`},{height:`${endHeight}px`}],
      {duration:collapsed?250:340,easing:"cubic-bezier(.22,.8,.26,1)"}
    ).onfinish=()=>{
      card.style.height="";
      card.style.overflow="";
    };

    if(!collapsed){
      content.forEach((child,index)=>child.animate(
        [{opacity:0,transform:"translateY(-8px)"},{opacity:1,transform:"translateY(0)"}],
        {duration:260,delay:55+Math.min(index*18,90),easing:"cubic-bezier(.22,.8,.26,1)",fill:"both"}
      ));
    }else{
      content.forEach(child=>child.animate(
        [{opacity:1,transform:"translateY(0)"},{opacity:0,transform:"translateY(-5px)"}],
        {duration:150,easing:"ease-out"}
      ));
    }
  }

  const toggle=card.querySelector("[data-admin-collapse]");
  if(toggle){
    toggle.setAttribute("aria-expanded",String(!collapsed));
    toggle.textContent="⌃";
    const title=card.querySelector("h2")?.textContent?.trim() || "card";
    toggle.setAttribute("aria-label",`${collapsed?"Expandir":"Aberto:"} ${title}`);
  }
}

function adminAreaForCard(targetId){
  return $(targetId)?.closest("[data-admin-group]")?.dataset.adminGroup || "round";
}

function showAdminArea(targetId=null,{scroll=true}={}){
  const target=targetId?$(targetId):null;
  const group=target?.closest("[data-admin-group]");
  document.querySelectorAll("[data-admin-group]").forEach(item=>item.classList.toggle("hidden",Boolean(group)&&item!==group));
  ADMIN_CARD_IDS.filter(id=>!group || adminAreaForCard(id)===group.dataset.adminGroup).forEach(id=>setAdminCardCollapsed($(id),true,{animate:false}));
  document.querySelectorAll("[data-admin-group]").forEach(item=>{if(!group || item===group)item.querySelectorAll(":scope > details").forEach(detail=>{detail.open=false;});});
  setAdminQuickNavActive(target?.id || null);
  if(scroll) (group || document.querySelector("[data-admin-group]"))?.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"start"});
}

function expandOnlyAdminCard(targetId,{scroll=false,animate=true,filter=true}={}){
  const target=$(targetId) || $("adminAttentionCard");
  if(!target) return;
  const area=adminAreaForCard(target.id);
  const wasVisible=!target.closest("[data-admin-group]")?.classList.contains("hidden") && !target.classList.contains("is-collapsed");
  if(filter){
    document.querySelectorAll("[data-admin-group]").forEach(group=>group.classList.toggle("hidden",group.dataset.adminGroup!==area));
    setAdminQuickNavActive(target.id);
  }
  setAdminCardCollapsed(target,false,{animate});
  if(target.id==="adminLeaguesCard" && !wasVisible && isAdminUser()) refreshAdminLeagues();
  if(scroll) target.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"start"});
}

function collapseAdminCard(card,{animate=true}={}){
  if(!card || card.classList.contains("is-collapsed")) return;
  setAdminCardCollapsed(card,true,{animate});
  // Collapsing a card does not change the selected task area.
}

function toggleAdminCard(card,{scroll=true}={}){
  if(!card) return;
  if(card.classList.contains("is-collapsed")) expandOnlyAdminCard(card.id,{scroll,filter:false});
  else collapseAdminCard(card);
}

function setupAdminCollapsedSizing(){
  const root=$("adminTab");
  if(!root) return;
  let queued=false,lastWidth=0;
  const update=()=>{
    queued=false;
    const width=root.getBoundingClientRect().width;
    if(!width) return;
    const measure=document.createElement("div");
    measure.className="admin-area";
    measure.setAttribute("aria-hidden","true");
    measure.inert=true;
    Object.assign(measure.style,{position:"absolute",visibility:"hidden",pointerEvents:"none",width:`${width}px`,left:"0",top:"0"});
    for(const id of ADMIN_CARD_IDS){
      const card=$(id),header=card?.querySelector("[data-admin-card-header]");
      if(!header) continue;
      const copy=card.cloneNode(false);
      copy.removeAttribute("id");
      copy.classList.add("is-collapsed");
      Object.assign(copy.style,{height:"auto",minHeight:"0",overflow:"visible"});
      const heading=header.cloneNode(true);
      heading.style.minHeight="0";
      heading.querySelectorAll("[id]").forEach(item=>item.removeAttribute("id"));
      copy.append(heading);measure.append(copy);
    }
    root.append(measure);
    const height=Math.ceil(Math.max(0,...[...measure.children].map(card=>card.getBoundingClientRect().height)));
    measure.remove();
    if(height && root.style.getPropertyValue("--admin-collapsed-height")!==`${height}px`)root.style.setProperty("--admin-collapsed-height",`${height}px`);
  };
  const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
  new MutationObserver(records=>{if(records.some(record=>record.target.closest?.("[data-admin-card-header]") || record.type==="attributes" && record.target.matches?.("[data-admin-group],.card")))schedule();}).observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["class"]});
  new ResizeObserver(entries=>{const width=entries[0]?.contentRect.width;if(width!==lastWidth){lastWidth=width;schedule();}}).observe(root);
  document.fonts?.ready.then(schedule);
  schedule();
}

function setupAdminCollapsibleCards(){
  setupAdminCollapsedSizing();
  showAdminArea(null,{scroll:false});
  document.querySelectorAll("[data-admin-collapse]").forEach(toggle=>{
    const card=$(toggle.dataset.adminCollapse);
    if(!card) return;
    toggle.onclick=event=>{
      event.stopPropagation();
      toggleAdminCard(card,{scroll:true});
    };
    card.querySelector("[data-admin-card-header]")?.addEventListener("click",event=>{
      if(event.target.closest("button,a,input,label,select,textarea")) return;
      toggleAdminCard(card,{scroll:true});
    });
  });
}

async function refreshAdminSilently(reason="automática"){
  if(!isAdminUser() || document.hidden || $("adminTab")?.classList.contains("hidden")) return;
  const status=$("adminAutoRefreshStatus");
  if(status) status.textContent="Atualizando dados…";
  const reading=captureAdminReadingPosition();
  try{
    await loadData();
    renderGames(); renderRanking(); renderStats(); renderHome();
    renderAdminAttention(); renderAdminRoundStatus(); renderAdminQuickActions(); renderAdminParticipants(); renderAdminExecutiveDashboard(); renderAdminAudit();
    await Promise.allSettled([renderAdminDiagnostic(),renderAdminRecoveryProtection()]);
    restoreAdminReadingPosition(reading);
    adminLastBackgroundRefresh=Date.now();
    if(status) status.textContent=`Atualizado automaticamente às ${new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}`;
  }catch(err){
    console.warn(`Falha na atualização ${reason} do painel ADM.`,err);
    if(status) status.textContent="Atualização automática indisponível";
  }
}

function startAdminAutoRefresh(){
  if(adminAutoRefreshTimer) return;
  adminLastBackgroundRefresh=Date.now();
  adminAutoRefreshTimer=setInterval(()=>refreshAdminSilently(),60000);
}

function stopAdminAutoRefresh(){
  if(adminAutoRefreshTimer){ clearInterval(adminAutoRefreshTimer); adminAutoRefreshTimer=null; }
}

let adminNavObserver=null;

function setAdminQuickNavActive(targetId){
  const area=targetId?adminAreaForCard(targetId):null;
  const labels={round:"Rodada",participants:"Participantes",leagues:"Ligas",system:"Sistema"};
  if($("adminFilterStatus")) $("adminFilterStatus").textContent=area?`Mostrando ${labels[area]} · toque novamente para mostrar todas as áreas.`:"Mostrando todas as áreas.";
  document.querySelectorAll("#adminQuickNav [data-admin-area]").forEach(button=>{
    const active=button.dataset.adminArea===area;
    button.classList.toggle("active",active);
    button.setAttribute("aria-pressed",String(active));
    button.removeAttribute("aria-current");
  });
}

function scrollToAdminSection(targetId){
  expandOnlyAdminCard(targetId,{scroll:true});
}

function setupAdminQuickNavigation(){
  ["wheel","touchstart","pointerdown","keydown"].forEach(type=>document.addEventListener(type,()=>{adminReadingRevision++;},{passive:true,capture:true}));
  const nav=$("adminQuickNav");
  if(!nav) return;
  const handleTargetClick=event=>{
    const button=event.target.closest("[data-admin-target]");
    if(button){
      if(button.dataset.adminArea) showAdminArea(button.classList.contains("active")?null:button.dataset.adminTarget);
      else scrollToAdminSection(button.dataset.adminTarget);
    }
  };
  nav.onclick=handleTargetClick;
  if($("adminControlCenter")) $("adminControlCenter").onclick=handleTargetClick;
  if($("adminSystemSignals")) $("adminSystemSignals").onclick=handleTargetClick;
  document.querySelectorAll("[data-admin-back-to-nav]").forEach(button=>{
    button.onclick=()=>{
      const topAnchor=$("adminTopAnchor") || $("adminTab") || nav;
      topAnchor.scrollIntoView({behavior:"smooth",block:"start"});
      setTimeout(()=>{
        nav.scrollLeft=0;
        nav.querySelector(".admin-quick-nav-button.active")?.focus({preventScroll:true});
      },450);
    };
  });
  adminNavObserver?.disconnect();
  adminNavObserver=null;
}

function focusFavoriteTeamInStandings(attempt=0,expandFavorite=false){
  const favoriteKey=normalizeTeamKey(state.participant?.time_favorito || "");
  if(!favoriteKey) return;
  const rows=[...document.querySelectorAll("#standingsBody .standings-row, #standingsMobileList .standings-mobile-card")];
  const target=rows.find(row=>{
    const rowKey=String(row.dataset.teamKey||"");
    return (!expandFavorite || row.getClientRects().length>0) && (rowKey===favoriteKey || rowKey.includes(favoriteKey) || favoriteKey.includes(rowKey));
  });
  if(target){
    if(expandFavorite && target.matches(".standings-mobile-card")){
      const summary=target.querySelector(".standings-card-summary");
      if(summary?.getAttribute("aria-expanded")!=="true") summary?.click();
    }
    target.classList.add("is-favorite-standing-pulse");
    target.scrollIntoView({behavior:"smooth",block:"center",inline:"nearest"});
    setTimeout(()=>target.classList.remove("is-favorite-standing-pulse"),1800);
    return;
  }
  if(attempt<12) setTimeout(()=>focusFavoriteTeamInStandings(attempt+1,expandFavorite),180);
}

function updateBottomNavigationMotion(tabName){
  const items=[...document.querySelectorAll(".bottom-nav-item")];
  const activeIndex=items.findIndex(item=>item.dataset.tab===tabName);
  const nav=document.querySelector(".bottom-nav");
  if(nav && activeIndex>=0){
    nav.style.setProperty("--active-index",String(activeIndex));
    nav.classList.add("has-active-indicator");
  }else{
    nav?.classList.remove("has-active-indicator");
  }
}

function applyNavigationState(tabName){
  if(tabName==="homeV2"&&!isAdminUser()) return;
  if(tabName!=="homeV2") closeHomeV2Picks(false);
  const primaryTabs=["home","games","myTeam","ranking","stats","admin"];
  show("participantDashboardSummary",false);
  document.querySelectorAll(".bottom-nav-item").forEach(item=>{
    const active=item.dataset.tab===tabName;
    item.classList.toggle("active",active);
    if(active) item.setAttribute("aria-current","page"); else item.removeAttribute("aria-current");
  });
  ["home","homeV2","games","myTeam","ranking","standings","stats","admin","rules","profile"].forEach(name=>show(`${name}Tab`,name===tabName));
  if(tabName==="games"){
    renderGames();
    requestAnimationFrame(()=>centerSelectedRoundInStrip($("roundNumberStrip")));
  }
  if(tabName==="games"||tabName==="myTeam") loadStartupMatchDetails();
  if(tabName==="home") renderHome();
  if(tabName==="homeV2") renderHomeV2();
  if(tabName==="myTeam") renderMyTeam();
  if(tabName==="ranking") renderRanking();
  if(tabName==="standings") loadStandings();
  if(tabName==="stats") renderStats();
  if(tabName==="admin"){ showAdminArea(null,{scroll:false}); renderAdminAttention(); renderAdminRoundStatus(); renderAdminQuickActions(); renderAdminParticipants(); renderAdminDiagnostic(); renderAdminExecutiveDashboard(); renderAdminAudit(); renderAdminRecoveryProtection(); updateAdminExperience(); startAdminAutoRefresh(); }
  else stopAdminAutoRefresh();
  if(!primaryTabs.includes(tabName)) document.querySelectorAll(".bottom-nav-item").forEach(item=>item.classList.remove("active"));
  updateBottomNavigationMotion(tabName);
  window.dispatchEvent(new CustomEvent("bolao:tabchange",{detail:{tabName}}));
  if(tabName==="home"&&state.user) schedulePushActivationPrompt();
}

function openPreviousRoundStatistics(round){
  const targetRound=Number(round);
  if(!Number.isInteger(targetRound) || targetRound<1) return;
  navigateTo("stats",{onReady:()=>{
    if($("statsTab")?.classList.contains("hidden")) return;
    const title=$("statsEvolutionTitle");
    const row=$("roundHistory")?.querySelector(`[data-stats-round-highlights="${targetRound}"]`);
    const target=row||title;
    if(!target) return;
    target.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:row?"center":"start"});
    target.focus({preventScroll:true});
    document.querySelectorAll(".stats-round-target").forEach(item=>item.classList.remove("stats-round-target"));
    if(row){
      row.classList.add("stats-round-target");
      setTimeout(()=>row.classList.remove("stats-round-target"),3200);
    }
  }});
}

function openPushNotificationTarget(search=location.search){
  const params=new URLSearchParams(search);
  const round=Number(params.get("rodada"));
  if(params.get("notificacao")==="adm-disparo"){
    const type=params.get("tipo");
    if(!isAdminUser()||!Number.isInteger(round)||round<1||round>38||!["12h","2h","summary"].includes(type))return;
    navigateTo("admin",{onReady:()=>{
      if(isAdminUser()){
        expandOnlyAdminCard("adminAttentionCard",{animate:false});
        adminNotificationsController.open($("adminNotificationsOpen"),{round,type});
      }
    }});
    return true;
  }
  if(!Number.isInteger(round)||round<1||round>38||!$("roundSelect")?.querySelector(`option[value="${round}"]`)) return;
  $("roundSelect").value=String(round);
  navigateTo("games",{onReady:()=>{
    if(params.get("notificacao")==="resumo" && !$("gamesTab")?.classList.contains("hidden")) openRoundHighlights(round);
  }});
  return true;
}

function navigateTo(tabName,{onReady}={}){
  if(tabName==="homeV2"&&!isAdminUser()) return;
  const target=$(tabName+"Tab");
  const current=document.querySelector(".tab-content:not(.hidden)");
  if(current===target){
    window.scrollTo({top:0,behavior:prefersReducedMotion()?"auto":"smooth"});
    if(onReady) requestAnimationFrame(onReady);
    return;
  }

  const mutate=()=>{
    applyNavigationState(tabName);
    if(onReady) requestAnimationFrame(onReady);
  };
  if(document.startViewTransition && !prefersReducedMotion()){
    document.startViewTransition(mutate);
  }else{
    mutate();
    animateTabEntry(target);
  }
  window.scrollTo({top:0,behavior:prefersReducedMotion()?"auto":"smooth"});
}

function setupTabs(){
  document.querySelectorAll(".tab").forEach(btn=>btn.onclick=()=>navigateTo(btn.dataset.tab));
  document.querySelectorAll(".filter-chip").forEach(btn=>btn.onclick=()=>{
    document.querySelectorAll(".filter-chip").forEach(x=>x.classList.remove("active")); btn.classList.add("active"); state.gameFilter=btn.dataset.filter; renderGames();
  });
}

function startMatchClockRefresh(){
  if(matchClockRefreshTimer) return;
  matchClockRefreshTimer=setInterval(()=>{
    if(document.hidden || !state.user) return;
    const nextSignature=currentGamesStructuralSignature();
    if(nextSignature!==state.gameRenderSignature){
      renderGames();
    }else{
      refreshVisibleGameClocks();
    }
    if(!$('adminTab')?.classList.contains('hidden')) renderAdminRoundStatus();
    if(!$("homeV2Tab")?.classList.contains("hidden")) renderHomeV2();
  },30000);
}

async function refreshLiveScoresSilently(){
  if(document.hidden || !state.user) return;
  if(state.seasonContext && Number(state.activeLeague?.temporada_ano)!==state.seasonContext.ano) return;
  if((!shouldRefreshGamesFromSupabase(state.games)&&!publicPicksRefreshPending) || liveScoreRefreshInFlight) return;
  liveScoreRefreshInFlight=true;
  const contextIsCurrent=leagueRequestGate.capture();
  const leagueId=state.activeLeague?.liga_id,userId=state.user.id,seasonId=state.seasonContext?.temporada_id;
  const isCurrent=()=>contextIsCurrent()&&state.user?.id===userId&&state.activeLeague?.liga_id===leagueId&&state.seasonContext?.temporada_id===seasonId&&state.leagueContextStatus==="ready";
  try{
    // A sincronização automática da fonte pertence exclusivamente ao agendamento
    // do Netlify. Todas as sessões apenas releem o Supabase; administradores ainda
    // podem usar a ação manual explícita quando uma contingência exigir.
    const {data,error}=await sb.from("jogos").select("*").eq("temporada",state.seasonContext?.ano).order("rodada").order("inicio");
    if(!isCurrent())return;
    if(error) throw error;
    if(Array.isArray(data)){
      const detailIds=data.filter(game=>shouldRefreshGameDetails(game)).map(game=>game.id_jogo);
      if(detailIds.length){
        const [{data:details,error:detailsError},{data:events,error:eventsError}]=await Promise.all([
          sb.from("detalhes_partida_cache").select("id_jogo,id_externo,estatisticas,escalacoes,estatisticas_observadas_em,escalacoes_observadas_em").in("id_jogo",detailIds),
          sb.from("eventos_partida_cache").select("id_jogo,id_externo,eventos,observado_em").in("id_jogo",detailIds),
        ]);
        if(!isCurrent())return;
        if(detailsError) console.warn("Os detalhes ao vivo não puderam ser atualizados.",detailsError);
        else{
          const refreshed=new Set((details||[]).map(item=>Number(item.id_jogo)));
          state.gameDetailProjections=[...state.gameDetailProjections.filter(item=>!refreshed.has(Number(item.id_jogo))),...(details||[])];
        }
        if(eventsError) console.warn("Os cartões e as substituições ao vivo não puderam ser atualizados.",eventsError);
        else{
          const refreshed=new Set((events||[]).map(item=>Number(item.id_jogo)));
          state.gameEventProjections=[...state.gameEventProjections.filter(item=>!refreshed.has(Number(item.id_jogo))),...(events||[])];
        }
      }
      const shouldRefreshPublicPicks=publicPicksRefreshPending||hasNewlyRevealablePublicPicks(state.games,data);
      if(shouldRefreshPublicPicks){
        const {data:publicPicks,error:publicPicksError,cancelled}=await loadLeaguePublicPicks({supabase:sb,leagueId,isCurrent});
        if(cancelled||!isCurrent())return;
        if(publicPicksError){
          publicPicksRefreshPending=true;
          console.warn("Os palpites recém-encerrados ainda não puderam ser atualizados; uma nova tentativa será feita automaticamente.",publicPicksError);
        }else{
          const [{data:leagueRanking,error:leagueRankingError},{data:rankingMovement,error:rankingMovementError}]=await Promise.all([
            sb.rpc("obter_ranking_liga",{p_liga_id:leagueId}),
            sb.rpc("obter_movimentacao_ranking_liga",{p_liga_id:leagueId})
          ]);
          if(!isCurrent())return;
          state.publicPicks=publicPicks;
          if(!leagueRankingError) state.leagueRanking=leagueRanking||[];
          if(!rankingMovementError) state.leagueRankingMovement=rankingMovement||[];
          else console.warn("A movimentação do Ranking não pôde ser atualizada.",rankingMovementError);
          publicPicksRefreshPending=false;
          applyCanonicalParticipantNames();
        }
      }
      state.games=data;
      renderSyncStatus();
      if(!$("gamesTab").classList.contains("hidden")) renderGames();
      if(!$("rankingTab").classList.contains("hidden")) renderRanking();
      if(!$("myTeamTab").classList.contains("hidden")) renderMyTeam();
      if(!$("statsTab").classList.contains("hidden")) renderStats();
      if(!$("homeTab").classList.contains("hidden")||!$("homeV2Tab").classList.contains("hidden")) renderHome();
      if(!$('rankingPicksModal')?.classList.contains('hidden')&&rankingPicksModalView==="picks") renderRankingParticipantPicks();
      if(!$('temporaryRankingModal')?.classList.contains('hidden')) await refreshTemporaryRankingModal({silent:true});
      if(!$("adminTab")?.classList.contains("hidden")) renderAdminRoundStatus();
    }
  }catch(error){
    console.warn("Não foi possível atualizar os placares ao vivo silenciosamente.",error);
  }finally{
    liveScoreRefreshInFlight=false;
  }
}

function startLiveScoreRefresh(){
  if(liveScoreRefreshTimer) return;
  liveScoreRefreshTimer=setInterval(async()=>{
    await refreshStandingsIfVisible();
    await refreshLiveScoresSilently();
    await refreshRoundHighlightsViews({force:true});
  },60*1000);
}

async function initialize(session){
  state.seasonContext=null;
  state.pickDrafts={};
  pickDraftScope=null;
  state.user=session.user;
  try{await loadParticipant();}catch(error){renderActivationFailure(error);return;}
  const participantName=(state.participant.nome||"Participante").trim();
  $("headerUserName").textContent=participantName.split(/\s+/)[0];
  $("userMenuBtn").setAttribute("aria-label",`Perfil de ${participantName}. Abrir menu da conta`);
  $("userMenuBtn").setAttribute("title",participantName);
  show("loginBtn",false); show("headerUser",true);
  if(state.membership?.status && state.membership.status!=="approved"){
    renderMembershipStatus();
    return;
  }
  writeStoredValue("sessionStorage",REGISTRATION_INTENT_KEY,null);
  try{const {error}=await sb.rpc("processar_minhas_designacoes_liga");if(error)throw error;}catch(error){renderActivationFailure(error);return;}
  const hasLeague=await loadData({deferMatchDetails:true});
  if(!hasLeague){show("welcome",false);show("app",false);show("noLeagueStatus",true);$("noLeagueStatusEmail").textContent=state.user.email||"";return;}
  show("noLeagueStatus",false);show("activationFailureStatus",false);stopMembershipStatusPolling();
  renderEditableProfile();
  applyFavoriteTeamIdentity();
  renderFavoriteTeamSelector();
  show("welcome",false); show("app",true); show("loginBtn",false); show("headerUser",true);
  const isAdmin=isAdminUser(); show("adminPanel",isAdmin); show("adminMenuShortcut",isAdmin);
  renderRounds();
  if(!openPushNotificationTarget()) renderHome();
  startMatchClockRefresh();
  startLiveScoreRefresh();
  // Leave the first paint available to the selected screen before refreshing.
  requestAnimationFrame(()=>requestAnimationFrame(()=>refreshLiveScoresSilently()));
  initializePushPreferences();
}


function animateStandingsPanel(panel, opening, duration=MOTION.duration.normal){
  if(!panel) return Promise.resolve();

  // Cancela animações anteriores e, principalmente, remove o efeito persistente
  // de `fill: forwards`. Esse efeito mantinha a altura antiga do primeiro nível
  // e recortava o painel "Desempenho recente" quando ele era aberto depois.
  panel.getAnimations?.().forEach(animation=>animation.cancel());

  if(prefersReducedMotion()){
    panel.hidden=!opening;
    panel.setAttribute("aria-hidden",String(!opening));
    panel.style.removeProperty("height");
    panel.style.removeProperty("overflow");
    panel.style.removeProperty("opacity");
    panel.style.removeProperty("transform");
    return Promise.resolve();
  }

  if(opening){
    panel.hidden=false;
    panel.setAttribute("aria-hidden","false");
  }

  const startHeight=opening?0:panel.getBoundingClientRect().height;
  const endHeight=opening?panel.scrollHeight:0;
  panel.style.overflow="hidden";

  const animation=panel.animate([
    {height:`${startHeight}px`,opacity:opening?0:1,transform:opening?"translateY(-6px)":"none"},
    {height:`${endHeight}px`,opacity:opening?1:0,transform:opening?"none":"translateY(-4px)"}
  ],{
    duration,
    easing:opening?MOTION.easing.enter:MOTION.easing.exit,
    fill:"forwards"
  });

  return animation.finished.catch(()=>{}).then(()=>{
    // WAAPI continua aplicando os keyframes após `finished` quando fill=forwards.
    // Cancelar aqui libera a altura para `auto`, permitindo expansões aninhadas.
    animation.cancel();
    panel.style.removeProperty("overflow");
    panel.style.removeProperty("height");
    panel.style.removeProperty("opacity");
    panel.style.removeProperty("transform");
    if(!opening){
      panel.hidden=true;
      panel.setAttribute("aria-hidden","true");
    }else{
      panel.hidden=false;
      panel.setAttribute("aria-hidden","false");
    }
  });
}

function resetStandingsHistory(card, animated=false){
  const historyButton=card?.querySelector(".standings-history-toggle");
  const historyPanel=card?.querySelector(".standings-history-panel");
  if(historyButton) historyButton.setAttribute("aria-expanded","false");
  card?.querySelector(".standings-history-level")?.classList.remove("is-history-open");
  if(historyPanel){
    if(animated) return animateStandingsPanel(historyPanel,false,MOTION.duration.fast);
    historyPanel.hidden=true;
    historyPanel.setAttribute("aria-hidden","true");
  }
  return Promise.resolve();
}

$("standingsMobileList")?.addEventListener("click",async event=>{
  const historyToggle=event.target.closest(".standings-history-toggle");
  if(historyToggle){
    const panel=historyToggle.nextElementSibling;
    const open=historyToggle.getAttribute("aria-expanded")!=="true";
    historyToggle.setAttribute("aria-expanded",String(open));
    historyToggle.closest(".standings-history-level")?.classList.toggle("is-history-open",open);
    await animateStandingsPanel(panel,open,MOTION.duration.normal);
    if(open) historyToggle.closest(".standings-mobile-card")?.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"nearest"});
    return;
  }
  const gamesAction=event.target.closest("[data-standings-team-games]");
  if(gamesAction){
    openTeamCampaign(gamesAction.dataset.standingsTeamGames,gamesAction);
    return;
  }
  const button=event.target.closest(".standings-card-summary"); if(!button) return;
  const card=button.closest(".standings-mobile-card");
  const expandable=card.querySelector(".standings-card-expandable");
  const open=button.getAttribute("aria-expanded")!=="true";
  const others=[...$("standingsMobileList").querySelectorAll(".standings-mobile-card.is-expanded")].filter(other=>other!==card);
  for(const other of others){
    other.classList.remove("is-expanded");
    other.querySelector(".standings-card-summary")?.setAttribute("aria-expanded","false");
    await resetStandingsHistory(other,false);
    await animateStandingsPanel(other.querySelector(".standings-card-expandable"),false,MOTION.duration.fast);
  }
  button.setAttribute("aria-expanded",String(open));
  card.classList.toggle("is-expanded",open);
  if(open){
    await animateStandingsPanel(expandable,true,MOTION.duration.normal);
    setTimeout(()=>card.scrollIntoView({behavior:prefersReducedMotion()?"auto":"smooth",block:"nearest"}),40);
  }else{
    await resetStandingsHistory(card,true);
    await animateStandingsPanel(expandable,false,MOTION.duration.normal);
  }
});
$("rankingBody")?.addEventListener("click",event=>{
  const action=event.target.closest("[data-ranking-picks-key]");
  if(action) openRankingParticipantPicks(action.dataset.rankingPicksKey,action);
});
$("friendlyRankingsTeaser")?.addEventListener("click",event=>{
  const trigger=event.target.closest("#friendlyRankingsOpen");
  if(trigger) openFriendlyRankings(trigger);
});
$("friendlyRankingsModal")?.addEventListener("click",event=>{
  if(event.target===$("friendlyRankingsModal")) return closeFriendlyRankings();
  const tab=event.target.closest("[data-friendly-ranking-view]");
  if(!tab) return;
  friendlyRankingsView=tab.dataset.friendlyRankingView;
  renderFriendlyRankingsModal();
});
$("friendlyRankingsModalClose")?.addEventListener("click",closeFriendlyRankings);
$("statsTab")?.addEventListener("click",event=>{
  const action=event.target.closest("[data-stats-action]");
  if(action?.dataset.statsAction==="ranking") navigateTo("ranking");
});
document.addEventListener("click",event=>{
  const open=event.target.closest?.("[data-temporary-ranking-open]");
  if(open) openTemporaryRanking(open);
  const retry=event.target.closest?.("[data-temporary-ranking-retry]");
  if(retry) refreshTemporaryRankingModal();
});
$("temporaryRankingModalClose")?.addEventListener("click",closeTemporaryRanking);
$("temporaryRankingModal")?.addEventListener("click",event=>{if(event.target===$("temporaryRankingModal")) closeTemporaryRanking();});
$("rankingPicksRoundSelect")?.addEventListener("change",renderRankingParticipantPicks);
$("rankingPicksPrevRound")?.addEventListener("click",()=>changeRankingPicksRound(-1));
$("rankingPicksNextRound")?.addEventListener("click",()=>changeRankingPicksRound(1));
$("rankingPicksCurrentRoundBtn")?.addEventListener("click",goToRankingPicksCurrentRound);
$("rankingPicksModal")?.addEventListener("click",event=>{
  const viewButton=event.target.closest("[data-ranking-modal-view]");
  if(viewButton) setRankingPicksModalView(viewButton.dataset.rankingModalView);
});
$("rankingPicksModalClose")?.addEventListener("click",closeRankingParticipantPicks);
$("rankingPicksModal")?.addEventListener("click",event=>{if(event.target===$("rankingPicksModal")) closeRankingParticipantPicks();});
$("roundHistory")?.addEventListener("click",event=>{
  const trigger=event.target.closest("[data-stats-round-highlights]");
  if(trigger) openRoundHighlights(trigger.dataset.statsRoundHighlights,trigger);
});
$("statsLiveRoundHighlights")?.addEventListener("click",event=>{
  const trigger=event.target.closest("[data-stats-round-highlights]");
  if(trigger) openRoundHighlights(trigger.dataset.statsRoundHighlights,trigger);
});
$("roundHighlightsModalContent")?.addEventListener("click",event=>{
  if(event.target.closest("[data-round-highlights-retry]")) refreshRoundHighlightsViews({force:true});
});
$("roundHighlightsModalClose")?.addEventListener("click",closeRoundHighlights);
$("roundHighlightsModal")?.addEventListener("click",event=>{if(event.target===$("roundHighlightsModal")) closeRoundHighlights();});
$("matchCalendarClose")?.addEventListener("click",()=>closeMatchCalendar());
$("gamesCalendarBtn")?.addEventListener("click",event=>openMatchCalendar(event.currentTarget));
$("matchCalendarPrevious")?.addEventListener("click",()=>changeMatchCalendarMonth(-1));
$("matchCalendarNext")?.addEventListener("click",()=>changeMatchCalendarMonth(1));
$("matchCalendarGrid")?.addEventListener("click",event=>{
  const day=event.target.closest("[data-calendar-game]");
  if(day) openGameFromCalendar(day.dataset.calendarGame);
});
$("matchCalendarModal")?.addEventListener("click",event=>{if(event.target===$("matchCalendarModal")) closeMatchCalendar();});
$("loginBtn").onclick=login; $("logoutBtn").onclick=logout; $("membershipLogoutBtn")?.addEventListener("click",logout); $("refreshBtn").onclick=refresh; $("refreshStandingsBtn").onclick=()=>loadStandings(true); $("syncGamesBtn").onclick=syncGames;
$("membershipRetryBtn")?.addEventListener("click",refreshMembershipStatus);
$("saveFavoriteTeamBtn").onclick=saveFavoriteTeam;
$("profileDataForm")?.addEventListener("submit",event=>{ event.preventDefault(); event.stopImmediatePropagation(); saveOwnProfile(event); });
$("saveProfileBtn")?.addEventListener("click",saveOwnProfile);
$("enablePushBtn")?.addEventListener("click",enablePushNotifications);
$("disablePushBtn")?.addEventListener("click",disablePushNotifications);
$("pushActivationEnable")?.addEventListener("click",enablePushFromPrompt);
$("pushActivationLater")?.addEventListener("click",dismissPushActivationPrompt);
$("pushActivationClose")?.addEventListener("click",dismissPushActivationPrompt);
$("pushActivationPrompt")?.addEventListener("click",event=>{if(event.target===$("pushActivationPrompt")) dismissPushActivationPrompt();});
$("pushActivationPrompt")?.addEventListener("keydown",event=>{
  if(event.key!=="Tab") return;
  const focusable=[$("pushActivationClose"),$("pushActivationEnable"),$("pushActivationLater")].filter(item=>item&&!item.disabled);
  if(!focusable.length) return;
  const first=focusable[0],last=focusable.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
$("profilePhoneInput")?.addEventListener("input",event=>{ event.target.value=formatBrazilPhone(event.target.value); });
$("registrationForm")?.addEventListener("submit",event=>{event.preventDefault();login();});
$("registrationTeamToggle")?.addEventListener("click",()=>{const field=$("registrationFavoriteTeamFieldset");const opening=field.classList.contains("hidden");show("registrationFavoriteTeamFieldset",opening);$("registrationTeamToggle").setAttribute("aria-expanded",String(opening));if(opening)field.querySelector("button")?.focus();});
$("registrationNameInput")?.addEventListener("input",()=>{ persistRegistrationDraft(); validateRegistrationDraft(collectRegistrationDraft()); });
$("registrationPhoneInput")?.addEventListener("input",event=>{
  event.target.value=formatBrazilPhone(event.target.value);
  persistRegistrationDraft();
  validateRegistrationDraft(collectRegistrationDraft());
});
$("clearRegistrationTeamBtn")?.addEventListener("click",()=>{
  state.selectedRegistrationTeam=null;
  $("registrationFavoriteTeamGrid")?.querySelectorAll(".favorite-team-option").forEach(item=>{
    item.classList.remove("selected");
    item.setAttribute("aria-checked","false");
  });
  persistRegistrationDraft();
  if($("registrationFormStatus")) $("registrationFormStatus").textContent="Você poderá escolher um time depois em Meu Perfil.";
});
$("copyRegistrationLinkBtn")?.addEventListener("click",copyRegistrationLink);
$("copyRegistrationInviteBtn")?.addEventListener("click",copyRegistrationInvite);
$("adminRefreshBtn").onclick=refreshAllAdminData;
$("adminAttentionAction").onclick=handleAdminAction;
$("adminPushReminderAction")?.addEventListener("click",sendAdminPushReminder);
$("adminRoundContent")?.addEventListener("click",event=>{
  const manual=event.target.closest("[data-admin-earlier-manual]");
  if(manual) return sendEarlierRoundReminder(Number(manual.dataset.adminEarlierManual));
  const push=event.target.closest("[data-admin-earlier-push]");
  if(push) previewEarlierRoundPush(Number(push.dataset.adminEarlierPush),push);
});
const adminNotificationsController=createAdminNotificationsController({document,isAdmin:isAdminUser,userId:()=>state.user?.id,getToken:sessionToken,escapeHtml,getCurrentRound:currentRoundNumber});
$("adminNotificationsOpen")?.addEventListener("click",event=>adminNotificationsController.open(event.currentTarget));
$("adminPushReminderClose")?.addEventListener("click",closeAdminPushReminder);
$("adminPushReminderCancel")?.addEventListener("click",closeAdminPushReminder);
$("adminPushReminderSend")?.addEventListener("click",confirmAdminPushReminder);
$("adminPushReminderModal")?.addEventListener("click",event=>{if(event.target===$("adminPushReminderModal")) closeAdminPushReminder();});
$("adminPushParticipantList")?.addEventListener("change",updateAdminPushSelection);
$("adminPushSelectAll")?.addEventListener("change",event=>{
  document.querySelectorAll('[data-admin-push-user]:not(:disabled)').forEach(input=>{input.checked=event.target.checked;});
  updateAdminPushSelection();
});
$("adminTab")?.addEventListener("click",handleAdminQuickAction);
$("openParticipantManagerBtn")?.addEventListener("click",openParticipantManager);
$("adminParticipantManagerClose")?.addEventListener("click",closeParticipantManager);
$("cancelParticipantBtn")?.addEventListener("click",closeParticipantManager);
$("adminParticipantForm")?.addEventListener("submit",saveAuthorizedParticipant);
$("adminParticipantLimitForm")?.addEventListener("submit",saveParticipantLimit);
const individualPushController=createIndividualPushController({document,isAdmin:isAdminUser,request:async body=>{
  const token=await sessionToken();
  const response=await fetch("/.netlify/functions/enviar-notificacao-participante",{method:"POST",headers:{Authorization:`Bearer ${token}`,"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
  const payload=await response.json().catch(()=>({ok:false,error:"Resultado indisponível. Confira o recebimento antes de reenviar."}));
  return response.ok?payload:{ok:false,error:payload.error||"Não foi possível concluir o envio."};
}});
$("adminParticipantsList")?.addEventListener("click",event=>{
  const notification=event.target.closest("[data-participant-notification]");
  if(notification){const participant=(state.authorizedParticipants||[]).find(item=>String(item.id)===notification.dataset.participantNotification);if(participant)individualPushController.open(participant,notification);return;}
  const whatsapp=event.target.closest("[data-participant-whatsapp]");
  if(whatsapp){ openParticipantWhatsApp(whatsapp.dataset.participantWhatsapp); return; }
  const decision=event.target.closest("[data-membership-decision]");
  if(decision){ decideMembership(decision.dataset.participantId,decision.dataset.membershipDecision); return; }
  const leagueApproval=event.target.closest("[data-participant-league-approval]");
  if(leagueApproval){ openParticipantLeagueApproval(leagueApproval.dataset.participantLeagueApproval); return; }
  const addLeagues=event.target.closest("[data-participant-add-leagues]");
  if(addLeagues){openParticipantLeagueApproval(addLeagues.dataset.participantAddLeagues,"add");return;}
  const deleteButton=event.target.closest("[data-participant-delete]");
  if(deleteButton){ deleteParticipantPermanently(deleteButton.dataset.participantDelete,deleteButton.dataset.participantName); return; }
  const button=event.target.closest("[data-participant-active]");
  if(button) toggleAuthorizedParticipant(button.dataset.participantId,button.dataset.participantActive==="true");
});
$("participantLeagueApprovalClose")?.addEventListener("click",closeParticipantLeagueApproval);
$("participantLeagueApprovalCancel")?.addEventListener("click",closeParticipantLeagueApproval);
$("participantLeagueApprovalModal")?.addEventListener("click",event=>{if(event.target===$("participantLeagueApprovalModal"))closeParticipantLeagueApproval();});
$("participantLeagueApprovalForm")?.addEventListener("submit",submitParticipantLeagueApproval);
$("participantLeagueAssignmentsCancel")?.addEventListener("click",cancelPendingParticipantLeagueAssignments);
$("participantLeagueApprovalOptions")?.addEventListener("change",event=>{const input=event.target.closest('input[type="checkbox"]');if(!input)return;if(input.checked)selectedParticipantApprovalLeagues.add(input.value);else selectedParticipantApprovalLeagues.delete(input.value);if(selectedParticipantApprovalLeagues.size)$("participantApproveWithoutLeague").checked=false;});
$("participantApproveWithoutLeague")?.addEventListener("change",event=>{if(!event.target.checked)return;selectedParticipantApprovalLeagues.clear();renderParticipantLeagueApproval();});
$("newParticipantLeagueOptions")?.addEventListener("change",event=>{const input=event.target.closest('input[type="checkbox"]');if(!input)return;if(input.checked)selectedManualParticipantLeagues.add(input.value);else selectedManualParticipantLeagues.delete(input.value);if(selectedManualParticipantLeagues.size)$("newParticipantWithoutLeague").checked=false;});
$("newParticipantWithoutLeague")?.addEventListener("change",event=>{if(!event.target.checked)return;selectedManualParticipantLeagues.clear();renderManualParticipantLeagues();});
$("noLeagueLogoutBtn")?.addEventListener("click",logout);
$("activationRetryBtn")?.addEventListener("click",()=>initialize({user:state.user}));
$("activationLogoutBtn")?.addEventListener("click",logout);
$("adminParticipantManagerModal")?.addEventListener("click",event=>{if(event.target===$("adminParticipantManagerModal")) closeParticipantManager();});
$("adminWhatsAppModal")?.addEventListener("click",event=>{if(event.target===$("adminWhatsAppModal")) closeParticipantWhatsApp();});
$("adminWhatsAppClose")?.addEventListener("click",closeParticipantWhatsApp);
$("adminWhatsAppCancel")?.addEventListener("click",closeParticipantWhatsApp);
$("adminWhatsAppSend")?.addEventListener("click",sendParticipantWhatsApp);
$("adminWhatsAppTemplates")?.addEventListener("click",event=>{const button=event.target.closest("[data-whatsapp-template]");if(button) selectWhatsAppTemplate(button.dataset.whatsappTemplate);});
$("adminRoundShareClose")?.addEventListener("click",closeAdminRoundShare);
$("adminRoundShareCancel")?.addEventListener("click",closeAdminRoundShare);
$("adminRoundShareRestore")?.addEventListener("click",restoreAdminRoundShare);
$("adminRoundShareCopy")?.addEventListener("click",copyAdminRoundShare);
$("adminRoundShareSend")?.addEventListener("click",shareAdminRoundSummary);
$("adminRoundShareModal")?.addEventListener("click",event=>{if(event.target===$("adminRoundShareModal")) closeAdminRoundShare();});
$("adminAttentionContent").onclick=event=>{
  const whatsapp=event.target.closest("[data-participant-whatsapp]");
  if(whatsapp){ openParticipantWhatsApp(whatsapp.dataset.participantWhatsapp); return; }
  const push=event.target.closest("[data-attention-push-user]");
  if(push){ sendAdminPushReminderForParticipant(push.dataset.attentionPushUser,push); return; }
  const detail=event.target.closest("[data-admin-participant-detail]");
  if(detail) openAdminParticipantDetail(detail.dataset.adminParticipantDetail);
};
$("adminAttentionCard")?.addEventListener("click",event=>{
  const filter=event.target.closest("[data-admin-pending-filter]");
  if(!filter) return;
  adminPendingFilter=filter.dataset.adminPendingFilter || "all";
  renderAdminAttention();
});
$("adminPendingSort")?.addEventListener("change",event=>{
  adminPendingSort=["name","recent","oldest"].includes(event.target.value)?event.target.value:"name";
  renderAdminAttention();
});
$("adminParticipantModalClose").onclick=closeAdminParticipantDetail;
$("adminParticipantModal").onclick=event=>{ if(event.target===$("adminParticipantModal")) closeAdminParticipantDetail(); };
document.addEventListener("keydown",event=>{
  if(event.key!=="Escape") return;
  if(!$("leagueDeleteModal")?.classList.contains("hidden")) closeLeagueDeletion();
  else if(!$("leagueAdminModal")?.classList.contains("hidden")) closeLeagueManagement();
  else if(!$("leagueCreateModal")?.classList.contains("hidden")) closeLeagueCreation();
  else if(!$("leagueSelectorModal")?.classList.contains("hidden")) closeLeagueSelector();
  else if(!$("temporaryRankingModal")?.classList.contains("hidden")) closeTemporaryRanking();
  else if(!$("friendlyRankingsModal")?.classList.contains("hidden")) closeFriendlyRankings();
  else if(!$("adminRoundShareModal")?.classList.contains("hidden")) closeAdminRoundShare();
  else if(!$("adminPushReminderModal")?.classList.contains("hidden")) closeAdminPushReminder();
  else if(!$("pushActivationPrompt")?.classList.contains("hidden")) dismissPushActivationPrompt();
  else if(!$("teamCampaignModal")?.classList.contains("hidden")) closeTeamCampaign();
  else if(!$("matchCalendarModal")?.classList.contains("hidden")) closeMatchCalendar();
  else if(!$("roundHighlightsModal")?.classList.contains("hidden")) closeRoundHighlights();
  else if(!$("homeV2PicksModal")?.classList.contains("hidden")) closeHomeV2Picks();
  else if(!$("rankingPicksModal")?.classList.contains("hidden")) closeRankingParticipantPicks();
  else if(!$("adminParticipantModal")?.classList.contains("hidden")) closeAdminParticipantDetail();
});
$("clearFavoriteTeamBtn").onclick=()=>{
  state.selectedFavoriteTeam=null;
  $("favoriteTeamGrid")?.querySelectorAll(".favorite-team-option").forEach(item=>{item.classList.remove("selected");item.setAttribute("aria-checked","false");});
  $("favoriteTeamStatus").textContent="Nenhum time selecionado. Toque em “Salvar escolha” para confirmar.";
};
$("userMenuBtn").onclick=()=>{ const open=$("userMenu").classList.contains("hidden"); show("userMenu",open); $("userMenuBtn").setAttribute("aria-expanded",String(open)); };
const closeUserMenu=()=>{ show("userMenu",false); $("userMenuBtn").setAttribute("aria-expanded","false"); };
$("profileShortcut").onclick=()=>{ closeUserMenu(); navigateTo("profile"); };
$("leagueShortcut").onclick=()=>{ closeUserMenu(); openLeagueSelector($("leagueShortcut")); };
$("standingsShortcut").onclick=()=>{ closeUserMenu(); navigateTo("standings"); };
$("rulesShortcut").onclick=()=>{ closeUserMenu(); navigateTo("rules"); };
$("participantCenterShortcut").onclick=()=>{ closeUserMenu(); window.open("/central/", "_blank", "noopener,noreferrer"); };
$("adminMenuShortcut").onclick=()=>{ closeUserMenu(); navigateTo("admin"); };
$("leagueSelectorClose")?.addEventListener("click",closeLeagueSelector);
$("adminCreateLeagueButton")?.addEventListener("click",openLeagueCreation);
$("leagueCreateClose")?.addEventListener("click",closeLeagueCreation);
$("leagueCreateModal")?.addEventListener("click",event=>{if(event.target===$("leagueCreateModal"))closeLeagueCreation();});
$("leagueCreateForm")?.addEventListener("submit",createLeague);
$("leagueDeleteForm")?.addEventListener("submit",submitLeagueDeletion);
$("leagueDeleteName")?.addEventListener("input",updateLeagueDeleteConfirmation);
$("leagueDeletePermanent")?.addEventListener("change",updateLeagueDeleteConfirmation);
$("leagueDeleteClose")?.addEventListener("click",closeLeagueDeletion);
$("leagueDeleteCancel")?.addEventListener("click",closeLeagueDeletion);
$("leagueDeleteModal")?.addEventListener("click",event=>{if(event.target===$("leagueDeleteModal"))closeLeagueDeletion();});
$("leagueDeleteModal")?.addEventListener("keydown",event=>{
  if(event.key!=="Tab")return;
  const controls=[...$("leagueDeleteModal").querySelectorAll('button:not(:disabled),input:not(:disabled)')];
  const first=controls[0],last=controls[controls.length-1];
  if(!first){event.preventDefault();return;}
  if(!controls.includes(document.activeElement)){event.preventDefault();(event.shiftKey?last:first).focus();return;}
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
$("adminLeaguesCard")?.querySelector("[data-admin-collapse]")?.addEventListener("click",()=>setTimeout(()=>{if(!$("adminLeaguesCard").classList.contains("is-collapsed"))refreshAdminLeagues();},0));
$("adminLeaguesList")?.addEventListener("click",async event=>{const manage=event.target.closest("[data-admin-league-manage]");if(manage){openLeagueManagement(manage.dataset.adminLeagueManage,manage);return;}const use=event.target.closest("[data-admin-league-use]");if(use){await selectActiveLeague(use.dataset.adminLeagueUse);renderAdminLeagues();return;}const remove=event.target.closest("[data-league-delete]");if(remove){openLeagueDeletion(remove.dataset.leagueDelete,remove);return;}const reactivate=event.target.closest("[data-league-reactivate]");if(reactivate)changeLeagueStatus(reactivate.dataset.leagueReactivate,true);});
$("leagueAdminClose")?.addEventListener("click",closeLeagueManagement);
$("leagueAdminModal")?.addEventListener("click",event=>{if(event.target===$("leagueAdminModal"))closeLeagueManagement();});
$("leagueDirectorySearchForm")?.addEventListener("submit",searchLeagueDirectory);
$("leagueDirectoryList")?.addEventListener("change",event=>{const input=event.target.closest('input[type="checkbox"]');if(!input)return;if(input.checked)selectedLeagueDirectoryUsers.add(input.value);else selectedLeagueDirectoryUsers.delete(input.value);renderLeagueDirectory();});
$("leagueDirectoryAddButton")?.addEventListener("click",addSelectedLeagueMembers);
$("leagueLifecycleForm")?.addEventListener("submit",renameLeague);
$("leagueArchiveButton")?.addEventListener("click",()=>changeLeagueStatus(state.adminTargetLeague?.liga_id,false));
$("leagueMembersList")?.addEventListener("click",event=>{const status=event.target.closest("[data-league-member-status]");if(status)changeLeagueMemberStatus(status.dataset.leagueMemberStatus,status.dataset.nextActive==="true");});
document.querySelectorAll("[data-league-admin-view]").forEach(button=>button.addEventListener("click",()=>{document.querySelectorAll("[data-league-admin-view]").forEach(item=>{const active=item===button;item.classList.toggle("active",active);item.setAttribute("aria-selected",String(active));});show("leagueMembersList",button.dataset.leagueAdminView==="members");show("leagueAuditList",button.dataset.leagueAdminView==="audit");}));
$("leagueSelectorModal")?.addEventListener("click",event=>{if(event.target===$("leagueSelectorModal")) closeLeagueSelector();});
$("leagueSelectorOptions")?.addEventListener("click",event=>{const option=event.target.closest("[data-league-id]");if(option) selectActiveLeague(option.dataset.leagueId);});
document.addEventListener("click",event=>{
  const tab=event.target.closest?.("[data-stats-achievement-tab]");
  if(tab){
    const target=tab.dataset.statsAchievementTab;
    document.querySelectorAll("[data-stats-achievement-tab]").forEach(button=>{
      const active=button.dataset.statsAchievementTab===target;
      button.classList.toggle("active",active);
      button.setAttribute("aria-selected",String(active));
    });
    document.querySelectorAll("[data-stats-achievement-panel]").forEach(panel=>{
      const active=panel.dataset.statsAchievementPanel===target;
      panel.classList.toggle("active",active);
      panel.hidden=!active;
    });
  }
});

document.addEventListener("click",event=>{ if(!$("headerUser")?.contains(event.target)){ show("userMenu",false); $("userMenuBtn")?.setAttribute("aria-expanded","false"); } });
document.addEventListener("click",event=>{if(!event.target.closest?.(".premium-pitch-player.has-details")) closePitchPlayerDetails();});
document.addEventListener("keydown",event=>{if(event.key==="Escape") closePitchPlayerDetails();});
$("homeTab")?.addEventListener("click",async event=>{
  const liveGame=event.target.closest("[data-home-live-game]");
  if(liveGame){ openLiveGameFromHome(liveGame.dataset.homeLiveGame); return; }
  const target=event.target.closest("[data-home-action]");
  if(!target) return;
  const action=target.dataset.homeAction;
  if(action==="temporary-ranking"){ openTemporaryRanking(target); return; }
  if(action==="previous-round-stats"){ openPreviousRoundStatistics(target.dataset.round); return; }
  if(action==="legacy-games"){
    if($("roundSelect")) $("roundSelect").value=target.dataset.round;
    navigateTo("games");renderGames();return;
  }
  if(action==="campaign"){ openTeamCampaign(state.participant?.time_favorito,target); return; }
  if(action==="calendar"){ openMatchCalendar(target); return; }
  if(action==="round-highlights"){ openRoundHighlights(target.dataset.roundHighlightsRound,target); return; }
  if(action==="refresh"){ target.disabled=true; try{ await refresh(); } finally{ target.disabled=false; } return; }
  if(action==="standings-favorite"){
    navigateTo("standings");
    setTimeout(()=>focusFavoriteTeamInStandings(0,target.dataset.expandFavorite==="true"),140);
    return;
  }
  navigateTo(action);
});
$("homeTab")?.addEventListener("keydown",event=>{
  if(event.key!=="Enter" && event.key!==" ") return;
  const target=event.target.closest('.home-navigable-card[data-home-action]');
  if(!target) return;
  event.preventDefault();
  target.click();
});

$("myTeamTab")?.addEventListener("click",event=>{
  const filter=event.target.closest("[data-club-stat-scope]");
  if(filter){
    const team=findTeam(state.participant?.time_favorito);
    const section=$("myTeamContent")?.querySelector('.club-statistics');
    if(!team || !section) return;
    myTeamStatisticsScope=filter.dataset.clubStatScope;
    section.outerHTML=myTeamClubStatistics(team);
    $("myTeamContent").querySelector(`[data-club-stat-scope="${myTeamStatisticsScope}"]`)?.focus({preventScroll:true});
    return;
  }
  const target=event.target.closest("[data-my-team-action]");
  if(!target) return;
  const action=target.dataset.myTeamAction;
  if(action==="campaign"){ openTeamCampaign(state.participant?.time_favorito,target); return; }
  if(action==="standings"){ navigateTo("standings"); setTimeout(()=>focusFavoriteTeamInStandings(),140); return; }
  navigateTo(action);
});
$("myTeamTab")?.addEventListener("keydown",event=>{
  if(event.key!=="Enter" && event.key!==" ") return;
  const target=event.target.closest('[role="button"][data-my-team-action]');
  if(!target) return;
  event.preventDefault();
  target.click();
});
$("teamCampaignClose").addEventListener("click",closeTeamCampaign);
$("teamCampaignFavorite").addEventListener("click",()=>{
  $("teamCampaignSelect").value=$("teamCampaignFavorite").dataset.club;
  renderTeamCampaign();setCampaignPickerOpen(false);$("teamCampaignSelect").focus();
});
$("teamCampaignSelect").addEventListener("click",()=>setCampaignPickerOpen($("teamCampaignOptions").hidden));
$("teamCampaignOptions").addEventListener("click",event=>{
  const option=event.target.closest("[data-campaign-club]");
  if(!option) return;
  $("teamCampaignSelect").value=option.dataset.campaignClub;
  renderTeamCampaign();setCampaignPickerOpen(false);$("teamCampaignSelect").focus();
});
$("teamCampaignOptions").addEventListener("keydown",event=>{
  const options=[...$("teamCampaignOptions").querySelectorAll("[data-campaign-club]")];
  const index=options.indexOf(document.activeElement);
  if(event.key==="Escape"){event.preventDefault();event.stopPropagation();setCampaignPickerOpen(false);$("teamCampaignSelect").focus();}
  else if(["ArrowDown","ArrowUp","Home","End"].includes(event.key)){
    event.preventDefault();
    const next=event.key==="Home"?0:event.key==="End"?options.length-1:(index+(event.key==="ArrowDown"?1:-1)+options.length)%options.length;
    options[next]?.focus();
  }
});
$("teamCampaignModal").addEventListener("click",event=>{if(event.target===$("teamCampaignModal")) closeTeamCampaign();});
$("teamCampaignModal").addEventListener("keydown",event=>{
  if(event.key!=="Tab") return;
  const items=[...$("teamCampaignModal").querySelectorAll("button,select,[tabindex='0']")].filter(item=>!item.closest("[hidden]"));
  const first=items[0],last=items.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
});
setupAdminQuickNavigation();
setupAdminCollapsibleCards();
setupTabs();
prepareRegistrationForm();
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) return;
  refreshStandingsIfVisible();
  refreshLiveScoresSilently().then(()=>refreshRoundHighlightsViews({force:true}));
  if(!$("adminTab")?.classList.contains("hidden") && Date.now()-adminLastBackgroundRefresh>30000) refreshAdminSilently("ao retornar à aba");
});
if(TEMPORARY_RANKING_SYNTHETIC_PREVIEW){
  finishStartupIntro();
  show("loading",false);
  installTemporaryRankingSyntheticPreview();
}else{
  try{ const {data:{session}}=await sb.auth.getSession(); if(session) await initialize(session); }
  catch(err){message(err.message||"Não foi possível iniciar o aplicativo.",true);}
  finally{finishStartupIntro();show("loading",false);}
  sb.auth.onAuthStateChange(async (_event,session)=>{ if(_event==="SIGNED_OUT")adminNotificationsController.close({restoreFocus:false}); if(session&&!state.user){try{await initialize(session);}catch(err){message(err.message||"Falha de autenticação.",true);}} });
}

let gamesSpacingFrame=0;
function scheduleGamesBottomSpacing(){
  if(gamesSpacingFrame) cancelAnimationFrame(gamesSpacingFrame);
  gamesSpacingFrame=requestAnimationFrame(()=>{
    gamesSpacingFrame=0;
    updateGamesBottomSpacing();
  });
}
window.addEventListener("resize",scheduleGamesBottomSpacing,{passive:true});
window.addEventListener("orientationchange",()=>setTimeout(scheduleGamesBottomSpacing,120),{passive:true});
