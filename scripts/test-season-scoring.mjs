import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { buildStatisticsDashboardModel } from "../js/statistics-engine.js";

const read = path => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const app = read("js/app.js");
const context = vm.createContext({ normalizeTeamKey: value => String(value || "").toLowerCase() });
vm.runInContext(app.slice(app.indexOf("function isFinished("), app.indexOf("function gameStatusDisplay("))
  + app.slice(app.indexOf("function calculatePredictionPoints("), app.indexOf("function resultPanel(")), context);
const score = (ph, pa, gh, ga, temporada, status = "encerrado") => context.points(
  { gols_casa: ph, gols_fora: pa }, { gols_casa: gh, gols_fora: ga, temporada, status });

const cases = [
  [2, 1, 2, 1, 10, 10], [3, 2, 2, 1, 5, 5], [3, 0, 2, 1, 3, 3],
  [0, 0, 1, 1, 5, 5], [1, 1, 1, 1, 10, 10], [1, 2, 2, 1, 0, 1],
  [2, 1, 1, 2, 0, 1], [0, 2, 2, 0, 0, 1], [1, 3, 2, 1, 0, 0],
];
for (const [ph, pa, gh, ga, old, next] of cases) {
  assert.equal(score(ph, pa, gh, ga, 2026), old);
  assert.equal(score(ph, pa, gh, ga, 2027), next);
  assert.equal(score(ph, pa, gh, ga, "2027"), next);
  for (const season of [undefined, null, 2025, 2028]) assert.equal(score(ph, pa, gh, ga, season), old);
}
// Independent finite domain: the ONLY changed valid scores are non-draw exact inversions.
for (let ph = 0; ph <= 5; ph++) for (let pa = 0; pa <= 5; pa++)
  for (let gh = 0; gh <= 5; gh++) for (let ga = 0; ga <= 5; ga++) {
    const old = score(ph, pa, gh, ga, 2026), next = score(ph, pa, gh, ga, 2027);
    const inverted = gh !== ga && ph === ga && pa === gh;
    assert.equal(next, inverted ? 1 : old);
  }
for (const status of ["agendado", "adiado", "cancelado", "ao vivo"]) assert.equal(score(1, 2, 2, 1, 2027, status), 0);
assert.equal(context.calculatePredictionPoints({ gols_casa: 1, gols_fora: 2 }, { gols_casa: 2, gols_fora: 1, temporada: 2027, status: "ao vivo" }), 1);
for (const value of [null, undefined, ""]) assert.equal(score(1, 2, value, 1, 2027), 0);
assert.equal(context.points(null, { gols_casa: 2, gols_fora: 1, temporada: 2027, status: "encerrado" }), 0);
assert.equal(context.predictionResultLabel(1), "Placar invertido");
assert.match(context.predictionResultLabel(1, { live: true }), /invertido/);
assert.match(context.predictionResultLabel(5), /empate correto/);

const model = buildStatisticsDashboardModel({
  advancedStats: { group: {}, consistency: {} }, roundAnalysis: { rounds: [], trend: "insufficient" },
  predictionProfile: {}, counts: { exact: 0, difference: 0, winner: 0, inverted: 4 }, finished: 4,
});
assert.ok(JSON.stringify(model).includes("Placares invertidos"));
assert.ok(!JSON.stringify(model).includes("Mestre dos Empates"));
assert.match(app, /else if\(pts===1\) counts\.inverted\+\+/);
assert.doesNotMatch(app, /counts\.draw\+\+/);
assert.match(read("index.html"), /id="invertedScoreRule" class="hidden"/);
assert.match(app, /show\("invertedScoreRule",Number\(state\.activeLeague\?\.temporada_ano\)===2027\)/);

const migration = read("supabase/migrations/20261204003040_add_season_scoring_2027.sql");
const rollback = read("supabase/rollback/rollback_add_season_scoring_2027.sql");
assert.doesNotMatch(migration, /create or replace function public\.calcular_pontos\(/i);
for (const name of ["criar_checkpoint_competitivo", "obter_destaques_rodada_liga", "ocorrencias_protecao_recuperacao", "obter_conteudo_push_automatico", "obter_movimentacao_ranking_liga", "obter_ranking_liga", "obter_ranking_provisorio", "obter_ranking_provisorio_liga"]) {
  assert.ok(migration.includes(`FUNCTION ${name.startsWith("criar_") || name === "ocorrencias_protecao_recuperacao" || name === "obter_destaques_rodada_liga" ? "private" : "public"}.${name}(`));
  assert.ok(rollback.includes(`.${name}(`));
}
assert.match(migration, /security_invoker=true/);
assert.doesNotMatch(migration, /alter table|disable trigger|delete from|truncate /i);
console.log("Pontuação por temporada: matriz, 1.296 combinações, estados, textos, estatísticas e escopo SQL aprovados.");
