// Henter data fra alle kilder, gemmer dem i data/ og regner barometeret ud.
// Fejler en kilde, beholdes de senest gemte data for den, og fejlen skrives i data/status.json.
// Scriptet afslutter altid uden fejl, så siden kan bygges. scripts/check-status.mjs melder fejl bagefter.
import { readdirSync } from 'node:fs';
import { readJson, writeJson, p, sortPerioder } from './lib/util.mjs';
import { hentTabel, tabelInfo } from './lib/dst.mjs';
import { hentFeed, lavFilter, lavUdeluk } from './lib/news.mjs';
import { beregn } from './lib/barometer.mjs';

const cfg = readJson('config/barometer.json');
const nyhedCfg = readJson('config/nyheder.json');
const fag = readdirSync(p('content/fag')).filter((f) => f.endsWith('.json')).map((f) => readJson(`content/fag/${f}`));
const forrigeStatus = readJson('data/status.json', { kilder: {}, feeds: {} });
// Kun kilder fra denne kørsel – gamle, fjernede kilder forsvinder.
// Filen ændres kun, når en kilde skifter tilstand, så robotten ikke gemmer et commit hver time.
const status = { kilder: {}, feeds: {} };
const nu = new Date().toISOString();
const idag = nu.slice(0, 10);

// Tilstand for én kilde: hvornår den sidst virkede (dato), og hvornår den begyndte at fejle (tidspunkt).
function tilstand(forrige = {}, fejl = null, info) {
  if (!fejl) return { ok: true, senesteSucces: idag, foersteFejl: null, fejl: null, ...(info !== undefined && { info }) };
  return {
    ok: false,
    senesteSucces: forrige.senesteSucces ?? null,
    foersteFejl: forrige.ok === false && forrige.foersteFejl ? forrige.foersteFejl : nu,
    fejl,
  };
}

async function kilde(navn, fn) {
  try {
    const info = await fn();
    status.kilder[navn] = tilstand(forrigeStatus.kilder?.[navn], null, info);
    console.log(`✓ ${navn}${info ? ': ' + info : ''}`);
  } catch (e) {
    status.kilder[navn] = tilstand(forrigeStatus.kilder?.[navn], String(e.message || e));
    console.log(`✗ ${navn}: ${e.message || e}`);
  }
}

// 1) Fuldtidsledige pr. a-kasse (måned).
await kilde('Danmarks Statistik – ledige pr. a-kasse (AUF01)', async () => {
  const koder = new Set(['TOT', ...Object.keys(cfg.ledighed.udsatte), ...Object.keys(cfg.ledighed.lidtUdsatte)]);
  fag.forEach((f) => f.akasse && koder.add(f.akasse.kode));
  const { info, rows } = await hentTabel(cfg.ledighed.tabel, { AKASSE: [...koder] });
  const series = {};
  for (const r of rows) (series[r.AKASSE] ??= {})[r.tid] = r.vaerdi;
  for (const k of koder) if (!series[k]) throw new Error(`A-kasse ${k} mangler i svaret`);
  const perioder = sortPerioder(new Set(rows.map((r) => r.tid)));
  writeJson('data/sources/auf01.json', { hentet: nu, opdateretHosKilden: info.updated, perioder, series });
  return `${perioder.at(-1)}`;
});

// 2) Ledighed i procent, hele landet (måned).
await kilde('Danmarks Statistik – ledighed i procent (AUP01)', async () => {
  const { info, rows } = await hentTabel('AUP01');
  const series = Object.fromEntries(rows.map((r) => [r.tid, r.vaerdi]));
  const perioder = sortPerioder(Object.keys(series));
  writeJson('data/sources/aup01.json', { hentet: nu, opdateretHosKilden: info.updated, perioder, series });
  return perioder.at(-1);
});

// 3) Ledighed i procent pr. a-kasse (måned) – bruges i barometeret, så a-kassernes størrelse ikke forstyrrer.
await kilde('Danmarks Statistik – ledighed i procent pr. a-kasse (AUP03)', async () => {
  const koder = new Set(['TOT', ...Object.keys(cfg.ledighed.udsatte), ...Object.keys(cfg.ledighed.lidtUdsatte)]);
  fag.forEach((f) => f.akasse && koder.add(f.akasse.kode));
  const { info, rows } = await hentTabel(cfg.ledighed.procentTabel, { AKASSE: [...koder] });
  const series = {};
  for (const r of rows) (series[r.AKASSE] ??= {})[r.tid] = r.vaerdi;
  for (const k of koder) if (!series[k]) throw new Error(`A-kasse ${k} mangler i svaret`);
  const perioder = sortPerioder(new Set(rows.map((r) => r.tid)));
  writeJson('data/sources/aup03.json', { hentet: nu, opdateretHosKilden: info.updated, perioder, series });
  return perioder.at(-1);
});

// 4) Ledige stillinger pr. branche (kvartal).
await kilde('Danmarks Statistik – ledige stillinger (LSK14)', async () => {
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
  writeJson('data/sources/stillinger.json', {
    hentet: nu, tabel: st.tabel, opdateretHosKilden: info.updated, perioder, brancher,
    udsatte: Object.keys(st.udsatte), lidtUdsatte: Object.keys(st.lidtUdsatte), itKode: st.itKode,
  });
  return perioder.at(-1);
});

// 5) Nyheder fra RSS.
await kilde('Nyheder (RSS)', async () => {
  const arkiv = readJson('data/news-archive.json', { startet: nu, items: [] });
  // Samme artikel kan stå hos flere medier (fx Version2 og Ingeniøren) – kendes på link eller overskrift.
  const noegle = (t) => t.toLowerCase().replace(/[^a-z0-9æøå]+/g, ' ').trim();
  const set = new Set();
  const udelukket = lavUdeluk(nyhedCfg);
  arkiv.items = arkiv.items.filter((i) => { const k = noegle(i.title); if (udelukket(i.title)) return false; if (set.has(k)) return false; set.add(k); return true; });
  const kendte = new Set(arkiv.items.flatMap((i) => [i.link, noegle(i.title)]));
  const match = lavFilter(nyhedCfg);
  const fejl = [];
  let nye = 0, okFeeds = 0;
  for (const k of nyhedCfg.kilder) {
    const feedNavn = `${k.navn} (${k.url})`;
    try {
      const items = await hentFeed(k.url);
      okFeeds++;
      status.feeds[feedNavn] = tilstand(forrigeStatus.feeds?.[feedNavn]);
      for (const it of items) {
        if (kendte.has(it.link) || kendte.has(noegle(it.title)) || !match(it)) continue;
        kendte.add(it.link); kendte.add(noegle(it.title));
        arkiv.items.push({ title: it.title, link: it.link, source: k.navn, date: it.date, firstSeen: nu });
        nye++;
      }
    } catch (e) {
      fejl.push(feedNavn);
      status.feeds[feedNavn] = tilstand(forrigeStatus.feeds?.[feedNavn], e.message);
    }
  }
  // Behold et års historik.
  const graense = Date.now() - 400 * 86_400_000;
  arkiv.items = arkiv.items
    .filter((i) => Date.parse(i.date || i.firstSeen) >= graense)
    .sort((a, b) => Date.parse(b.date || b.firstSeen) - Date.parse(a.date || a.firstSeen));
  writeJson('data/news-archive.json', arkiv);
  if (!okFeeds) throw new Error('Ingen feeds kunne hentes: ' + fejl.join('; '));
  // Enkelte feeds, der fejler, gør ikke hele kilden rød – de følges hver for sig i status.feeds.
  return fejl.length ? `${okFeeds} af ${nyhedCfg.kilder.length} feeds svarede` : 'alle feeds svarede';
});

// 6) Beregn barometeret ud fra de gemte data (også hvis en kilde fejlede ovenfor).
await kilde('Beregning af barometeret', async () => {
  const res = beregn({
    auf01: readJson('data/sources/auf01.json'),
    aup01: readJson('data/sources/aup01.json'),
    aup03: readJson('data/sources/aup03.json'),
    lsk11: readJson('data/sources/stillinger.json'),
    arkiv: readJson('data/news-archive.json'),
    cfg, fag,
  });
  writeJson('data/barometer.json', res);
  // Daglig log over den aktuelle værdi.
  const log = readJson('data/history.json', []);
  const dag = nu.slice(0, 10);
  const post = { dato: dag, vaerdi: res.vaerdi, niveau: res.niveau, dataPeriode: res.periode };
  if (log.at(-1)?.dato === dag) log[log.length - 1] = post; else log.push(post);
  writeJson('data/history.json', log);
  return `${res.vaerdi} (${res.niveau})`;
});

writeJson('data/status.json', status);
