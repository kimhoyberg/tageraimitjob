// Ren beregning: tager de gemte kildedata og regner de to målere ud. Henter intet selv.
//
// 1) "Hvor meget arbejde laver AI?": andel, der bruger AI på jobbet × den tid, AI sparer brugerne.
// 2) "Koster AI job?" (jobtemperaturen): afviger ledigheden i fag, der er meget udsat for AI (ILO's
//    indeks), fra mønsteret før ChatGPT? Afvigelsen måles i "normale udsving" (standardafvigelser).
import { clamp, aaretFoer, kvartalFor, sortPerioder, fireKvartaler } from './util.mjs';

const aendring = (nu, foer) => (foer > 0 ? (nu / foer - 1) * 100 : null);
const snitOgSpredning = (xs) => {
  const m = xs.reduce((a, b) => a + b, 0) / xs.length;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
  return { snit: m, spredning: sd, antal: xs.length };
};
const iPeriode = (p, g) => p >= g.fra && p <= g.til && !(g.udeladFra && p >= g.udeladFra && p <= g.udeladTil);

// ---------- Hvor udsatte er a-kasserne? (ILO's indeks) ----------
export function grupperAkasser(udsathed) {
  const rows = Object.entries(udsathed.akasser).map(([kode, a]) => {
    const scores = a.fag.map((f) => udsathed.ilo[f.isco]?.snit).filter((x) => x != null);
    return { kode, navn: a.navn, score: scores.reduce((s, x) => s + x, 0) / scores.length, antalFag: scores.length };
  }).sort((a, b) => b.score - a.score);
  const n = Math.floor(rows.length / 3);
  return { alle: rows, udsatte: rows.slice(0, n), lidtUdsatte: rows.slice(-n) };
}

// ---------- Ledighed (alle eller unge) ----------
// Ledighedsprocent for en gruppe a-kasser: samlet antal ledige / samlet antal forsikrede.
function gruppeProcent(auf, aup, koder, per, felt) {
  let ledige = 0, styrke = 0;
  for (const k of koder) {
    const l = auf[felt]?.[k]?.[per], r = aup[felt]?.[k]?.[per];
    if (l == null || !r) return null;
    ledige += l; styrke += l / r;
  }
  return ledige / styrke;
}

// Forskel pr. måned: ændring på et år i de udsatte fag minus ændring i de lidt udsatte fag (procentpoint).
function ledighedsForskel(auf, aup, grupper, felt) {
  const U = grupper.udsatte.map((x) => x.kode), L = grupper.lidtUdsatte.map((x) => x.kode);
  const ud = {};
  for (const p of sortPerioder(aup.perioder)) {
    const f = aaretFoer(p);
    const v = [gruppeProcent(auf, aup, U, p, felt), gruppeProcent(auf, aup, U, f, felt), gruppeProcent(auf, aup, L, p, felt), gruppeProcent(auf, aup, L, f, felt)];
    if (v.includes(null)) continue;
    ud[p] = { enkelt: aendring(v[0], v[1]) - aendring(v[2], v[3]), udsatte: v[0], udsatteFoer: v[1], lidtUdsatte: v[2], lidtUdsatteFoer: v[3] };
  }
  // Gennemsnit af 3 måneder, så én enkelt måned ikke flytter målingen for meget.
  const per = Object.keys(ud).sort();
  for (let i = 0; i < per.length; i++) {
    const tre = per.slice(Math.max(0, i - 2), i + 1);
    if (tre.length === 3) ud[per[i]].forskel = tre.reduce((a, p) => a + ud[p].enkelt, 0) / 3;
  }
  for (const p of per) if (ud[p].forskel == null) delete ud[p];
  return ud;
}

// ---------- Ledige stillinger (gennemsnit af 4 kvartaler) ----------
export function snit4(values, q) {
  const v = fireKvartaler(q).map((x) => values?.[x]);
  return v.some((x) => x == null) ? null : v.reduce((a, b) => a + b, 0) / 4;
}
function stillingsForskel(lsk) {
  const s = (koder, per) => {
    let t = 0;
    for (const k of koder) { const v = snit4(lsk.brancher[k]?.values, per); if (v == null) return null; t += v; }
    return t;
  };
  const ud = {};
  for (const q of sortPerioder(lsk.perioder)) {
    const f = aaretFoer(q);
    const v = [s(lsk.udsatte, q), s(lsk.udsatte, f), s(lsk.lidtUdsatte, q), s(lsk.lidtUdsatte, f)];
    if (v.includes(null)) continue;
    // Positiv = det går dårligere for de udsatte brancher (færre stillinger end hos de lidt udsatte).
    ud[q] = { forskel: aendring(v[2], v[3]) - aendring(v[0], v[1]), udsatte: aendring(v[0], v[1]), lidtUdsatte: aendring(v[2], v[3]), fra: fireKvartaler(q)[0] };
  }
  return ud;
}

// Hvor mange "normale udsving" afviger forskellen fra mønsteret før ChatGPT?
function maalMod(serie, grundlag) {
  const xs = Object.entries(serie).filter(([p]) => iPeriode(p, grundlag)).map(([, v]) => v.forskel);
  if (xs.length < 8) return null;
  const g = snitOgSpredning(xs);
  const z = Object.fromEntries(Object.entries(serie).map(([p, v]) => [p, (v.forskel - g.snit) / g.spredning]));
  return { ...g, z };
}

export function niveau(z, cfg) {
  return cfg.niveauer.find((n) => n.til == null || z < n.til).navn;
}
// Målerens viser: 0-100, hvor 50 = helt normalt, og ±3 normale udsving = yderpunkterne.
export const viser = (z) => clamp(50 + (z * 50) / 3);

// ---------- "Hvor meget arbejde laver AI?" ----------
function aiArbejde(aiBrug, eurostat, cfg) {
  if (!aiBrug) return null;
  const sidst = (o) => { const k = Object.keys(o ?? {}).sort().at(-1); return k ? { aar: k, vaerdi: o[k] } : null; };
  const arbejde = sidst(aiBrug.arbejde), virksomheder = sidst(aiBrug.virksomheder);
  if (!arbejde) return null;
  const a = cfg.aiArbejde;
  return {
    brugerAiPaaArbejdet: arbejde,
    virksomheder,
    tidsbesparelse: { lav: a.tidsbesparelseLav, hoej: a.tidsbesparelseHoej },
    // Andel af alt arbejde, som AI laver: andel brugere × tid sparet hos brugerne.
    spaend: { lav: (arbejde.vaerdi / 100) * a.tidsbesparelseLav, hoej: (arbejde.vaerdi / 100) * a.tidsbesparelseHoej },
    eu: eurostat ?? null,
  };
}

export function beregn({ udsathed, aiBrug, eurostat, auf01, aup01, aup03, lsk11, cfg, fag, nu = Date.now() }) {
  if (!auf01 || !aup03) throw new Error('Mangler ledighedsdata, kan ikke beregne jobtemperaturen.');
  const grupper = grupperAkasser(udsathed);

  const led = ledighedsForskel(auf01, aup03, grupper, 'series');
  const ung = ledighedsForskel(auf01, aup03, grupper, 'unge');
  const st = lsk11 ? stillingsForskel(lsk11) : {};
  const mLed = maalMod(led, cfg.grundlag);
  const mUng = maalMod(ung, cfg.grundlag);
  const mSt = maalMod(st, cfg.stillingerGrundlag);
  if (!mLed) throw new Error('For lidt historik til at beregne jobtemperaturen.');

  const senesteKvartal = (m) => sortPerioder(Object.keys(st)).filter((q) => q <= kvartalFor(m)).at(-1) ?? null;
  const samlet = (m) => {
    const dele = [
      { id: 'ledighed', vaegt: cfg.vaegte.ledighed, z: mLed.z[m] },
      { id: 'unge', vaegt: cfg.vaegte.unge, z: mUng?.z[m] },
      { id: 'stillinger', vaegt: cfg.vaegte.stillinger, z: mSt?.z[senesteKvartal(m)] },
    ].filter((d) => d.z != null && Number.isFinite(d.z));
    const v = dele.reduce((a, d) => a + d.vaegt, 0);
    return v ? dele.reduce((a, d) => a + d.z * d.vaegt, 0) / v : null;
  };

  const maaneder = sortPerioder(Object.keys(led));
  const historik = maaneder.filter((m) => m >= cfg.kurveFra).map((m) => ({ periode: m, z: samlet(m) })).filter((h) => h.z != null)
    .map((h) => ({ ...h, vaerdi: Math.round(viser(h.z)) }));
  if (!historik.length) throw new Error('Kunne ikke beregne nogen måneder.');
  const sidste = historik.at(-1);
  const forrige = historik.at(-2) ?? null;
  const q = senesteKvartal(sidste.periode);
  // Hvor ofte var jobtemperaturen mindst lige så langt fra normalt i samme retning i månederne før ChatGPT?
  const foerChatGPT = maaneder.filter((m) => iPeriode(m, cfg.grundlag)).map(samlet).filter((z) => z != null && Number.isFinite(z));
  const sammenligning = foerChatGPT.length ? {
    antal: foerChatGPT.length,
    retning: sidste.z >= 0 ? 'varm' : 'kold',
    lige: foerChatGPT.filter((z) => (sidste.z >= 0 ? z >= sidste.z : z <= sidste.z)).length,
  } : null;

  const komponenter = [
    { id: 'ledighed', navn: 'Ledighed i alt', vaegt: cfg.vaegte.ledighed, periode: sidste.periode, ...led[sidste.periode], z: mLed.z[sidste.periode], grundlag: { snit: mLed.snit, spredning: mLed.spredning, antal: mLed.antal } },
    mUng && ung[sidste.periode] && { id: 'unge', navn: 'Unge 25-29 år', vaegt: cfg.vaegte.unge, periode: sidste.periode, ...ung[sidste.periode], z: mUng.z[sidste.periode], grundlag: { snit: mUng.snit, spredning: mUng.spredning, antal: mUng.antal } },
    mSt && q && { id: 'stillinger', navn: 'Ledige stillinger', vaegt: cfg.vaegte.stillinger, periode: q, ...st[q], z: mSt.z[q], grundlag: { snit: mSt.snit, spredning: mSt.spredning, antal: mSt.antal } },
  ].filter(Boolean);

  // Nøgletal til forsiden.
  const noegletal = {};
  if (aup01) {
    const per = sortPerioder(aup01.perioder).at(-1);
    noegletal.ledighed = { periode: per, vaerdi: aup01.series[per], aaretFoer: aup01.series[aaretFoer(per)] ?? null };
  }
  const L = led[sidste.periode], U = ung[sidste.periode];
  noegletal.udsatte = { periode: sidste.periode, procent: { udsatte: L.udsatte, udsatteFoer: L.udsatteFoer, lidtUdsatte: L.lidtUdsatte, lidtUdsatteFoer: L.lidtUdsatteFoer } };
  if (U) noegletal.unge = { periode: sidste.periode, procent: { udsatte: U.udsatte, udsatteFoer: U.udsatteFoer, lidtUdsatte: U.lidtUdsatte, lidtUdsatteFoer: U.lidtUdsatteFoer } };

  // Tal pr. fag: fra a-kassen, der passer bedst, eller ledige stillinger i fagets branche.
  const fagTal = {};
  for (const f of fag) {
    if (f.stillinger && lsk11) {
      const b = lsk11.brancher[f.stillinger.kode];
      const per = b && sortPerioder(Object.keys(b.values)).filter((x) => snit4(b.values, x) != null && snit4(b.values, aaretFoer(x)) != null).at(-1);
      if (per) {
        const nu4 = snit4(b.values, per), foer4 = snit4(b.values, aaretFoer(per));
        fagTal[f.slug] = { type: 'stillinger', periode: per, periodeFra: fireKvartaler(per)[0], stillinger: Math.round(nu4), aendring: aendring(nu4, foer4) };
      }
      continue;
    }
    if (!f.akasse) continue;
    const s = auf01.series[f.akasse.kode], tot = auf01.series.TOT;
    const per = sortPerioder(Object.keys(s ?? {})).at(-1);
    if (!per) continue;
    fagTal[f.slug] = {
      type: 'akasse', periode: per, ledige: s[per],
      aendring: aendring(s[per], s[aaretFoer(per)]),
      landsAendring: tot ? aendring(tot[per], tot[aaretFoer(per)]) : null,
      procent: aup03.series[f.akasse.kode]?.[per] ?? null,
      procentFoer: aup03.series[f.akasse.kode]?.[aaretFoer(per)] ?? null,
      landsProcent: aup03.series.TOT?.[per] ?? null,
    };
  }

  return {
    beregnet: new Date(nu).toISOString(),
    // Jobtemperaturen
    z: sidste.z,
    vaerdi: sidste.vaerdi,
    niveau: niveau(sidste.z, cfg),
    periode: sidste.periode,
    forrige: forrige && { ...forrige, niveau: niveau(forrige.z, cfg) },
    sammenligning,
    komponenter,
    grupper: { udsatte: grupper.udsatte, lidtUdsatte: grupper.lidtUdsatte, alle: grupper.alle },
    historik,
    // Hvor meget arbejde laver AI?
    aiArbejde: aiArbejde(aiBrug, eurostat, cfg),
    noegletal,
    fag: fagTal,
  };
}
