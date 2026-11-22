// Tager et skærmbillede af dist/og.html (1200×630) og gemmer det som dist/og-image.png.
// Bruger den Chrome, der allerede findes på maskinen (fx på GitHubs servere). Findes Chrome ikke,
// eller fejler det, beholdes reservebilledet fra src/og-image.png, og siden bygges som normalt.
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, unlinkSync, renameSync } from 'node:fs';
import { p } from './lib/util.mjs';

const kandidater = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
const chrome = kandidater.find((c) => existsSync(c));
const html = p('dist/og.html');
const ud = p('dist/og-image.png');
const tmp = p('dist/og-image.tmp.png');

try {
  if (!chrome) throw new Error('Fandt ingen Chrome');
  if (!existsSync(html)) throw new Error('dist/og.html mangler – kør build først');
  execFileSync(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--window-size=1200,630', '--virtual-time-budget=4000', '--run-all-compositor-stages-before-draw',
    `--screenshot=${tmp}`, `file://${html}`,
  ], { stdio: 'pipe', timeout: 60_000 });
  if (!existsSync(tmp) || statSync(tmp).size < 5000) throw new Error('Skærmbilledet blev tomt');
  renameSync(tmp, ud);
  console.log(`Delingsbillede lavet med ${chrome}`);
} catch (e) {
  if (existsSync(tmp)) unlinkSync(tmp);
  console.log(`! Delingsbillede ikke opdateret (${e.message}) – bruger reservebilledet.`);
}
if (existsSync(html)) unlinkSync(html);
