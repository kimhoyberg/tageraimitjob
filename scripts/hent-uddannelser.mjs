// Henter de officielle tal til uddannelserne på "Dit fag" og opdaterer data/uddannelser.json.
//
//  1. Søgning (videregående): Uddannelses- og Forskningsstyrelsens notat om søgningen pr. 5. juli, tabel 2.1
//     (PDF; læses med pdftotext fra poppler-utils).
//  2. Ledighed for nyuddannede: datafilen bag Uddannelseszoom (Excel; landstal, kolonnen ledighed_nyudd).
//  3. Tilgang (erhvervsuddannelser): Danmarks Statistik, tabel UDDAKT35.
//  4. Status efter afgang (erhvervsuddannelser og uddannelser uden tal i Uddannelseszoom): Danmarks Statistik,
//     tabel OVGARB10. Gælder hele fagområdet eller uddannelsesgruppen, ikke den enkelte uddannelse.
//
// Hver uddannelse fortæller under "kilder", hvor dens tal står. Tekster og "fører_til" røres ikke.
// Fejler en kilde, beholdes de gamle tal for den, og scriptet slutter med fejlkode 1, så GitHub giver besked.
// ufsn.dk afviser GitHubs servere (HTTP 406), så den ugentlige kørsel bruger --uden-ufs og henter kun tallene
// fra Danmarks Statistik. Søgning og ledighed (punkt 1 og 2) skifter én gang om året; fra juli giver kørslen besked,
// når årets søgetal mangler, og så hentes de fra en almindelig forbindelse, fx en Claude-session:
//        NODE_USE_ENV_PROXY=1 node scripts/hent-uddannelser.mjs   (NODE_USE_ENV_PROXY kun bag en proxy)
// Brug:  node scripts/hent-uddannelser.mjs            (opdaterer filen)
//        node scripts/hent-uddannelser.mjs --tjek     (viser ændringer uden at gemme)
//        node scripts/hent-uddannelser.mjs --uden-ufs (springer tallene fra ufsn.dk over)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readJson, writeJson } from './lib/util.mjs';
import { hentTabel } from './lib/dst.mjs';
import { laesXlsx } from './lib/xlsx.mjs';

const FIL = 'data/uddannelser.json';
const UFS = 'https://ufsn.dk';
const SOEG_SIDE = `${UFS}/statistik/soegning-og-optag-paa-videregaaende-uddannelser/`;
const ZOOM_SIDE = `${UFS}/statistik/uddannelseszoom/`;
const DST_URL = 'https://www.statistikbanken.dk/UDDAKT35';
const OVG_URL = 'https://www.statistikbanken.dk/OVGARB10';
const tjek = process.argv.includes('--tjek');
const udenUfs = process.argv.includes('--uden-ufs');

const data = readJson(FIL);
const fejl = [];
const aendringer = [];
const tal = (n) => n.toLocaleString('da-DK');
const fortegn = (pct) => `${pct > 0 ? '+' : pct < 0 ? '−' : ''}${Math.abs(pct)} %`;

async function hent(url, binaer = false) {
  const res = await fetch(url, { signal: AbortSignal.timeout(120_000), headers: { 'user-agent': 'tageraimitjob.dk (statistik)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fra ${url}`);
  return binaer ? Buffer.from(await res.arrayBuffer()) : res.text();
}
// Finder et link på en side ud fra et mønster og gør det absolut.
function findLinks(html, moenster) {
  return [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter((h) => moenster.test(h))
    .map((h) => new URL(h, UFS).href.replace(/^http:/, 'https:'));
}
function saet(u, felt, ny) {
  const gammel = u[felt];
  if (JSON.stringify(gammel) === JSON.stringify(ny)) return;
  u[felt] = ny;
  aendringer.push(`${u.navn}: ${felt} ${gammel ? JSON.stringify(gammel.procent ?? gammel.tekst ?? gammel.ledige) : 'null'} -> ${ny ? JSON.stringify(ny.procent ?? ny.tekst ?? ny.ledige) : 'null'}`);
}

// 1. Søgningen til de 25 mest søgte videregående uddannelser
async function soegning() {
  const side = await hent(SOEG_SIDE);
  const notater = findLinks(side, /notat-5-juli-(\d{4})\.pdf$/i).sort((a, b) => b.match(/(\d{4})\.pdf/i)[1] - a.match(/(\d{4})\.pdf/i)[1]);
  if (!notater.length) throw new Error('Fandt intet notat om 5. juli-søgningen på ' + SOEG_SIDE);
  const url = notater[0];
  const mappe = mkdtempSync(join(tmpdir(), 'udd-'));
  let tekst;
  try {
    writeFileSync(join(mappe, 'notat.pdf'), await hent(url, true));
    tekst = execFileSync('pdftotext', ['-layout', join(mappe, 'notat.pdf'), '-'], { encoding: 'utf8' });
  } finally { rmSync(mappe, { recursive: true, force: true }); }
  // Tabel 2.1 i bilaget (anden forekomst af overskriften, den første står i tabeloversigten).
  const start = tekst.lastIndexOf('Tabel 2.1');
  const slut = tekst.indexOf('Kilde:', start);
  if (start < 0 || slut < 0) throw new Error('Fandt ikke tabel 2.1 i notatet');
  const linjer = tekst.slice(start, slut).split('\n');
  const aar = linjer.map((l) => l.match(/\b(20\d\d)\s+(20\d\d)\s+(20\d\d)\s+(20\d\d)\s+(20\d\d)\b/)).find(Boolean);
  if (!aar) throw new Error('Fandt ikke årstallene i tabel 2.1');
  const [nu, foer] = [Number(aar[5]), Number(aar[4])];
  const rk = [];
  for (const l of linjer) {
    const m = l.match(/^\s*(\S.*?)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)\s+(-?\d+)\s*$/);
    if (m) rk.push({ navn: m[1].trim(), foer: Number(m[5].replace(/\./g, '')), nu: Number(m[6].replace(/\./g, '')), pct: Number(m[8]) });
  }
  if (rk.length !== 25) throw new Error(`Forventede 25 uddannelser i tabel 2.1, fandt ${rk.length}`);
  const kilde = `Uddannelses- og Forskningsstyrelsen: Søgning ${nu}, notat 5. juli ${nu}, tabel 2.1`;
  const brugt = new Set();
  for (const u of data.uddannelser.filter((x) => x.kilder?.soegning)) {
    const r = rk.find((x) => x.navn === u.kilder.soegning);
    if (!r) continue; // Ikke længere i top 25: det gamle tal (med årstal) beholdes, og det meldes nedenfor.
    brugt.add(r.navn);
    saet(u, 'soegning_udvikling', { tekst: `${tal(r.nu)} søgte som 1. prioritet i ${nu} mod ${tal(r.foer)} i ${foer} (${fortegn(r.pct)}).`, kilde, url });
  }
  const nye = rk.filter((r) => !brugt.has(r.navn)).map((r) => r.navn);
  const ude = data.uddannelser.filter((u) => u.kilder?.soegning && !rk.some((r) => r.navn === u.kilder.soegning)).map((u) => u.navn);
  return { aar: nu, nye_i_top25: nye, ikke_laengere_i_top25: ude };
}

// 2. Ledighed for nyuddannede fra Uddannelseszoom
const MD = { jan: 'januar', feb: 'februar', mar: 'marts', apr: 'april', maj: 'maj', may: 'maj', jun: 'juni', jul: 'juli', aug: 'august', sep: 'september', okt: 'oktober', oct: 'oktober', nov: 'november', dec: 'december' };
async function ledighed() {
  const side = await hent(ZOOM_SIDE);
  const fil = findLinks(side, /\/media\/.+samlet.*\.xlsx$/i)[0] || findLinks(side, /\/media\/.+\.xlsx$/i).find((h) => !/kobling/i.test(h));
  if (!fil) throw new Error('Fandt ikke datafilen på ' + ZOOM_SIDE);
  const rows = laesXlsx(await hent(fil, true));
  const h = rows[0];
  const ix = (k) => { const i = h.indexOf(k); if (i < 0) throw new Error(`Kolonnen ${k} mangler i Uddannelseszoom`); return i; };
  const [iUdbud, iTitel, iType, iLed, iPer, iAggr] = ['udbud_id', 'Titel', 'displaydocclass', 'ledighed_nyudd', 'ledighed_nyudd_statusaar', 'ledighed_nyudd_aggr'].map(ix);
  const land = rows.slice(1).filter((r) => r[iUdbud] === '999999');
  const dato = fil.match(/(\d{1,2})([a-z]{3})(\d{4})\.xlsx$/i);
  const kilde = `Uddannelses- og Forskningsstyrelsen: Data fra Uddannelseszoom${dato && MD[dato[2].toLowerCase()] ? ` (${Number(dato[1])}. ${MD[dato[2].toLowerCase()]} ${dato[3]})` : ''}`;
  for (const u of data.uddannelser) {
    const k = u.kilder?.ledighed;
    if (!k) continue;
    const r = k.undergruppe
      ? land.find((x) => x[iAggr] === `Landstal for undergruppe: ${k.undergruppe}`)
      : land.find((x) => x[iTitel] === k.titel && x[iType] === k.type);
    const procent = r ? Number(String(r[iLed]).replace(',', '.')) : NaN;
    const per = r?.[iPer].match(/^(\d{4})\d{2}-(\d{4})\d{2}$/);
    if (!r || r[iLed] === '' || !Number.isFinite(procent) || procent < 0 || procent > 100 || !per) {
      fejl.push(`Ledighed: intet gyldigt tal for ${u.navn} i Uddannelseszoom, det gamle tal beholdes`);
      continue;
    }
    saet(u, 'dimittendledighed', { procent, aar: `${per[1]}–${per[2]}`, ...(k.note ? { note: k.note } : {}), kilde, url: ZOOM_SIDE });
  }
}

// 3. Tilgang til erhvervsuddannelserne fra Danmarks Statistik
async function tilgang() {
  const eud = data.uddannelser.filter((u) => u.kilder?.tilgang_dst);
  // Alle erhvervsuddannelser hentes, så vi også kan se, om top 10 har ændret sig.
  const { info } = await hentTabel('UDDAKT35', { UDDANNELSE: ['H30'], FSTATUS: ['T'] });
  const koder = info.variables.find((v) => v.id === 'UDDANNELSE').values.filter((v) => /^H30\d{4}$/.test(v.id));
  const { rows } = await hentTabel('UDDAKT35', { UDDANNELSE: koder.map((v) => v.id), FSTATUS: ['T'] });
  const aar = [...new Set(rows.map((r) => r.tid))].sort();
  const [foer, nu] = aar.slice(-2);
  const v = (kode, t) => rows.find((r) => r.UDDANNELSE === kode && r.tid === t)?.vaerdi;
  for (const u of eud) {
    const [a, b] = [v(u.kilder.tilgang_dst, nu), v(u.kilder.tilgang_dst, foer)];
    if (!(a > 0) || !(b > 0)) { fejl.push(`Tilgang: intet tal for ${u.navn} i UDDAKT35, det gamle tal beholdes`); continue; }
    const pct = Math.round(((a - b) / b) * 100);
    saet(u, 'soegning_udvikling', { tekst: `${tal(a)} begyndte på uddannelsen i ${nu} mod ${tal(b)} i ${foer} (${fortegn(pct)}). Der findes ingen offentlige søgetal pr. erhvervsuddannelse.`, kilde: 'Danmarks Statistik, tabel UDDAKT35', url: DST_URL });
  }
  const top10 = koder.map((k) => ({ kode: k.id, navn: k.text.replace(/^H\d+\s+/, ''), n: v(k.id, nu) || 0 })).sort((a, b) => b.n - a.n).slice(0, 10);
  const vores = new Set(eud.map((u) => u.kilder.tilgang_dst));
  return {
    aar: nu,
    nye_i_top10: top10.filter((t) => !vores.has(t.kode)).map((t) => `${t.navn} (${t.kode})`),
    ikke_laengere_i_top10: eud.filter((u) => !top10.some((t) => t.kode === u.kilder.tilgang_dst)).map((u) => u.navn),
  };
}

// 4. Hvad laver de nyuddannede 21 måneder efter? (Danmarks Statistik, OVGARB10, kun dem, der har fuldført)
async function efterAfgang() {
  const udd = data.uddannelser.filter((u) => u.kilder?.efter_afgang_dst);
  const koder = [...new Set(udd.map((u) => u.kilder.efter_afgang_dst))];
  const { info, rows } = await hentTabel('OVGARB10', { UDDANGROUP: koder, UDDSTAT: ['0'], STATUSAFG: ['TOT', '000', '001', '002'], STATUSTID: ['21M'] });
  const navne = Object.fromEntries(info.variables.find((v) => v.id === 'UDDANGROUP').values.map((v) => [v.id, v.text.replace(/^H\d+\s+/, '')]));
  const aar = [...new Set(rows.map((r) => r.tid))].sort().at(-1);
  const v = (kode, status) => rows.find((r) => r.UDDANGROUP === kode && r.STATUSAFG === status && r.tid === aar)?.vaerdi;
  for (const u of udd) {
    const kode = u.kilder.efter_afgang_dst;
    const [alle, udd_, job, ledig] = ['TOT', '000', '001', '002'].map((s) => v(kode, s));
    if (!(alle > 0) || [udd_, job, ledig].some((x) => x == null)) { fejl.push(`Efter afgang: intet tal for ${u.navn} i OVGARB10, det gamle tal beholdes`); continue; }
    const pct = (x) => Math.round((x / alle) * 100);
    saet(u, 'efter_afgang', { aar, gruppe: navne[kode], antal: alle, i_job: pct(job), i_uddannelse: pct(udd_), ledige: pct(ledig), kilde: 'Danmarks Statistik, tabel OVGARB10', url: OVG_URL });
  }
}

const kontrol = { ...(data.kontrol || {}) };
const dele = [['søgning', soegning], ['ledighed', ledighed], ['tilgang', tilgang], ['efter afgang', efterAfgang]].filter(([n]) => !udenUfs || !['søgning', 'ledighed'].includes(n));
for (const [navn, fn] of dele) {
  try {
    const res = await fn();
    if (navn === 'søgning') kontrol.soegning = res;
    if (navn === 'tilgang') kontrol.tilgang = res;
  } catch (e) {
    // Er Danmarks Statistiks server nede, melder "Opdater data og publicér" det allerede. De gamle tal beholdes.
    if (e.dstNede) console.log(`::warning title=${navn}::Danmarks Statistiks server svarer ikke. De gamle tal beholdes, og næste kørsel prøver igen.`);
    else fejl.push(`${navn}: ${e.message}`);
  }
}

if (aendringer.length) data.opdateret = new Date().toISOString().slice(0, 10);
data.kontrol = kontrol;
console.log(aendringer.length ? `Ændringer:\n  ${aendringer.join('\n  ')}` : 'Ingen ændrede tal.');
if (kontrol.soegning?.nye_i_top25?.length) console.log(`Nye i top 25 (${kontrol.soegning.aar}), som mangler på siden: ${kontrol.soegning.nye_i_top25.join(', ')}`);
if (kontrol.soegning?.ikke_laengere_i_top25?.length) console.log(`Ikke længere i top 25: ${kontrol.soegning.ikke_laengere_i_top25.join(', ')}`);
if (kontrol.tilgang?.nye_i_top10?.length) console.log(`Nye i top 10 erhvervsuddannelser (${kontrol.tilgang.aar}), som mangler på siden: ${kontrol.tilgang.nye_i_top10.join(', ')}`);
if (kontrol.tilgang?.ikke_laengere_i_top10?.length) console.log(`Ikke længere i top 10 erhvervsuddannelser: ${kontrol.tilgang.ikke_laengere_i_top10.join(', ')}`);
if (!tjek) writeJson(FIL, data);
// Har listerne over de mest søgte ændret sig, skal der skrives tekster til nye uddannelser i hånden.
const listeAendret = ['soegning', 'tilgang'].some((k) => Object.entries(kontrol[k] || {}).some(([n, v]) => Array.isArray(v) && v.length));
if (listeAendret) {
  fejl.push('Listen over de mest søgte uddannelser har ændret sig (se ovenfor). Tilføj eller fjern uddannelser i data/uddannelser.json, se README.');
}
// Søgetallene kommer 5. juli. Mangler årets tal fra juli, skal de hentes uden for GitHub (se øverst).
const nu = new Date();
if (udenUfs && nu.getMonth() >= 6 && Number(kontrol.soegning?.aar) < nu.getFullYear()) {
  fejl.push(`Søgetal og ledighed for ${nu.getFullYear()} er ikke hentet endnu. ufsn.dk afviser GitHub, så kør scriptet uden --uden-ufs fra en almindelig forbindelse, fx en Claude-session (se øverst i scripts/hent-uddannelser.mjs).`);
}
if (fejl.length) {
  console.error(`Fejl:\n  ${fejl.join('\n  ')}`);
  process.exitCode = 1;
}
