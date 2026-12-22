// Tjekker tilgængelighed og hastighed på et udvalg af sider i den byggede side (dist/).
//  1) Tilgængelighed med axe-core i en rigtig browser, på mobil og computer. Alvorlige fejl gør tjekket rødt.
//  2) Hastighed og kvalitet med Lighthouse (mobil) på forsiden og en jobside. Lave scorer gør tjekket rødt.
// Kører ugentligt i .github/workflows/kvalitet.yml, som installerer playwright, axe-core og lighthouse.
// Lokalt: npm i --no-save playwright axe-core lighthouse, byg siden og kør node scripts/tjek-kvalitet.mjs.
// Sæt CHROME til en Chrome/Chromium-fil for at bruge den i stedet for Playwrights egen browser.
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, extname, join } from 'node:path';
import { readJson, p } from './lib/util.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeKilde = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');

const DIST = p('dist');
const LIGHTHOUSE = join(dirname(require.resolve('lighthouse/package.json')), 'cli/index.js');
// Mindste Lighthouse-score (0–100) pr. kategori.
const GRAENSER = { performance: 80, accessibility: 95, 'best-practices': 90, seo: 95 };

// Siderne, der tjekkes: én af hver slags.
const job = readJson('data/jobs.json').job[0];
const udd = readJson('data/uddannelser.json').uddannelser[0];
const SIDER = [
  '/', '/vil-ai-overtage/', `/fag/${job.id}/`, `/uddannelse/${udd.id}/`, '/job-ai-ikke-kan-overtage/', '/nyheder/',
  '/jobtemperaturen/', '/guides/', '/guides/undervisning-og-vejledning/', '/guides/eksperter-om-ai-og-job-2026/', '/sadan-beregnes-barometeret/', '/om/', '/findes-ikke/',
];

// En lille webserver, der viser dist/ som på GitHub Pages.
const TYPER = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.csv': 'text/csv; charset=utf-8', '.txt': 'text/plain' };
const server = createServer((req, res) => {
  let sti = join(DIST, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (existsSync(sti) && statSync(sti).isDirectory()) sti = join(sti, 'index.html');
  const findes = existsSync(sti) && statSync(sti).isFile();
  res.writeHead(findes ? 200 : 404, { 'content-type': TYPER[findes ? extname(sti) : '.html'] || 'application/octet-stream' });
  res.end(readFileSync(findes ? sti : join(DIST, '404.html')));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const BASE = `http://127.0.0.1:${server.address().port}`;

let fejl = 0;

// 1) Tilgængelighed
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
for (const [navn, bredde] of [['mobil', 390], ['computer', 1280]]) {
  const side = await browser.newPage({ viewport: { width: bredde, height: 900 } });
  for (const url of SIDER) {
    await side.goto(BASE + url, { waitUntil: 'load' });
    await side.addScriptTag({ content: axeKilde });
    const res = await side.evaluate(async () => (await window.axe.run(document, { resultTypes: ['violations'] })).violations
      .map((v) => ({ id: v.id, impact: v.impact, help: v.help, antal: v.nodes.length, eksempel: v.nodes[0]?.target?.join(' ') })));
    for (const v of res) {
      const alvorlig = v.impact === 'serious' || v.impact === 'critical';
      if (alvorlig) fejl++;
      console.log(`${alvorlig ? '✗' : '!'} ${url} (${navn}): ${v.help} [${v.id}, ${v.impact}, ${v.antal} sted(er), fx ${v.eksempel}]`);
    }
  }
  await side.close();
}
await browser.close();
console.log(fejl ? `✗ Tilgængelighed: ${fejl} alvorlige fejl.` : `✓ Tilgængelighed: ingen alvorlige fejl på ${SIDER.length} sider (mobil og computer).`);

// 2) Hastighed og kvalitet med Lighthouse
const chromeSti = process.env.CHROME || chromium.executablePath();
for (const url of ['/', `/fag/${job.id}/`]) {
  let rapport;
  try {
    // Asynkront, så webserveren i denne proces kan svare Lighthouse imens.
    const { stdout } = await promisify(execFile)(process.execPath, [LIGHTHOUSE, BASE + url, '--output=json', '--quiet',
      '--only-categories=performance,accessibility,best-practices,seo', '--chrome-flags=--headless=new --no-sandbox'],
      { env: { ...process.env, CHROME_PATH: chromeSti }, maxBuffer: 64 * 1024 * 1024, timeout: 180_000 });
    rapport = JSON.parse(stdout);
  } catch (e) {
    console.log(`✗ Lighthouse kunne ikke køre på ${url}: ${e.message.split('\n')[0]}`);
    fejl++;
    continue;
  }
  const scorer = Object.entries(GRAENSER).map(([k, min]) => {
    const s = Math.round((rapport.categories[k]?.score ?? 0) * 100);
    if (s < min) fejl++;
    return `${rapport.categories[k]?.title ?? k} ${s}${s < min ? ` (under ${min})` : ''}`;
  });
  console.log(`${scorer.some((s) => s.includes('under')) ? '✗' : '✓'} Lighthouse ${url}: ${scorer.join(', ')}`);
}

server.close();
if (fejl) process.exit(1);
