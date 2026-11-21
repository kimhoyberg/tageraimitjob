// Afslutter med fejl, hvis en kilde fejlede ved seneste kørsel. Så bliver GitHub Action'en rød,
// og du får en mail fra GitHub – men siden er allerede bygget med de senest gyldige data.
import { readJson } from './lib/util.mjs';

const status = readJson('data/status.json', { kilder: {} });
const fejl = Object.entries(status.kilder).filter(([, s]) => !s.ok);
for (const [navn, s] of Object.entries(status.kilder)) {
  console.log(`${s.ok ? '✓' : '✗'} ${navn}${s.ok ? '' : ` – ${s.fejl} (sidst ok: ${s.senesteSucces ?? 'aldrig'})`}`);
}
if (fejl.length) {
  console.error(`\n${fejl.length} kilde(r) fejlede. Siden viser de senest gyldige data.`);
  process.exit(1);
}
