// Reserve: henter kun tallene fra Danmarks Statistik og gemmer dem i data/sources/ og data/loen.json.
// Køres på en dansk computer af scripts/reserve/hent.sh, når Danmarks Statistik ikke svarer GitHubs servere.
// GitHub regner selv jobtemperaturen ud og udgiver siden bagefter.
// Brug:  node scripts/hent-dst.mjs
import { readJson, writeJson, fejlTekst } from './lib/util.mjs';
import { DST_KILDER } from './lib/dst-kilder.mjs';

const FIL = 'data/sources/reserve.json';
let fejl = 0;
for (const [navn, hent] of DST_KILDER) {
  try { console.log(`✓ ${navn}: ${await hent()}`); } catch (e) { fejl++; console.error(`✗ ${navn}: ${fejlTekst(e)}`); }
}
if (fejl) process.exit(1);

// Fortæl GitHub, at reserven virker. Datoen fornys højst hver sjette dag, så der ikke kommer et commit hver dag.
const sidst = readJson(FIL)?.hentet;
if (!sidst || Date.now() - Date.parse(sidst) > 6 * 86_400_000) {
  writeJson(FIL, {
    _forklaring: 'Dagen, hvor reserven (scripts/reserve/) sidst meldte, at den kan hente tal fra Danmarks Statistik.',
    hentet: new Date().toISOString().slice(0, 10),
  });
}
await import('./hent-loen.mjs');
