// Afslutter med fejl, hvis en kilde har fejlet i mere end et døgn. Så bliver GitHub Action'en rød,
// og du får en mail fra GitHub. Kortere udfald (fx et feed, der svarer langsomt én gang) giver kun
// en advarsel i loggen. Siden er allerede bygget med de senest gyldige data.
import { readJson } from './lib/util.mjs';

const GRAENSE_TIMER = 24;
const status = readJson('data/status.json', { kilder: {}, feeds: {} });
const alle = [
  ...Object.entries(status.kilder ?? {}),
  ...Object.entries(status.feeds ?? {}).map(([n, s]) => [`Feed: ${n}`, s]),
];
let roed = 0;
for (const [navn, s] of alle) {
  if (s.ok) { console.log(`✓ ${navn}`); continue; }
  const timer = (Date.now() - Date.parse(s.foersteFejl)) / 3.6e6;
  const alvorlig = !(timer < GRAENSE_TIMER);
  if (alvorlig) roed++;
  console.log(`${alvorlig ? '✗' : '!'} ${navn} – fejler i ${Math.round(timer)} timer: ${s.fejl} (sidst ok: ${s.senesteSucces ?? 'aldrig'})`);
}
if (roed) {
  console.error(`\n${roed} kilde(r) har fejlet i over ${GRAENSE_TIMER} timer. Siden viser de senest gyldige data.`);
  process.exit(1);
}
