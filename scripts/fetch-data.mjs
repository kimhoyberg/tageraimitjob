// Henter data fra alle kilder, gemmer dem i data/ og regner barometeret ud.
// Fejler en kilde, beholdes de senest gemte data for den, og fejlen skrives i data/status.json.
// Scriptet afslutter altid uden fejl, så siden kan bygges. scripts/check-status.mjs melder fejl bagefter.
import { readJson, writeJson, p, sortPerioder, fejlTekst } from './lib/util.mjs';
import { hentTabel, tabelInfo } from './lib/dst.mjs';
import { hentFeed, lavFilter, lavAiFilter, lavUdeluk, sammeArtikel, mellemrubrikker } from './lib/news.mjs';
import { planlaegAlarm, serverNede } from './lib/alarm.mjs';
import { beregn } from './lib/barometer.mjs';

const cfg = readJson('config/barometer.json');
const nyhedCfg = readJson('config/nyheder.json');
// Kun job med a-kasse eller branche (de oprindelige fagsider) får tal. id bruges som slug.
const fag = readJson('data/jobs.json').job.filter((j) => j.akasse || j.stillinger).map((j) => ({ ...j, slug: j.id }));
const forrigeStatus = readJson('data/status.json', { kilder: {}, feeds: {} });
// Kun kilder fra denne kørsel. Gamle, fjernede kilder forsvinder.
// Filen ændres kun, når en kilde skifter tilstand, så robotten ikke gemmer et commit hver time.
const status = { kilder: {}, feeds: {} };
const nu = new Date().toISOString();
const idag = nu.slice(0, 10);

// Gemmer en kildes tal. Er de ens med dem, vi har, beholdes det gamle hentetidspunkt, så filen er uændret,
// og kørslen ikke gemmer og udgiver siden igen uden grund.
function gemKilde(fil, data) {
  const { hentet, ...foer } = readJson(fil) ?? {};
  const { hentet: _, ...efter } = data;
  writeJson(fil, hentet && JSON.stringify(foer) === JSON.stringify(efter) ? { ...data, hentet } : data);
}

// Tilstand for én kilde: hvornår den sidst virkede (dato), og hvornår den begyndte at fejle (tidspunkt).
function tilstand(forrige = {}, fejl = null, info) {
  if (!fejl) return { ok: true, senesteSucces: idag, foersteFejl: null, fejl: null, ...(info !== undefined && { info }) };
  return {
    ok: false,
    senesteSucces: forrige.senesteSucces ?? null,
    foersteFejl: forrige.ok === false && forrige.foersteFejl ? forrige.foersteFejl : nu,
    fejl,
    // Hvornår fejlen sidst gav en rød kørsel. Går den fra nedbrud til en anden fejl (fx HTTP 404), skal den meldes på ny.
    ...(forrige.ok === false && forrige.meldt && !(serverNede(forrige.fejl) && !serverNede(fejl)) && { meldt: forrige.meldt }),
  };
}

async function kilde(navn, fn) {
  try {
    const info = await fn();
    status.kilder[navn] = tilstand(forrigeStatus.kilder?.[navn], null, info);
    console.log(`✓ ${navn}${info ? ': ' + info : ''}`);
  } catch (e) {
    status.kilder[navn] = tilstand(forrigeStatus.kilder?.[navn], fejlTekst(e));
    console.log(`✗ ${navn}: ${fejlTekst(e)}`);
  }
}

// A-kasser, der indgår: alle, der er koblet til ILO's indeks (config/udsathed.json), samt fagsidernes.
const udsathed = readJson('config/udsathed.json');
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

// 1) Fuldtidsledige pr. a-kasse (måned), alle og 25-29 år.
await kilde('Danmarks Statistik: ledige pr. a-kasse (AUF01)', () => hentAkasser('AUF01', 'data/sources/auf01.json'));

// 2) Ledighed i procent, hele landet (måned).
await kilde('Danmarks Statistik: ledighed i procent (AUP01)', async () => {
  const { info, rows } = await hentTabel('AUP01');
  const series = Object.fromEntries(rows.map((r) => [r.tid, r.vaerdi]));
  const perioder = sortPerioder(Object.keys(series));
  gemKilde('data/sources/aup01.json', { hentet: nu, opdateretHosKilden: info.updated, perioder, series });
  return perioder.at(-1);
});

// 3) Ledighed i procent pr. a-kasse (måned), alle og 25-29 år.
await kilde('Danmarks Statistik: ledighed i procent pr. a-kasse (AUP03)', () => hentAkasser('AUP03', 'data/sources/aup03.json'));

// AI-brug: virksomheder (ITAV28) og befolkningen (KV2AI2), begge årlige.
await kilde('Danmarks Statistik: brug af AI (ITAV28, KV2AI2)', async () => {
  const v = await hentTabel('ITAV28', { ANVEND: ['1680'] });
  const p = await hentTabel('KV2AI2', { FORMAAAL: ['42920'] });
  const virksomheder = Object.fromEntries(v.rows.map((r) => [r.tid, r.vaerdi]));
  const arbejde = Object.fromEntries(p.rows.map((r) => [r.tid, r.vaerdi]));
  gemKilde('data/sources/ai-brug.json', {
    hentet: nu, virksomheder, arbejde,
    forklaring: { virksomheder: v.info.text, arbejde: p.info.text, enhedVirksomheder: v.info.variables.map((x) => x.text).join(' / '), enhedArbejde: p.info.variables.map((x) => x.text).join(' / ') },
  });
  return `virksomheder ${Object.keys(virksomheder).at(-1)}, arbejde ${Object.keys(arbejde).at(-1)}`;
});

// Eurostat: samme tal for Danmark og EU (kun til sammenligning på metodesiden).
await kilde('Eurostat: brug af AI (isoc_eb_ai, isoc_ai_iaiu)', async () => {
  const hent = async (ds, q) => {
    const r = await fetch(`https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/${ds}?${q}&lang=EN`, { signal: AbortSignal.timeout(30_000) });
    if (!r.ok) throw new Error(`${ds}: HTTP ${r.status}`);
    const d = await r.json();
    const geo = Object.keys(d.dimension.geo.category.index), tid = Object.keys(d.dimension.time.category.index);
    return Object.fromEntries(geo.map((g, gi) => [g, Object.fromEntries(tid.map((t, ti) => [t, d.value[gi * tid.length + ti] ?? null]).filter(([, x]) => x != null))]));
  };
  const virksomheder = await hent('isoc_eb_ai', 'indic_is=E_AI_TANY&size_emp=GE10&unit=PC_ENT&geo=DK&geo=EU27_2020');
  const arbejde = await hent('isoc_ai_iaiu', 'indic_is=I_IUAIWP&ind_type=IND_TOTAL&unit=PC_IND&geo=DK&geo=EU27_2020');
  gemKilde('data/sources/eurostat-ai.json', { hentet: nu, virksomheder, arbejde });
  return 'ok';
});

// 4) Ledige stillinger pr. branche (kvartal).
await kilde('Danmarks Statistik: ledige stillinger (LSK14)', async () => {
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
});

// 5) Nyheder fra RSS.
await kilde('Nyheder (RSS)', async () => {
  const arkiv = readJson('data/news-archive.json', { startet: nu, items: [] });
  // Samme artikel kan stå hos flere medier (fx Version2 og Ingeniøren) eller få en lidt ændret overskrift.
  // Vi viser den kun én gang og foretrækker et medie uden betalingsmur.
  // Rang: 0 = gratis, 1 = kan kræve abonnement, 2 = kræver abonnement. Den laveste rang foretrækkes.
  const rang = new Map(nyhedCfg.kilder.map((k) => [k.navn, k.abonnement === 'måske' ? 1 : k.abonnement ? 2 : 0]));
  const udelukket = lavUdeluk(nyhedCfg);
  const unikke = [];
  const tilfoej = (it) => {
    const dublet = unikke.find((x) => sammeArtikel(x, it));
    if (!dublet) { unikke.push(it); return true; }
    if ((rang.get(it.source) ?? 0) < (rang.get(dublet.source) ?? 0)) { Object.assign(dublet, { link: it.link, source: it.source, title: it.title }); delete dublet.abonnement; delete dublet.tjekket; delete dublet.doed; }
    return false;
  };
  // Ældste først, så den første udgave af en artikel beholdes.
  for (const i of [...arkiv.items].sort((a, b) => Date.parse(a.firstSeen) - Date.parse(b.firstSeen))) if (!udelukket(i.title)) tilfoej(i);
  arkiv.items = unikke;
  const match = lavFilter(nyhedCfg);
  // Kun til loggen: hvor friskt hvert feed er, og hvilke nye AI-artikler filteret sorterer fra. Så kan man se, om det er for stramt.
  const omAI = lavAiFilter(nyhedCfg);
  const nyligt = (d) => Date.now() - Date.parse(d) < 5 * 24 * 3.6e6;
  const fejl = [];
  let nye = 0, okFeeds = 0;
  // Medier med "mellemrubrikker": true: handler overskriften om AI, men hverken den eller manchetten om job, kigger vi én gang
  // på artiklens mellemoverskrifter. Resultatet huskes en uge i "gennemset", så siden ikke hentes igen ved hver kørsel.
  const gennemset = new Map((arkiv.gennemset ?? []).filter((x) => Date.parse(x.set) > Date.now() - 7 * 86_400_000).map((x) => [x.link, x]));
  const harJobAfsnit = async (it) => {
    if (!nyligt(it.date) || !match.overskriftOmAI(it.title)) return false;
    if (!gennemset.has(it.link)) {
      if (gennemset.size > 200) return false;
      try {
        const res = await fetch(it.link, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'tageraimitjob.dk nyhedsoversigt (+https://tageraimitjob.dk)' } });
        if (!res.ok) { res.body?.cancel(); return false; }
        gennemset.set(it.link, { link: it.link, set: nu, omJob: mellemrubrikker(await res.text()).some(match.omJob) });
      } catch { return false; /* prøv igen næste gang */ }
    }
    return gennemset.get(it.link).omJob;
  };
  for (const k of nyhedCfg.kilder) {
    const feedNavn = `${k.navn} (${k.url})`;
    try {
      const items = await hentFeed(k.url);
      okFeeds++;
      const datoer = items.map((i) => i.date).filter(Boolean).sort();
      console.log(`  ${feedNavn}: ${items.length} artikler, ${datoer[0]?.slice(0, 16)} til ${datoer.at(-1)?.slice(0, 16)}`);
      for (const i of items) if (nyligt(i.date) && omAI(i)) console.log(`    ${match(i) ? 'med' : 'ude'} ${i.date.slice(0, 10)} ${i.title}`);
      status.feeds[feedNavn] = tilstand(forrigeStatus.feeds?.[feedNavn]);
      for (const it of items) {
        const afsnit = !match(it) && k.mellemrubrikker ? await harJobAfsnit(it) : false;
        if (afsnit) console.log(`    med (har et afsnit om job) ${it.title}`);
        if (!match(it) && !afsnit) {
          // Har vi allerede samme artikel fra et medie med betalingsmur, bruges denne mere frie udgave i stedet,
          // også selvom dens egen overskrift og manchet ikke ville have klaret filteret.
          const dublet = unikke.find((x) => sammeArtikel(x, it));
          if (dublet && (rang.get(k.navn) ?? 0) < (rang.get(dublet.source) ?? 0)) {
            Object.assign(dublet, { link: it.link, source: k.navn, title: it.title });
            delete dublet.abonnement; delete dublet.tjekket; delete dublet.doed;
          }
          continue;
        }
        if (tilfoej({ title: it.title, link: it.link, source: k.navn, date: it.date, firstSeen: nu, ...(afsnit && { afsnit: true }) })) nye++;
      }
    } catch (e) {
      fejl.push(feedNavn);
      status.feeds[feedNavn] = tilstand(forrigeStatus.feeds?.[feedNavn], fejlTekst(e));
    }
  }
  // Betalingsmur pr. artikel: for medier med "betalingsmurTegn" kigger vi én gang på artiklens side
  // (højst 10 pr. kørsel) og gemmer, om den er bag betalingsmur. Fejler det, bruges mediets standard.
  const tegn = new Map(nyhedCfg.kilder.filter((k) => k.betalingsmurTegn).map((k) => [k.navn, k.betalingsmurTegn]));
  for (const i of arkiv.items.filter((x) => tegn.has(x.source) && x.abonnement === undefined).slice(0, 10)) {
    try {
      const res = await fetch(i.link, { signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'tageraimitjob.dk nyhedsoversigt (+https://tageraimitjob.dk)' } });
      if (res.ok) i.abonnement = (await res.text()).includes(tegn.get(i.source));
      else res.body?.cancel();
    } catch { /* prøv igen næste gang */ }
  }

  // Døde links: ved hver kørsel tjekkes de 5 artikler, der længst har ventet (højst én gang om ugen pr. artikel).
  // Kun "findes ikke" (404/410) tæller. Betalingsmure (403), serverfejl og timeouts ignoreres.
  // En artikel fjernes, når linket har været dødt ved to tjek i træk.
  const uge = Date.now() - 7 * 86_400_000;
  // Kun artikler fra det seneste år tjekkes, ældre vises ikke på siden.
  const etAarSiden = Date.now() - 365 * 86_400_000;
  const tjek = arkiv.items.filter((i) => Date.parse(i.date || i.firstSeen) >= etAarSiden && (!i.tjekket || Date.parse(i.tjekket) < uge))
    .sort((a, b) => Date.parse(a.tjekket || 0) - Date.parse(b.tjekket || 0)).slice(0, 5);
  for (const i of tjek) {
    try {
      const res = await fetch(i.link, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(20_000), headers: { 'user-agent': 'tageraimitjob.dk linktjek (+https://tageraimitjob.dk)' } });
      res.body?.cancel();
      if (res.status === 404 || res.status === 410) i.doed = (i.doed || 0) + 1;
      else if (res.ok) delete i.doed;
      i.tjekket = nu;
    } catch { /* netværksfejl tæller ikke */ }
  }
  const doede = arkiv.items.filter((i) => i.doed >= 2);
  if (doede.length) console.log(`Fjerner ${doede.length} artikel(er) med døde links: ${doede.map((i) => i.title).join(' | ')}`);
  arkiv.items = arkiv.items.filter((i) => !(i.doed >= 2));

  // Arkivet gemmes i sin helhed (ingen grænse på alder eller antal), så det kan bruges senere.
  // Siden viser kun det seneste år, det styres i build.mjs.
  arkiv.items = arkiv.items
    .sort((a, b) => Date.parse(b.date || b.firstSeen) - Date.parse(a.date || a.firstSeen));
  arkiv.gennemset = [...gennemset.values()];
  writeJson('data/news-archive.json', arkiv);
  if (!okFeeds) throw new Error('Ingen feeds kunne hentes: ' + fejl.join('; '));
  // Enkelte feeds, der fejler, gør ikke hele kilden rød. De følges hver for sig i status.feeds.
  return fejl.length ? `${okFeeds} af ${nyhedCfg.kilder.length} feeds svarede` : 'alle feeds svarede';
});

// 6) Beregn barometeret ud fra de gemte data (også hvis en kilde fejlede ovenfor).
await kilde('Beregning af barometeret', async () => {
  const res = beregn({
    udsathed,
    aiBrug: readJson('data/sources/ai-brug.json'),
    eurostat: readJson('data/sources/eurostat-ai.json'),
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

planlaegAlarm(status, nu);
writeJson('data/status.json', status);
