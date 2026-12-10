// Minimal læser til Excel-filer (.xlsx) uden eksterne pakker. Læser første ark som rækker af tekst.
// En .xlsx-fil er en zip-fil med XML. Vi pakker den ud med Nodes indbyggede zlib.
import { inflateRawSync } from 'node:zlib';

function unzip(buf) {
  // Find "End of central directory" bagfra.
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Ikke en gyldig xlsx-fil (zip)');
  const antal = buf.readUInt16LE(eocd + 10);
  let pos = buf.readUInt32LE(eocd + 16);
  const filer = new Map();
  for (let n = 0; n < antal; n++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) throw new Error('Fejl i zip-indholdsfortegnelsen');
    const metode = buf.readUInt16LE(pos + 10);
    const komprimeret = buf.readUInt32LE(pos + 20);
    const navnLaengde = buf.readUInt16LE(pos + 28), ekstra = buf.readUInt16LE(pos + 30), kommentar = buf.readUInt16LE(pos + 32);
    const lokal = buf.readUInt32LE(pos + 42);
    const navn = buf.toString('utf8', pos + 46, pos + 46 + navnLaengde);
    const start = lokal + 30 + buf.readUInt16LE(lokal + 26) + buf.readUInt16LE(lokal + 28);
    const data = buf.subarray(start, start + komprimeret);
    filer.set(navn, () => (metode === 0 ? data : inflateRawSync(data)));
    pos += 46 + navnLaengde + ekstra + kommentar;
  }
  return filer;
}

const entiteter = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const afkod = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : entiteter[e] ?? m);
const tekster = (xml) => [...xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => afkod(m[1])).join('');
const kolonne = (ref) => [...ref.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** Læser første ark i en xlsx-fil og returnerer en liste af rækker (arrays af tekst). */
export function laesXlsx(buf) {
  const filer = unzip(buf);
  const hent = (navn) => filer.get(navn)?.().toString('utf8');
  const delte = [...(hent('xl/sharedStrings.xml') || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => tekster(m[1]));
  const ark = hent('xl/worksheets/sheet1.xml');
  if (!ark) throw new Error('xlsx-filen har intet første ark');
  const rows = [];
  for (const r of ark.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attr = c[1], indhold = c[2] || '';
      const ref = /\br="([A-Z]+\d+)"/.exec(attr)?.[1];
      const type = /\bt="(\w+)"/.exec(attr)?.[1];
      const v = /<v>([\s\S]*?)<\/v>/.exec(indhold)?.[1];
      let vaerdi = '';
      if (type === 's') vaerdi = delte[Number(v)] ?? '';
      else if (type === 'inlineStr') vaerdi = tekster(indhold);
      else if (v != null) vaerdi = afkod(v);
      row[ref ? kolonne(ref) : row.length] = vaerdi;
    }
    rows.push(Array.from(row, (x) => x ?? ''));
  }
  return rows;
}
