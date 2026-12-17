// Tjekker skrivestilen i den byggede side: ingen tankestreger (– eller —) i sidens egne tekster.
// Undtaget er bindestreg mellem tal (fx 25–29), "–" alene som tegn for et tal, der mangler,
// mediernes egne overskrifter (listen med nyheder) og ordrette citater på originalsproget.
// Bliver rødt i GitHub Actions, hvis der findes en tankestreg. Siden er allerede bygget.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { p } from './lib/util.mjs';

const DIST = p('dist');
const filer = [];
(function find(dir) {
  for (const navn of readdirSync(dir)) {
    const sti = join(dir, navn);
    if (statSync(sti).isDirectory()) find(sti);
    else if (navn.endsWith('.html')) filer.push(sti);
  }
})(DIST);

const fund = [];
for (const fil of filer) {
  const html = readFileSync(fil, 'utf8')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/<ul class="news">[\s\S]*?<\/ul>/g, '')
    .replace(/<details class="citat-original">[\s\S]*?<\/details>/g, '')
    .replace(/<([a-z0-9]+)\b[^>]*\blang="en"[^>]*>[\s\S]*?<\/\1>/g, '');
  // Både synlig tekst og tekst i title, description og alt.
  const tekster = [
    ...html.replace(/<[^>]+>/g, '\n').split('\n'),
    ...[...html.matchAll(/\b(?:content|alt|title|aria-label)="([^"]*)"/g)].map((m) => m[1]),
  ];
  for (const t of tekster) {
    const renset = t.replace(/\d\s*[–—]\s*\d/g, '').trim();
    if (!/[–—]/.test(renset) || /^[–—]$/.test(renset)) continue;
    fund.push(`${relative(DIST, fil)}: ${t.trim().slice(0, 120)}`);
  }
}

if (fund.length) {
  console.log(`✗ Fandt ${fund.length} tankestreg(er) i sidens tekster. Brug komma, kolon eller punktum i stedet:`);
  for (const f of [...new Set(fund)].slice(0, 50)) console.log(`  ${f}`);
  process.exit(1);
}
console.log(`✓ Ingen tankestreger i ${filer.length} sider.`);
