import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const p = (...parts) => join(ROOT, ...parts);

export function readJson(file, fallback = null) {
  const f = p(file);
  if (!existsSync(f)) return fallback;
  return JSON.parse(readFileSync(f, 'utf8'));
}

export function writeJson(file, data) {
  const f = p(file);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(data, null, 2) + '\n');
}

// Fejltekst med årsag. Nodes fetch siger kun "fetch failed"; den egentlige årsag (fx ECONNREFUSED) ligger i cause.
export const fejlTekst = (e) => `${e?.message || e}${e?.cause?.code ? ` (${e.cause.code})` : ''}`;

export const clamp = (x, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, x));

// Perioder fra Danmarks Statistik: "2026M09" (måned) og "2026K2" (kvartal).
const MAANEDER = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];

export function periodeTekst(periode) {
  let m = /^(\d{4})M(\d{2})$/.exec(periode);
  if (m) return `${MAANEDER[Number(m[2]) - 1]} ${m[1]}`;
  m = /^(\d{4})K(\d)$/.exec(periode);
  if (m) return `${m[2]}. kvartal ${m[1]}`;
  return periode;
}

export function kortPeriode(periode) {
  const m = /^(\d{4})M(\d{2})$/.exec(periode);
  if (m) return `${MAANEDER[Number(m[2]) - 1].slice(0, 3)}${m[2] === '05' ? '' : '.'} ${m[1]}`; // "maj" er ikke forkortet
  return periodeTekst(periode);
}

// Samme periode et år tidligere.
export function aaretFoer(periode) {
  let m = /^(\d{4})(M\d{2}|K\d)$/.exec(periode);
  return m ? `${Number(m[1]) - 1}${m[2]}` : null;
}

// De 4 kvartaler, der slutter med kvartal q (ældste først).
export function fireKvartaler(q) {
  let [y, k] = q.split('K').map(Number);
  const ud = [];
  for (let i = 0; i < 4; i++) { ud.unshift(`${y}K${k}`); if (--k === 0) { k = 4; y--; } }
  return ud;
}

// Kvartalet en måned ligger i.
export function kvartalFor(maaned) {
  const m = /^(\d{4})M(\d{2})$/.exec(maaned);
  return `${m[1]}K${Math.ceil(Number(m[2]) / 3)}`;
}

export const sortPerioder = (arr) => [...arr].sort();

export function datoTekst(iso) {
  return new Date(iso).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Copenhagen' });
}

export function kortDato(iso) {
  return new Date(iso).toLocaleDateString('da-DK', { day: 'numeric', month: 'short', timeZone: 'Europe/Copenhagen' });
}

export const tal = (x, dec = 0) => x.toLocaleString('da-DK', { minimumFractionDigits: dec, maximumFractionDigits: dec });

export const pct = (x, dec = 0) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${tal(Math.abs(x), dec)}\u00a0%`;

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
