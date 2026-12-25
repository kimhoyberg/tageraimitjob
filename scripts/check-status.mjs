// Afslutter med fejl, hvis en kilde har fejlet i mere end et døgn (tre døgn, når Danmarks Statistiks server er nede). Så bliver GitHub Action'en rød,
// og du får en mail fra GitHub. Kortere udfald (fx et feed, der svarer langsomt én gang) giver kun
// en advarsel i loggen. Siden er allerede bygget med de senest gyldige data.
import { readJson } from './lib/util.mjs';

const GRAENSE_TIMER = 24;
// Danmarks Statistiks tal kommer højst en gang om måneden, så et nedbrud hos dem må vare længere, før alarmen går.
// Andre fejl i deres tabeller (fx HTTP 404 eller en ændret tabel) følger den almindelige grænse.
const GRAENSE_DST_NEDE = 72;
const dstNede = (navn, s) => !s.ok && navn.startsWith('Danmarks Statistik') && /fetch failed|timeout|HTTP 5/.test(s.fejl);
const status = readJson('data/status.json', { kilder: {}, feeds: {} });
const alle = [
  ...Object.entries(status.kilder ?? {}),
  ...Object.entries(status.feeds ?? {}).map(([n, s]) => [`Feed: ${n}`, s]),
];
let roed = 0;
for (const [navn, s] of alle) {
  if (s.ok) { console.log(`✓ ${navn}`); continue; }
  const timer = (Date.now() - Date.parse(s.foersteFejl)) / 3.6e6;
  const alvorlig = !(timer < (dstNede(navn, s) ? GRAENSE_DST_NEDE : GRAENSE_TIMER));
  if (alvorlig) roed++;
  console.log(`${alvorlig ? '✗' : '!'} ${navn}: fejler i ${Math.round(timer)} timer: ${s.fejl} (sidst ok: ${s.senesteSucces ?? 'aldrig'})`);
}
if (roed) {
  console.error(`\n${roed} kilde(r) har fejlet for længe. Siden viser de senest gyldige data.`);
  // Fejler alle tabeller fra Danmarks Statistik på én gang, er det deres server og ikke vores kode.
  const dst = Object.entries(status.kilder ?? {}).filter(([n]) => n.startsWith('Danmarks Statistik'));
  const besked = dst.length && dst.every(([n, s]) => dstNede(n, s))
    ? 'Danmarks Statistiks server svarer ikke. Siden er udgivet med de senest hentede tal, og kørslen bliver grøn igen, når serveren svarer. Er statistikbanken.dk oppe, så tjek, om API-adressen er ændret.'
    : `${roed} kilde(r) har fejlet for længe. Siden er udgivet med de senest hentede data. Se listen i trinnet "Tjek datakilder".`;
  console.log(`::error title=Datakilder fejler::${besked}`); // vises øverst på kørslens side på GitHub
  process.exit(1);
}
