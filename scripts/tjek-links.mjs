// Tjekker, at alle interne links i dist/ peger på en side eller fil, der findes.
// Køres efter build. Finder det døde links, slutter det med fejlkode 1, så GitHub giver besked.
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { p, readJson } from './lib/util.mjs';

const DIST = p('dist');
const base = readJson('config/site.json').basePath || '';
const filer = [];
(function gaa(d) { for (const f of readdirSync(d)) { const x = join(d, f); statSync(x).isDirectory() ? gaa(x) : x.endsWith('.html') && filer.push(x); } })(DIST);

let antal = 0;
const doede = [];
for (const f of filer) {
  for (const m of readFileSync(f, 'utf8').matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
    antal++;
    let sti = m[1].startsWith(base + '/') ? m[1].slice(base.length) : m[1];
    let mål = join(DIST, sti);
    if (sti.endsWith('/')) mål = join(mål, 'index.html');
    if (!existsSync(mål)) doede.push(`${f.slice(DIST.length)} -> ${m[1]}`);
  }
}
console.log(`Tjekkede ${antal} interne links på ${filer.length} sider.`);
if (doede.length) {
  console.error(`Døde links (${doede.length}):\n  ${[...new Set(doede)].slice(0, 50).join('\n  ')}`);
  process.exitCode = 1;
}
