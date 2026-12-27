// Henter løn pr. fag fra Danmarks Statistik (tabel LONS20) og gemmer den i data/loen.json.
//
// Hvert job på siden er koblet til en fagkode (ISCO-08, i Danmark DISCO-08). For hver kode hentes den
// standardberegnede månedsfortjeneste (før skat, inkl. pension og personalegoder) for alle sektorer,
// time- og fastlønnede, uden unge og elever. Findes koden ikke i tabellen, eller er tallet ikke offentliggjort,
// bruges gruppen over (de tre første cifre), og det står i filen.
// Antal fuldtidsansatte gemmes også for 2022 (året hvor ChatGPT kom), for faget og for hele arbejdsmarkedet,
// så jobsiderne selv kan skrive, hvordan antallet har udviklet sig.
// Tallene kommer én gang om året, så scriptet køres sammen med uddannelsestallene hver mandag.
// Brug:  node scripts/hent-loen.mjs
import { readJson, writeJson } from './lib/util.mjs';
import { hentTabel, tabelInfo } from './lib/dst.mjs';

const FIL = 'data/loen.json';
const TABEL = 'LONS20';
const FOER = '2022';
const job = readJson('data/jobs.json').job;
// Feltet disco på et job bruges, hvor Danmark har sin egen kode for faget (fx 2343 for pædagoger).
const koder = [...new Set(job.map((j) => j.disco || j.isco))].sort();

// Er Danmarks Statistiks server nede, melder "Opdater data og publicér" det allerede. De gamle tal beholdes.
const nede = (e) => {
  if (!e.dstNede) throw e;
  console.log('::warning title=Løn pr. fag::Danmarks Statistiks server svarer ikke. De gamle tal beholdes, og næste kørsel prøver igen.');
  process.exit(0);
};
const info = await tabelInfo(TABEL).catch(nede);
const arbf = info.variables.find((v) => v.id === 'ARBF').values;
const findes = new Set(arbf.map((v) => v.id));
const navn = Object.fromEntries(arbf.map((v) => [v.id, v.text.replace(/^\d+\s+/, '').replace(/ - basis$/, '')]));
const hentKoder = [...new Set(koder.flatMap((k) => [k, k.slice(0, 3)]).filter((k) => findes.has(k)))];

const { rows } = await hentTabel(TABEL, {
  ARBF: ['TOT', ...hentKoder],
  LONGRP: ['VOK'],
  'LØNMÅL': ['MDRSNIT', 'ANTAL'],
}).catch(nede);

// Seneste år med et tal for hver kode.
const senest = {};
for (const r of rows) {
  const k = `${r.ARBF}|${r['LØNMÅL']}`;
  if (!senest[k] || r.tid > senest[k].tid) senest[k] = r;
}
// Antal fuldtidsansatte i det seneste år og i 2022. Mangler et af tallene, udelades feltet.
const ansatte = (kode) => {
  const nu = senest[`${kode}|ANTAL`];
  const foer = rows.find((r) => r.ARBF === kode && r['LØNMÅL'] === 'ANTAL' && r.tid === FOER);
  return nu?.vaerdi && foer?.vaerdi && nu.tid > FOER ? { aar: nu.tid, antal: nu.vaerdi, foerAar: FOER, foer: foer.vaerdi } : null;
};
const fag = {};
const mangler = [];
for (const kode of koder) {
  const brugt = [kode, kode.slice(0, 3)].find((k) => senest[`${k}|MDRSNIT`]);
  if (!brugt) { mangler.push(kode); continue; }
  const l = senest[`${brugt}|MDRSNIT`];
  fag[kode] = {
    kr: Math.round(l.vaerdi / 100) * 100,
    aar: l.tid,
    antal: senest[`${brugt}|ANTAL`]?.vaerdi ?? null,
    kode: brugt,
    navn: navn[brugt],
    ansatte: ansatte(brugt),
  };
}

const gammel = readJson(FIL, {});
writeJson(FIL, {
  _forklaring: 'Gennemsnitlig månedsløn pr. fag (DISCO-08) fra Danmarks Statistik, tabel LONS20: standardberegnet månedsfortjeneste før skat, inkl. pension og personalegoder, alle sektorer, time- og fastlønnede, uden unge og elever. kr er afrundet til nærmeste 100 kr. antal er antal fuldtidsbeskæftigede i lønstatistikken. kode og navn er den kode i tabellen, tallet gælder; er den kortere end fagets kode, gælder tallet hele gruppen, fordi faget ikke findes alene i tabellen. ansatte er antal fuldtidsansatte i det seneste år og i 2022, og alle er det samme for hele arbejdsmarkedet; de bruges i jobsidernes tekst. Siden viser kun løn og ansatte, hvor antal er mindst 1.000. Opdateres af scripts/hent-loen.mjs.',
  kilde: 'Danmarks Statistik, tabel LONS20 (CC BY 4.0)',
  url: 'https://www.statistikbanken.dk/LONS20',
  alle: ansatte('TOT'),
  fag,
});
const aendret = Object.keys(fag).filter((k) => JSON.stringify(fag[k]) !== JSON.stringify(gammel.fag?.[k]));
console.log(`Løn for ${Object.keys(fag).length} fag gemt. Ændret: ${aendret.length}.`);
if (mangler.length) {
  console.error(`Ingen løn for: ${mangler.join(', ')}`);
  process.exitCode = 1;
}
