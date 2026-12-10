// Tager skærmbilleder (1200×630) af delingsbillederne, som build.mjs har skrevet som HTML:
//  - dist/og.html        -> dist/og-image.png    (forsiden m.fl. – følger jobtemperaturen)
//  - dist/og/<id>.html   -> dist/og/<id>.png      (én pr. jobside)
// Bruger den Chrome, der allerede findes på maskinen (fx på GitHubs servere). Findes Chrome ikke,
// eller fejler det, beholdes reservebilledet fra src/og-image.png, og siden bygges som normalt.
// Jobbillederne gemmes i .og-cache/ efter indhold, så de kun tegnes igen, når et job ændrer sig.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, statSync, unlinkSync, renameSync, readdirSync, readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { p } from './lib/util.mjs';

const kandidater = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].filter(Boolean);
const chrome = kandidater.find((c) => existsSync(c));
const CACHE = p('.og-cache');

function skaermbillede(html, ud) {
  const tmp = ud.replace(/\.png$/, '.tmp.png');
  try {
    execFileSync(chrome, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
      '--window-size=1200,630', '--virtual-time-budget=4000', '--run-all-compositor-stages-before-draw',
      `--screenshot=${tmp}`, `file://${html}`,
    ], { stdio: 'pipe', timeout: 60_000 });
    if (!existsSync(tmp) || statSync(tmp).size < 5000) throw new Error('Skærmbilledet blev tomt');
    renameSync(tmp, ud);
  } finally {
    if (existsSync(tmp)) unlinkSync(tmp);
  }
}

// 1) Forsidens billede
const forside = p('dist/og.html');
try {
  if (!chrome) throw new Error('Fandt ingen Chrome');
  if (!existsSync(forside)) throw new Error('dist/og.html mangler – kør build først');
  skaermbillede(forside, p('dist/og-image.png'));
  console.log(`Delingsbillede lavet med ${chrome}`);
} catch (e) {
  console.log(`! Delingsbillede ikke opdateret (${e.message}) – bruger reservebilledet.`);
}
if (existsSync(forside)) unlinkSync(forside);

// 2) Jobsidernes billeder
const mappe = p('dist/og');
if (existsSync(mappe)) {
  let nye = 0, genbrugt = 0, fejl = 0;
  mkdirSync(CACHE, { recursive: true });
  for (const fil of readdirSync(mappe).filter((f) => f.endsWith('.html'))) {
    const html = `${mappe}/${fil}`, ud = html.replace(/\.html$/, '.png');
    const cache = `${CACHE}/${createHash('sha1').update(readFileSync(html)).digest('hex')}.png`;
    try {
      if (existsSync(cache)) { copyFileSync(cache, ud); genbrugt++; }
      else if (chrome) { skaermbillede(html, ud); copyFileSync(ud, cache); nye++; }
    } catch { fejl++; }
    unlinkSync(html);
  }
  console.log(`Jobbilleder: ${nye} nye, ${genbrugt} genbrugt${fejl ? `, ${fejl} fejlede (reservebillede bruges)` : ''}${chrome ? '' : ' – fandt ingen Chrome, reservebilledet bruges'}.`);
}
