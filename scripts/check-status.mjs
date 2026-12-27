// Afslutter med fejl, når en kilde har fejlet for længe (se grænserne i lib/alarm.mjs). Så bliver GitHub Action'en rød,
// og du får en mail fra GitHub. Det sker én gang pr. nedbrud og derefter højst en gang om ugen. Kørslerne imellem er
// grønne med en advarsel øverst på kørslens side. Kortere udfald (fx et feed, der svarer langsomt én gang) står kun i
// loggen. Siden er allerede bygget med de senest gyldige data.
import { readJson } from './lib/util.mjs';
import { dstNede, fejletTimer, forLaenge, meldesNu } from './lib/alarm.mjs';

const status = readJson('data/status.json', { kilder: {}, feeds: {} });
const alle = [
  ...Object.entries(status.kilder ?? {}),
  ...Object.entries(status.feeds ?? {}).map(([n, s]) => [`Feed: ${n}`, s]),
];
const roede = [];
for (const [navn, s] of alle) {
  if (s.ok) { console.log(`✓ ${navn}`); continue; }
  const alvorlig = forLaenge(navn, s);
  if (alvorlig) roede.push([navn, s]);
  console.log(`${alvorlig ? '✗' : '!'} ${navn}: fejler i ${Math.round(fejletTimer(s))} timer: ${s.fejl} (sidst ok: ${s.senesteSucces ?? 'aldrig'})`);
}
if (roede.length) {
  // Er det kun Danmarks Statistiks server, der er nede, er der ikke noget at rette i vores kode.
  const besked = roede.every(([n, s]) => dstNede(n, s))
    ? 'Danmarks Statistiks server svarer ikke. Siden er udgivet med de senest hentede tal, og fejlen forsvinder, når serveren svarer. Er statistikbanken.dk oppe, så tjek, om API-adressen er ændret.'
    : `${roede.length} kilde(r) har fejlet for længe. Siden er udgivet med de senest hentede data. Se listen i trinnet "Tjek datakilder".`;
  const meld = roede.some(([, s]) => meldesNu(s));
  console.log(`::${meld ? 'error' : 'warning'} title=Datakilder fejler::${besked}${meld ? '' : ' Der er allerede sendt besked om det.'}`); // vises øverst på kørslens side på GitHub
  if (meld) process.exit(1);
}
