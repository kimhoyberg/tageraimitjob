// Kilderne hos Danmarks Statistik. Bruges af fetch-data.mjs (på GitHub) og hent-dst.mjs (reserven på en dansk computer).
import { readJson, writeJson, sortPerioder } from './util.mjs';
import { hentTabel, tabelInfo } from './dst.mjs';

const cfg = readJson('config/barometer.json');
const udsathed = readJson('config/udsathed.json');
// Kun job med a-kasse eller branche (de oprindelige fagsider) får tal.
const fag = readJson('data/jobs.json').job.filter((j) => j.akasse || j.stillinger);
const nu = new Date().toISOString();

// Gemmer en kildes tal. Er de ens med dem, vi har, beholdes det gamle hentetidspunkt, så filen er uændret,
// og kørslen ikke gemmer og udgiver siden igen uden grund.
export function gemKilde(fil, data) {
  const { hentet, ...foer } = readJson(fil) ?? {};
  const { hentet: _, ...efter } = data;
  writeJson(fil, hentet && JSON.stringify(foer) === JSON.stringify(efter) ? { ...data, hentet } : data);
}

// A-kasser, der indgår: alle, der er koblet til ILO's indeks (config/udsathed.json), samt fagsidernes.
const akasseKoder = () => {
  const k = new Set(['TOT', ...Object.keys(udsathed.akasser)]);
  fag.forEach((f) => f.akasse && k.add(f.akasse.kode));
  return [...k];
};
// Gemmer både alle aldre (series) og unge 25-29 år (unge).
async function hentAkasser(tabel, fil) {
  const koder = akasseKoder();
  const { info, rows } = await hentTabel(tabel, { AKASSE: koder, ALDER: ['TOT', '25-29'] });
  const series = {}, unge = {};
  for (const r of rows) ((r.ALDER === '25-29' ? unge : series)[r.AKASSE] ??= {})[r.tid] = r.vaerdi;
  for (const k of koder) if (!series[k]) throw new Error(`A-kasse ${k} mangler i svaret`);
  const perioder = sortPerioder(new Set(rows.map((r) => r.tid)));
  gemKilde(fil, { hentet: nu, opdateretHosKilden: info.updated, perioder, series, unge });
  return perioder.at(-1);
}

// [navn i data/status.json, hentning]. Hentningen gemmer selv sin fil i data/sources/ og returnerer den nyeste periode.
export const DST_KILDER = [
  // 1) Fuldtidsledige pr. a-kasse (måned), alle og 25-29 år.
  ['Danmarks Statistik: ledige pr. a-kasse (AUF01)', () => hentAkasser('AUF01', 'data/sources/auf01.json')],

  // 2) Ledighed i procent, hele landet (måned).
  ['Danmarks Statistik: ledighed i procent (AUP01)', async () => {
    const { info, rows } = await hentTabel('AUP01');
    const series = Object.fromEntries(rows.map((r) => [r.tid, r.vaerdi]));
    const perioder = sortPerioder(Object.keys(series));
    gemKilde('data/sources/aup01.json', { hentet: nu, opdateretHosKilden: info.updated, perioder, series });
    return perioder.at(-1);
  }],

  // 3) Ledighed i procent pr. a-kasse (måned), alle og 25-29 år.
  ['Danmarks Statistik: ledighed i procent pr. a-kasse (AUP03)', () => hentAkasser('AUP03', 'data/sources/aup03.json')],

  // AI-brug: virksomheder (ITAV28) og befolkningen (KV2AI2), begge årlige.
  ['Danmarks Statistik: brug af AI (ITAV28, KV2AI2)', async () => {
    const v = await hentTabel('ITAV28', { ANVEND: ['1680'] });
    const p = await hentTabel('KV2AI2', { FORMAAAL: ['42920'] });
    const virksomheder = Object.fromEntries(v.rows.map((r) => [r.tid, r.vaerdi]));
    const arbejde = Object.fromEntries(p.rows.map((r) => [r.tid, r.vaerdi]));
    gemKilde('data/sources/ai-brug.json', {
      hentet: nu, virksomheder, arbejde,
      forklaring: { virksomheder: v.info.text, arbejde: p.info.text, enhedVirksomheder: v.info.variables.map((x) => x.text).join(' / '), enhedArbejde: p.info.variables.map((x) => x.text).join(' / ') },
    });
    return `virksomheder ${Object.keys(virksomheder).at(-1)}, arbejde ${Object.keys(arbejde).at(-1)}`;
  }],

  // 4) Ledige stillinger pr. branche (kvartal).
  ['Danmarks Statistik: ledige stillinger (LSK14)', async () => {
    const st = cfg.stillinger;
    const alle = { ...st.udsatte, ...st.lidtUdsatte };
    // Brancher, som fagsiderne bruger (fx IT for programmører).
    fag.forEach((f) => { if (f.stillinger) alle[f.stillinger.kode] ??= f.stillinger.navn; });
    const info = await tabelInfo(st.tabel);
    const brancheVar = info.variables.find((v) => !v.time && Object.keys(alle).every((k) => v.values.some((x) => x.id === k)));
    if (!brancheVar) throw new Error(`Fandt ikke branchekoderne ${Object.keys(alle).join(', ')} i ${st.tabel}`);
    const { rows } = await hentTabel(st.tabel, { [brancheVar.id]: Object.keys(alle) });
    const key = brancheVar.id.toUpperCase();
    const brancher = Object.fromEntries(Object.keys(alle).map((k) => [k, {
      navn: brancheVar.values.find((x) => x.id === k).text.replace(/^\S+\s+/, ''), values: {},
    }]));
    for (const r of rows) if (brancher[r[key]]) brancher[r[key]].values[r.tid] = r.vaerdi;
    const perioder = sortPerioder(new Set(rows.map((r) => r.tid)));
    gemKilde('data/sources/stillinger.json', {
      hentet: nu, tabel: st.tabel, opdateretHosKilden: info.updated, perioder, brancher,
      udsatte: Object.keys(st.udsatte), lidtUdsatte: Object.keys(st.lidtUdsatte), itKode: st.itKode,
    });
    return perioder.at(-1);
  }],
];
