// Ren beregning: tager de gemte kildedata og regner barometeret ud. Henter intet selv.
import { clamp, aaretFoer, kvartalFor, sortPerioder, fireKvartaler } from './util.mjs';

const aendring = (nu, foer) => (foer > 0 ? (nu / foer - 1) * 100 : null);

function sum(series, koder, periode) {
  let s = 0;
  for (const k of koder) {
    const v = series[k]?.[periode];
    if (v == null) return null;
    s += v;
  }
  return s;
}

export function niveau(vaerdi, skala) {
  return skala.find((s) => vaerdi >= s.fra && vaerdi <= s.til + 0.999)?.navn ?? skala.at(-1).navn;
}

// Ledighedsprocent for en gruppe a-kasser: samlet antal ledige delt med samlet arbejdsstyrke.
// Arbejdsstyrken pr. a-kasse findes som ledige / ledighedsprocent.
function gruppeProcent(auf01, aup03, koder, periode) {
  let ledige = 0, styrke = 0;
  for (const k of koder) {
    const l = auf01.series[k]?.[periode], r = aup03.series[k]?.[periode];
    if (l == null || !r) return null;
    ledige += l;
    styrke += l / r;
  }
  return ledige / styrke;
}

// Ledighed: ændring på et år i ledighedsprocenten i udsatte vs. lidt udsatte a-kasser.
export function ledighedFor(auf01, aup03, cfg, periode) {
  const u = Object.keys(cfg.ledighed.udsatte);
  const l = Object.keys(cfg.ledighed.lidtUdsatte);
  const foer = aaretFoer(periode);
  const v = aup03
    ? (koder, per) => gruppeProcent(auf01, aup03, koder, per)
    : (koder, per) => sum(auf01.series, koder, per); // reserve, hvis procenttabellen aldrig er hentet
  const uNu = v(u, periode), uFoer = v(u, foer), lNu = v(l, periode), lFoer = v(l, foer);
  if ([uNu, uFoer, lNu, lFoer].includes(null)) return null;
  const udsatte = aendring(uNu, uFoer), lidtUdsatte = aendring(lNu, lFoer);
  // Ledigheden stiger mere i udsatte fag end i lidt udsatte fag => højere temperatur.
  const score = clamp(50 + cfg.pointPrProcentpoint * (udsatte - lidtUdsatte));
  return {
    periode, udsatte, lidtUdsatte, score,
    ...(aup03 && { procent: { udsatte: uNu, udsatteFoer: uFoer, lidtUdsatte: lNu, lidtUdsatteFoer: lFoer } }),
  };
}

// Gennemsnit af ledige stillinger over de 4 kvartaler, der slutter med q. Tallene bygger på en
// stikprøve og svinger meget fra kvartal til kvartal, så et års gennemsnit giver et roligere billede.
export function snit4(values, q) {
  const v = fireKvartaler(q).map((x) => values?.[x]);
  return v.some((x) => x == null) ? null : v.reduce((a, b) => a + b, 0) / 4;
}

// Ledige stillinger: de seneste 4 kvartaler mod de 4 kvartaler før, udsatte vs. lidt udsatte brancher.
export function stillingerFor(lsk11, cfg, periode) {
  const foer = aaretFoer(periode);
  const s = (koder, per) => {
    let t = 0;
    for (const k of koder) {
      const v = snit4(lsk11.brancher[k]?.values, per);
      if (v == null) return null;
      t += v;
    }
    return t;
  };
  const uNu = s(lsk11.udsatte, periode), uFoer = s(lsk11.udsatte, foer);
  const lNu = s(lsk11.lidtUdsatte, periode), lFoer = s(lsk11.lidtUdsatte, foer);
  if ([uNu, uFoer, lNu, lFoer].includes(null)) return null;
  const udsatte = aendring(uNu, uFoer), lidtUdsatte = aendring(lNu, lFoer);
  // Færre stillinger i udsatte brancher end i lidt udsatte => højere temperatur.
  const score = clamp(50 + cfg.pointPrProcentpoint * (lidtUdsatte - udsatte));
  return { periode, periodeFra: fireKvartaler(periode)[0], udsatte, lidtUdsatte, score };
}

// Nyhedstryk: artikler de seneste 30 dage sammenlignet med det normale niveau.
export function nyhederFor(arkiv, cfg, nu) {
  const DAG = 86_400_000;
  const start = Date.parse(arkiv.startet);
  const dage = (nu - start) / DAG;
  const datoFor = (it) => Date.parse(it.date || it.firstSeen);
  const seneste30 = arkiv.items.filter((it) => nu - datoFor(it) <= 30 * DAG).length;
  if (!Number.isFinite(dage) || dage < cfg.nyheder.minDageHistorik) {
    return { seneste30, normal: null, score: 50, neutral: true, dageHistorik: Math.max(0, Math.floor(dage || 0)) };
  }
  const aeldre = arkiv.items.filter((it) => { const t = datoFor(it); return t >= start && nu - t > 30 * DAG; }).length;
  const normal = (aeldre / (dage - 30)) * 30;
  const score = normal > 0 ? clamp(50 + 25 * (seneste30 / normal - 1)) : 50;
  return { seneste30, normal, score, neutral: false, dageHistorik: Math.floor(dage) };
}

function senesteKvartalFoer(lsk11, maaned) {
  const k = kvartalFor(maaned);
  return sortPerioder(lsk11?.perioder ?? []).filter((q) => q <= k).at(-1) ?? null;
}

function samlet(dele) {
  const brugbare = dele.filter((d) => d && d.score != null);
  const vaegt = brugbare.reduce((a, d) => a + d.vaegt, 0);
  if (!vaegt) return null;
  return Math.round(brugbare.reduce((a, d) => a + d.score * d.vaegt, 0) / vaegt);
}

export function beregn({ auf01, aup01, aup03, lsk11, arkiv, cfg, fag, nu = Date.now() }) {
  if (!auf01) throw new Error('Mangler ledighedsdata – kan ikke beregne barometeret.');
  const maaneder = sortPerioder(auf01.perioder);
  const vaegt = { ledighed: cfg.ledighed.vaegt, stillinger: cfg.stillinger.vaegt, nyheder: cfg.nyheder.vaegt };

  // Månedlig kurve. Nyhedstrykket findes kun for nu og tæller neutralt (50) bagud.
  const historik = [];
  for (const m of maaneder) {
    if (m < cfg.kurveFra) continue;
    const led = ledighedFor(auf01, aup03, cfg, m);
    if (!led) continue;
    const q = lsk11 ? senesteKvartalFoer(lsk11, m) : null;
    const st = q ? stillingerFor(lsk11, cfg, q) : null;
    const v = samlet([
      { ...led, vaegt: vaegt.ledighed },
      st && { ...st, vaegt: vaegt.stillinger },
      { score: 50, vaegt: vaegt.nyheder },
    ]);
    historik.push({ periode: m, vaerdi: v });
  }
  if (!historik.length) throw new Error('Kunne ikke beregne nogen måneder.');

  const sidste = historik.at(-1).periode;
  const led = ledighedFor(auf01, aup03, cfg, sidste);
  const q = lsk11 ? senesteKvartalFoer(lsk11, sidste) : null;
  const st = q ? stillingerFor(lsk11, cfg, q) : null;
  const ny = arkiv ? nyhederFor(arkiv, cfg, nu) : null;

  const komponenter = [
    { id: 'ledighed', navn: 'Ledighed', vaegt: vaegt.ledighed, ...led },
    st ? { id: 'stillinger', navn: 'Ledige stillinger', vaegt: vaegt.stillinger, ...st } : null,
    ny ? { id: 'nyheder', navn: 'Nyhedstryk', vaegt: vaegt.nyheder, ...ny } : null,
  ].filter(Boolean);

  const vaerdi = samlet(komponenter);
  historik.at(-1).vaerdi = vaerdi;
  const forrige = historik.at(-2) ?? null;

  // Nøgletal til forsiden.
  const noegletal = {};
  if (aup01) {
    const per = sortPerioder(aup01.perioder).at(-1);
    noegletal.ledighed = { periode: per, vaerdi: aup01.series[per], aaretFoer: aup01.series[aaretFoer(per)] ?? null };
  }
  noegletal.udsatte = { periode: sidste, udsatte: led.udsatte, lidtUdsatte: led.lidtUdsatte, procent: led.procent ?? null };
  if (lsk11 && q) {
    const it = lsk11.itKode && lsk11.brancher[lsk11.itKode];
    const nu4 = it && snit4(it.values, q), foer4 = it && snit4(it.values, aaretFoer(q));
    if (nu4 != null && foer4 != null) {
      noegletal.itStillinger = { periode: q, periodeFra: fireKvartaler(q)[0], navn: it.navn, vaerdi: Math.round(nu4), aendring: aendring(nu4, foer4) };
    }
  }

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
    const s = auf01.series[f.akasse.kode];
    const tot = auf01.series.TOT;
    const per = sortPerioder(Object.keys(s ?? {})).at(-1);
    if (!per) continue;
    fagTal[f.slug] = {
      type: 'akasse',
      periode: per,
      ledige: s[per],
      aendring: aendring(s[per], s[aaretFoer(per)]),
      landsAendring: tot ? aendring(tot[per], tot[aaretFoer(per)]) : null,
      procent: aup03?.series[f.akasse.kode]?.[per] ?? null,
      procentFoer: aup03?.series[f.akasse.kode]?.[aaretFoer(per)] ?? null,
      landsProcent: aup03?.series.TOT?.[per] ?? null,
    };
  }

  return {
    beregnet: new Date(nu).toISOString(),
    vaerdi,
    niveau: niveau(vaerdi, cfg.skala),
    periode: sidste,
    forrige: forrige && { ...forrige, niveau: niveau(forrige.vaerdi, cfg.skala) },
    komponenter,
    historik,
    noegletal,
    fag: fagTal,
  };
}
