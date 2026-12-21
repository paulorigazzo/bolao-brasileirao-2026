import { readFile, writeFile } from 'node:fs/promises';
import { prepareInitialSeason2027, initialSeasonSql } from '../src/sports-data/initial-season-2027.mjs';
import { createHash } from 'node:crypto';
import { inspectApiFootballCrest } from '../src/sports-data/api-football-local-crests.mjs';
const [input, output] = process.argv.slice(2);
if (!input || process.argv.slice(2).length>2) throw Error('Usage: node scripts/prepare-initial-season-2027.mjs fixtures.json [new-package.sql]');
const catalog=JSON.parse(await readFile(new URL('../fixtures/api-football/teams-brasileirao-2027.json',import.meta.url),'utf8'));
for(const t of catalog){const bytes=await readFile(new URL(`../assets/clubs/api-football/${t.id}.png`,import.meta.url));if(!inspectApiFootballCrest(bytes).ok || createHash('sha256').update(bytes).digest('hex')!==t.crestSha256)throw Error('invalid_local_crest');}
const plan=prepareInitialSeason2027(JSON.parse(await readFile(input,'utf8')),catalog);
if(output) await writeFile(output,initialSeasonSql(plan),{flag:'wx'});
console.log(JSON.stringify({mode:output?'sql_package_only':'read_only_dry_run',sha256:plan.sha256,games:plan.games,rounds:plan.rounds,clubs:plan.clubs,provisional:plan.provisional,productionWrites:false},null,2));
