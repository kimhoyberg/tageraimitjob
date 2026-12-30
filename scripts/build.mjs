// Bygger hele hjemmesiden som statiske HTML-filer i dist/.
import { readFileSync, rmSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { readJson, p, esc, datoTekst, kortDato, periodeTekst, kortPeriode, aaretFoer, tal, pct } from './lib/util.mjs';
import { beregn, niveau as niveauFor } from './lib/barometer.mjs';
import { sammeHistorie, renLink } from './lib/news.mjs';
import { jobIkkeAI, laerAI, ansoegning, om, betydning } from '../content/sider.mjs';
import { guidesOversigt, jobsamtale, vejledning, eksperter2026, nationalbanken, kanAI } from '../content/guides.mjs';

const site = readJson('config/site.json');
const cfg = readJson('config/barometer.json');
const nyhedCfg = readJson('config/nyheder.json');
const baro = readJson('data/barometer.json');
const status = readJson('data/status.json', { kilder: {} });
const arkiv = readJson('data/news-archive.json', { items: [] });
const lsk11 = readJson('data/sources/stillinger.json');
// Alle job og uddannelser på "Dit fag". id bruges også som slug (fx i data/barometer.json under fag).
// Risikomærket følger ILO's inddeling af jobbets fag: grad 3 og 4 er høj, grad 1 og 2 er middel, resten lav.
const ilo = readJson('data/ilo-opgaver.json');
const iloVurdering = (isco) => {
  const g = ilo.fag[isco]?.grad;
  if (!g) throw new Error(`Ingen ILO-grad for ISCO ${isco}`);
  return /Gradient [34]/.test(g) ? 'høj' : /Gradient [12]/.test(g) ? 'middel' : 'lav';
};
const fag = readJson('data/jobs.json').job.map((j) => ({ ...j, slug: j.id, vurdering: iloVurdering(j.isco) })).sort((a, b) => a.titel.localeCompare(b.titel, 'da'));
const uddData = readJson('data/uddannelser.json');
const skift = readJson('data/skift.json').skift;
const uddannelser = uddData.uddannelser;
const css = readFileSync(p('src/style.css'), 'utf8').replace(/\n/g, '');
const DIST = p('dist');
const sitemap = [];

const URL = {
  forside: '/',
  metode: '/sadan-beregnes-barometeret/',
  maalinger: '/jobtemperaturen/',
  maaling: (periode) => `/jobtemperaturen/${periodeTekst(periode).replace(' ', '-')}/`,
  fagOversigt: '/vil-ai-overtage/',
  fag: (f) => `/fag/${f.id}/`,
  udd: (u) => `/uddannelse/${u.id}/`,
  jobIkkeAI: `/${jobIkkeAI.slug}/`,
  laerAI: `/${laerAI.slug}/`,
  nyheder: '/nyheder/',
  ansoegning: `/${ansoegning.slug}/`,
  guides: `/${guidesOversigt.slug}/`,
  jobsamtale: `/${jobsamtale.slug}/`,
  vejledning: `/${vejledning.slug}/`,
  eksperter: `/${eksperter2026.slug}/`,
  nationalbanken: `/${nationalbanken.slug}/`,
  kanAI: `/${kanAI.slug}/`,
  om: `/${om.slug}/`,
};

const NAV = [
  ['Status', URL.forside],
  ['Nyheder', URL.nyheder],
  ['Dit fag', URL.fagOversigt],
  ['Sikre job', URL.jobIkkeAI],
  ['Guides', URL.guides],
  ['Om', URL.om],
];

// Månederne med deres egen side: dem, siden selv har målt (data/history.json), med den dato, vi første gang så tallet.
// Nyeste først. En ny måned får automatisk en side, når Danmarks Statistik udgiver nye tal.
const maaltDato = {};
for (const x of readJson('data/history.json', [])) if (x.dataPeriode && !maaltDato[x.dataPeriode]) maaltDato[x.dataPeriode] = x.dato;
const maalteMaaneder = (baro?.historik ?? []).map((h) => h.periode).filter((m) => maaltDato[m]).reverse();

const dataDato = baro ? baro.beregnet : new Date().toISOString();
const fejlKilder = Object.entries(status.kilder).filter(([, s]) => !s.ok);

function side({ url, title, description, body, jsonld = [], opdateret, aktiv, egenDato = false, og = null }) {
  const canonical = site.url + url;
  const nav = NAV.map(([t, h]) => `<li><a href="${h}"${h === url ? ' aria-current="page"' : (h !== '/' && url.startsWith(h)) || h === aktiv ? ' aria-current="true"' : ''}>${t}</a></li>`).join('');
  // Guides og artikler får Article-markup med dato og forfatter, hvis de ikke har det i forvejen.
  if (aktiv === URL.guides && url !== URL.guides && opdateret && !jsonld.some((o) => o['@type'] === 'Article')) {
    jsonld = [...jsonld, { '@context': 'https://schema.org', '@type': 'Article', headline: title.split(' | ')[0], inLanguage: 'da', dateModified: opdateret, author: { '@type': 'Person', name: 'Kim Høyberg' }, publisher: { '@type': 'Organization', name: site.navn, url: site.url } }];
  }
  const ld = jsonld.map((o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`).join('');
  const gc = site.goatcounter
    ? `<script data-goatcounter="https://${esc(site.goatcounter)}.goatcounter.com/count" async src="https://gc.zgo.at/count.js"></script>`
    : '';
  const html = `<!doctype html>
<html lang="da">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<script>document.documentElement.className='js'</script>
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${canonical}">
${site.indeksering ? '' : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="da_DK">
<meta property="og:site_name" content="${esc(site.navn)}">
<meta property="og:image" content="${og ? site.url + og.billede : `${site.url}/og-image.png${baro ? `?v=${baro.vaerdi}` : ''}`}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${og ? esc(og.alt) : `Tager AI mit job?${baro ? ` Jobtemperaturen står på ${baro.vaerdi} af 100 (${baro.niveau}).` : ''}`}">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="Nye målinger og ændringer" href="/opdateringer.xml">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
${ld}${gc}
</head>
<body>
<header class="top"><div class="wrap"><div class="bar">
<button class="menu-knap" type="button" aria-expanded="false" aria-controls="hovedmenu" aria-label="Menu">${logoMaaler(34)}<svg class="pil" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
<nav class="main" id="hovedmenu" aria-label="Hovedmenu"><a class="logo" href="/" aria-label="${esc(site.navn)}: til forsiden">${logoMaaler(30)}</a><ul>${nav}</ul></nav>
</div></div></header>
<script>(function(){var k=document.querySelector('.menu-knap'),b=k.parentNode;function s(a){b.classList.toggle('open',a);document.documentElement.classList.toggle('menu-aaben',a);k.setAttribute('aria-expanded',a)}k.addEventListener('click',function(){s(!b.classList.contains('open'))});document.addEventListener('click',function(e){if(!b.contains(e.target))s(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&b.classList.contains('open')){s(false);k.focus()}})})()</script>
<main><div class="wrap">
${body}
${egenDato ? '' : opdateret ? `<p class="muted small" style="margin-top:40px">Opdateret <time datetime="${opdateret}">${datoTekst(opdateret)}</time></p>` : ''}
</div></main>
<p class="print-url">${esc(canonical)}</p>
<script>addEventListener('beforeprint',function(){document.querySelectorAll('details').forEach(function(d){d.open=true})})</script>
<footer><div class="wrap">
<p>Tal fra <a href="https://www.statistikbanken.dk">Danmarks Statistik</a> (CC BY 4.0).<br class="kun-mobil"> Nyheder linker til de oprindelige medier.</p>
<p class="fod-linje"><span><a href="${URL.metode}">Sådan beregner vi jobtemperaturen</a></span><span>Ingen cookies og ingen sporing</span><span><a href="https://kimhoyberg.com">Lavet af Kim</a></span></p>
</div></footer>
</body>
</html>
`;
  const fil = url === '/' ? 'index.html' : url === '/404.html' ? '404.html' : `${url.replace(/^\/|\/$/g, '')}/index.html`;
  const ud = `${DIST}/${fil}`;
  mkdirSync(dirname(ud), { recursive: true });
  // Interne links får basePath foran, så siden også virker på en undermappe (fx GitHub Pages uden eget domæne).
  writeFileSync(ud, html.replace(/(href|src)="\//g, `$1="${site.basePath || ''}/`));
  if (url !== '/404.html') sitemap.push({ loc: canonical, lastmod: (opdateret || dataDato).slice(0, 10) });
}

// ---------- Byggeklodser ----------
// Forklaringen under jobtemperaturen: "stiger" eller "falder" efter, hvad ledigheden i de udsatte fag faktisk har gjort på et år.
function betydningNu(niveau) {
  const p = baro?.noegletal?.udsatte?.procent;
  const retning = p && p.udsatte < p.udsatteFoer ? 'falder' : 'stiger';
  return betydning[niveau]?.[retning] ?? '';
}

// ---------- Måleren (bruges i barometeret, logoet og favicon) ----------
// Logoets faste farver (genkendelighed) og jobtemperaturens dæmpede farver (ingen alarmfarver).
const LOGO_ZONER = [[0, 34], [35, 64], [65, 84], [85, 100]];
const LOGO_FARVER = ['#8fc4b1', '#e5cd7f', '#e9a26a', '#d26a50'];
// Jobtemperaturens zoner på viseren (0-100): grænserne svarer til -1, +1 og +2 normale udsving.
const TEMP_ZONER = [[0, 33.3], [33.3, 66.7], [66.7, 83.3], [83.3, 100]];
const TEMP_FARVER = ['#b5d6ca', '#dedad0', '#efc89f', '#e3a98d'];
// Samme farver, men mørkere, så faviconet kan ses i en lille browserfane.
const FAVICON_FARVER = ['#6fae97', '#b3ab98', '#e39d58', '#d0734f'];

// Punkt på en halvcirkel med centrum (cx, cy): v=0 er yderst til venstre, v=100 yderst til højre.
function punkt(cx, cy, r, v) {
  const a = Math.PI * (1 - v / 100);
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)].map((n) => n.toFixed(2)).join(' ');
}
const bue = (cx, cy, r, fra, til) => `M ${punkt(cx, cy, r, fra)} A ${r} ${r} 0 0 1 ${punkt(cx, cy, r, til)}`;

// Halvcirkel i fire farvezoner med en viser. mellemrum = lille afstand mellem zonerne (i point på skalaen).
function maalerSvg({ vaerdi, bredde, streg, mellemrum = 1.2, animer = false, titel = '', zoner: zonerIn = LOGO_ZONER, farver = LOGO_FARVER }) {
  const cx = 100, cy = 100, r = 100 - streg / 2 - 2;
  const zoner = zonerIn.map(([a, b], i) => {
    const fra = i === 0 ? 0 : a + mellemrum / 2;
    const til = i === zonerIn.length - 1 ? 100 : b - mellemrum / 2;
    return `<path d="${bue(cx, cy, r, fra, til)}" stroke="${farver[i]}" stroke-width="${streg}" fill="none"/>`;
  }).join('');
  const vinkel = (vaerdi / 100) * 180 - 90;
  const laengde = r - streg / 2 - 6;
  return `<svg class="maaler" viewBox="0 0 200 ${cy + 12}" width="${bredde}" ${titel ? `role="img" aria-label="${esc(titel)}"` : 'aria-hidden="true"'}>
${zoner}
<g class="viser${animer ? ' animer' : ''}" style="--slut:${vinkel.toFixed(1)}deg;transform:rotate(${vinkel.toFixed(1)}deg)">
<path d="M ${cx - 5} ${cy} L ${cx} ${cy - laengde} L ${cx + 5} ${cy} Z" fill="var(--mark)"/>
</g>
<circle cx="${cx}" cy="${cy}" r="9" fill="var(--mark)"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#fff"/>
</svg>`;
}

// Logoets nål følger den aktuelle jobtemperatur (62 hvis tallet mangler).
const logoMaaler = (bredde = 32) => maalerSvg({ vaerdi: baro?.vaerdi ?? 62, bredde, streg: 30, mellemrum: 4, zoner: TEMP_ZONER, farver: TEMP_FARVER });

// ---------- De to målere på forsiden ----------
const USIKKER = 'Tallene er usikre. Forskellen kan også skyldes andet end AI.';
// Hvor ofte sås en lige så høj (eller lav) jobtemperatur i månederne før ChatGPT? Talt i sidens egne data.
function sammenligningTekst(x) {
  if (!x?.antal) return USIKKER;
  const [saa, mere] = x.retning === 'varm' ? ['så høj', 'højere'] : ['så lav', 'lavere'];
  const del = x.lige === 0
    ? `Før ChatGPT var jobtemperaturen ikke ${saa} i nogen af de ${x.antal} måneder, vi sammenligner med.`
    : `Før ChatGPT var jobtemperaturen ${saa} eller ${mere} i ${x.lige} ud af ${x.antal} måneder.`;
  return `${del} Forskellen kan også skyldes andet end AI.`;
}

// "Hvor meget arbejde laver AI?": en enkel skala fra "mennesker gør alt" til "AI gør alt".
function aiTekst(a) {
  const lav = Math.round(a.spaend.lav), hoej = Math.max(Math.round(a.spaend.hoej), lav + 1);
  return a.spaend.hoej < 1 ? 'under 1 %' : `ca. ${Math.max(lav, 1)}–${hoej} %`;
}
function aiMaaler() {
  const a = baro?.aiArbejde;
  if (!a) {
    return `<section class="card maal" aria-labelledby="ai-titel"><p class="baro-label" id="ai-titel">Hvor meget arbejde laver AI?</p><p>Tallene hentes. Kom tilbage lidt senere.</p></section>`;
  }
  const fra = Math.max(a.spaend.lav, 0.4), til = Math.max(a.spaend.hoej, fra + 0.6);
  return `<section class="card maal" aria-labelledby="ai-titel">
<p class="baro-label" id="ai-titel">Hvor meget arbejde laver AI?</p>
<div class="maal-visuel"><div class="linje" role="img" aria-label="Skala fra mennesker gør alt til AI gør alt. AI laver ${aiTekst(a)} af arbejdet.">
<div class="linje-spor"><span class="linje-felt" style="left:${fra.toFixed(1)}%;width:${(til - fra).toFixed(1)}%"></span><span class="linje-punkt" style="left:${((fra + til) / 2).toFixed(1)}%"></span></div>
<div class="linje-navne" aria-hidden="true"><span>Mennesker gør alt</span><span>AI gør alt</span></div>
</div></div>
<p class="maal-navn">Andel af alt arbejde i Danmark</p>
<p class="maal-vaerdi">${aiTekst(a)}</p>
<p>AI hjælper med mange opgaver, men mennesker laver stadig langt det meste.</p>
<p class="muted small maal-note">${tal(a.brugerAiPaaArbejdet.vaerdi, 0)} % af danskerne bruger AI på jobbet (${a.brugerAiPaaArbejdet.aar}).</p>
</section>`;
}

const niveauFarve = (niveau) => ({ 'Køligere end normalt': 'rolig', Normal: 'normal', 'Varmere end normalt': 'varm', 'Meget varmere end normalt': 'ophedet' })[niveau] || 'normal';

// "Koster AI job?": jobtemperaturen som måler med et niveau i ord (ikke et tal).
function jobMaaler() {
  if (!baro) {
    return `<section class="card maal" aria-labelledby="job-titel"><p class="baro-label" id="job-titel">Koster AI job?</p><p>Jobtemperaturen er ved at blive beregnet. Kom tilbage lidt senere.</p></section>`;
  }
  return `<section class="card maal maal-job" data-niveau="${niveauFarve(baro.niveau)}" aria-labelledby="job-titel">
<p class="baro-label" id="job-titel">Koster AI job?</p>
<div class="maal-visuel maal-maaler">${maalerSvg({ vaerdi: baro.vaerdi, bredde: 220, streg: 22, animer: true, zoner: TEMP_ZONER, farver: TEMP_FARVER, titel: `Jobtemperaturen: ${baro.niveau}.` })}</div>
<p class="maal-navn">Jobtemperaturen</p>
<p class="maal-vaerdi">${esc(baro.niveau)}</p>
<p>${betydningNu(baro.niveau)}</p>
<div class="maal-note"><p class="muted small">${sammenligningTekst(baro.sammenligning)}</p>
<button type="button" class="del-knap" data-tekst="Jobtemperaturen i ${esc(periodeTekst(baro.periode))}: ${esc(baro.niveau.toLowerCase())}." hidden>${DEL_IKON}<span>Del</span><span class="sr-only"> jobtemperaturen</span></button></div>
</section>`;
}

// Kurve over jobtemperaturen. Det grå bånd viser det normale udsving før ChatGPT.
function kurve(historik, niveauNavn = baro.niveau) {
  if (!historik || historik.length < 2) return '';
  const W = 600, H = 120;
  const x = (i) => (i / (historik.length - 1)) * W;
  const y = (v) => (1 - v / 100) * H;
  const pts = historik.map((h, i) => `${x(i).toFixed(1)},${y(h.vaerdi).toFixed(1)}`).join(' ');
  const last = historik.at(-1);
  return `<figure class="chart">
<div class="chart-plot">
<div class="chart-y chart-y-ord" aria-hidden="true"><span style="top:16.7%">Varmere</span><span style="top:50%">Normal</span><span style="top:83.3%">Køligere</span></div>
<div class="chart-area">
<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-labelledby="kurve-titel">
<title id="kurve-titel">Jobtemperaturen fra ${periodeTekst(historik[0].periode)} til ${periodeTekst(last.periode)}. Seneste måling: ${esc(niveauNavn)}.</title>
<rect x="0" y="${y(66.7)}" width="${W}" height="${y(33.3) - y(66.7)}" fill="#f1efe9"/>
<line x1="0" x2="${W}" y1="${y(50)}" y2="${y(50)}" stroke="var(--line)" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>
<polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
</svg>
<span class="chart-dot" style="top:${(100 - last.vaerdi).toFixed(1)}%"></span>
</div>
</div>
<div class="chart-x" aria-hidden="true"><span>${kortPeriode(historik[0].periode)}</span><span>${kortPeriode(last.periode)}</span></div>
<figcaption class="muted small">Det grå bånd viser, hvor tallene normalt lå før ChatGPT. <a href="/data/jobtemperatur.csv" download>Hent tallene (CSV)</a>.</figcaption>
</figure>`;
}

function udvikling() {
  if (!baro.forrige) return '';
  const siden = periodeTekst(baro.forrige.periode);
  return baro.forrige.niveau === baro.niveau ? `Samme niveau som i ${siden}` : `I ${siden}: ${baro.forrige.niveau.toLowerCase()}`;
}

function fejlNotits() {
  if (!fejlKilder.length) return '';
  return `<p class="notice">Nogle data kunne ikke hentes ved seneste opdatering. Vi viser de seneste gyldige tal.</p>`;
}

function udviklingKort(medLink = true) {
  if (!baro) return '';
  return `<section class="card udv" aria-labelledby="udv-titel">
<p class="baro-label" id="udv-titel">Jobtemperaturen over tid</p>
${kurve(baro.historik)}
<p class="meta meta-tekst">${udvikling() ? `${udvikling()}. ` : ''}Tal til og med ${periodeTekst(baro.periode)}, opdateret <time datetime="${baro.beregnet}">${datoTekst(baro.beregnet)}</time>.${medLink && maaltDato[baro.periode] ? ` <a href="${URL.maaling(baro.periode)}">Læs om målingen for ${periodeTekst(baro.periode)}</a>.` : ''}</p>
${fejlNotits()}
</section>`;
}

function noegletal() {
  if (!baro) return '';
  const n = baro.noegletal;
  const kort = [];
  // Samme korte forklaring i alle tre kort: op/ned fra tallet for et år siden.
  const foerTekst = (nu, foer) => {
    if (foer == null) return '';
    const d = Math.round(nu * 10) / 10 - Math.round(foer * 10) / 10;
    return Math.abs(d) < 0.05 ? 'Samme som for et år siden.' : `${d > 0 ? 'Op' : 'Ned'} fra ${tal(foer, 1)} % for et år siden.`;
  };
  if (n.ledighed) {
    const foer = foerTekst(n.ledighed.vaerdi, n.ledighed.aaretFoer);
    kort.push(`<div class="card stat"><p class="lbl">Ledighed i Danmark generelt</p><p class="num">${tal(n.ledighed.vaerdi, 1)} %</p><p class="lbl muted">${foer}</p></div>`);
  }
  for (const [k, titel] of [['udsatte', 'Ledighed i fag meget udsat for AI'], ['unge', 'Ledighed for 25–29-årige i fag meget udsat for AI']]) {
    const pr = n[k]?.procent;
    if (!pr) continue;
    kort.push(`<div class="card stat"><p class="lbl">${titel}</p><p class="num">${tal(pr.udsatte, 1)} %</p><p class="lbl muted">${foerTekst(pr.udsatte, pr.udsatteFoer)}</p></div>`);
  }
  const perioder = [...new Set([n.ledighed?.periode, n.udsatte?.periode, n.unge?.periode].filter(Boolean))].map(periodeTekst);
  return `<div class="stats">${kort.join('')}</div>
<p class="stats-kilde muted small">Ledighed ifølge Danmarks Statistik, ${perioder.join(' og ')}.</p>`;
}

// Ugens overblik: skrives i content/ugens-overblik.md. Tom tekst = vises ikke.
function laesOverblik() {
  const fil = p('content/ugens-overblik.md');
  if (!existsSync(fil)) return null;
  const raa = readFileSync(fil, 'utf8');
  const m = /^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/.exec(raa);
  const dato = m ? (/dato:\s*(\S+)/.exec(m[1])?.[1] ?? null) : null;
  const tekst = (m ? m[2] : raa).trim();
  if (!tekst) return null;
  // Lille Markdown: afsnit, **fed** og [links](https://...).
  const html = tekst.split(/\n\s*\n/).map((afsnit) => `<p>${esc(afsnit.replace(/\s*\n\s*/g, ' '))
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>')}</p>`).join('\n');
  return { dato, html };
}
const overblik = laesOverblik();

function overblikKort() {
  if (!overblik) return '';
  const dato = overblik.dato && !Number.isNaN(Date.parse(overblik.dato))
    ? `<p class="small muted" style="margin:0">Skrevet <time datetime="${overblik.dato}">${datoTekst(overblik.dato)}</time></p>` : '';
  return `<section class="card overblik" aria-labelledby="overblik-titel"><p class="baro-label" id="overblik-titel">Ugens overblik</p>${overblik.html}${dato}</section>`;
}

// "abonnement": true giver mærket "Kræver abonnement", "måske" giver "Kan kræve abonnement".
const ABONNEMENT = new Map(nyhedCfg.kilder.filter((k) => k.abonnement).map((k) => [k.navn, k.abonnement === 'måske' ? 'Kan kræve abonnement' : 'Kræver abonnement']));
// Er artiklen selv tjekket (it.abonnement true/false), bruges det; ellers mediets standard.
const aboMaerke = (it) => { const t = it.abonnement === true ? 'Kræver abonnement' : it.abonnement === false ? '' : ABONNEMENT.get(it.source); return t ? `<span class="abo">${t}</span>` : ''; };
// Artikler om samme historie vises som én nyhed med links til de andre medier. Arkivet gemmer dem alle.
// Hovedartiklen er den første i "sammeHistorie" i config/nyheder.json, ellers en gratis artikel, ellers den nyeste.
const nyhedNoter = new Map(Object.entries(nyhedCfg.noter ?? {}).map(([l, t]) => [renLink(l), t]));
const faelles = (nyhedCfg.sammeHistorie ?? []).map((g) => g.map(renLink));
function samlHistorier(items) {
  const grupper = [];
  for (const it of items) {
    const valgt = faelles.find((g) => g.includes(renLink(it.link)));
    const g = grupper.find((g) => g.some((x) => valgt?.includes(renLink(x.link)) || sammeHistorie(x, it)));
    if (g) g.push(it); else grupper.push([it]);
  }
  return grupper.map((g) => {
    if (g.length === 1) return g[0];
    const valgt = faelles.find((f) => g.some((x) => f.includes(renLink(x.link))));
    const hoved = g.find((x) => renLink(x.link) === valgt?.[0]) ?? g.find((x) => !aboMaerke(x)) ?? g[0];
    return { ...hoved, ogsaa: g.filter((x) => x !== hoved) };
  });
}
const ogsaaHos = (l) => {
  const abo = l.every((x) => aboMaerke(x));
  const navne = l.map((x) => `<a href="${esc(x.link)}" target="_blank" rel="noopener" title="${esc(x.title)}">${esc(x.source)}<span class="sr-only"> (åbner i nyt vindue)</span></a>${!abo && aboMaerke(x) ? ' (abonnement)' : ''}`);
  return `<span class="src ogsaa">Også hos ${navne.length > 1 ? `${navne.slice(0, -1).join(', ')} og ${navne.at(-1)}` : navne[0]}${abo ? ' (abonnement)' : ''}</span>`;
};
const nyhedNote = (it) => { const t = nyhedNoter.get(renLink(it.link)) ?? (it.afsnit ? 'Artiklen har også et afsnit om arbejde.' : ''); return t ? `<span class="nyhed-note">${esc(t)}</span>` : ''; };
const nyhedLi = (it) => `<li><a href="${esc(it.link)}" target="_blank" rel="noopener">${esc(it.title)}<span class="sr-only"> (åbner i nyt vindue)</span></a>${nyhedNote(it)}<span class="src">${esc(it.source)}${aboMaerke(it)} · <time datetime="${it.date || it.firstSeen}">${kortDato(it.date || it.firstSeen)}</time></span>${it.ogsaa ? ogsaaHos(it.ogsaa) : ''}</li>`;

function nyheder() {
  // Kun nyheder fra det seneste år vises (arkivet gemmer alt).
  const items = samlHistorier(arkiv.items.filter((i) => Date.parse(i.date || i.firstSeen) >= Date.now() - 365 * 86_400_000).slice(0, 25)).slice(0, 5);
  const liste = items.length
    ? `<ul class="news">${items.map(nyhedLi).join('')}</ul>`
    : '<p class="muted">Der er ingen nyheder endnu.</p>';
  const note = 'De nyeste artikler om AI og arbejde fra danske medier.';
  return `<h2>Nyheder om AI og job</h2>
${overblikKort()}
${liste}
<p class="muted small">${note} Artiklerne udvælges automatisk efter nøgleord.</p>
<p><a href="${URL.nyheder}">Se alle nyheder</a></p>`;
}

// Enkle stregikoner (24×24), tegnet til siden.
const IKON = {
  pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  avis: '<rect x="3" y="5" width="14" height="15" rx="2"/><path d="M17 9h3v9a2 2 0 0 1-2 2"/><path d="M7 9h6M7 13h6M7 16h4"/>',
  fag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7"/><path d="M3 13h18"/>',
  haandvaerk: '<path d="M14.5 5.5a4 4 0 0 0-4.9 5.3L4 16.4a1.9 1.9 0 0 0 2.7 2.7l5.6-5.6a4 4 0 0 0 5.3-4.9l-2.4 2.4-2.1-.6-.6-2.1z"/>',
  laer: '<path d="M3 5.5h5.5A3.5 3.5 0 0 1 12 9v10.5a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5.5h-5.5A3.5 3.5 0 0 0 12 9v10.5a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
  samtale: '<path d="M4 5h11a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H9l-4 3.5V15H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"/><path d="M19.5 9H20a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2v2.5L17 18h-4"/>',
  graf: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 18h6v-6"/>',
  maaler: '<path d="M3 16.5a9 9 0 1 1 18 0"/><path d="M12 16.5l4-5.5"/><circle cx="12" cy="16.5" r="1.3"/><path d="M5.6 10.1l1.2.9M12 7.5V9M18.4 10.1l-1.2.9"/>',
};
const ikon = (navn) => `<span class="ikon ikon-${navn}" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IKON[navn]}</svg></span>`;

function linkListe() {
  const kort = (href, ik, titel, under) => `<li><a class="med-ikon" href="${href}">${ikon(ik)}<span>${titel}<small>${under}</small></span></a></li>`;
  return `<h2>Læs mere</h2>
<ul class="links">
${kort(URL.eksperter, 'avis', 'Hvad siger eksperterne?', 'Citater fra 2026 og tallene')}
${kort(URL.metode, 'maaler', 'Metoden bag tallene', 'Kilder og forbehold')}
</ul>`;
}

// Strukturerede data (schema.org/Dataset), så barometeret kan findes i fx Google Dataset Search.
function datasetLd() {
  if (!baro) return null;
  const tabeller = ['AUF01', 'AUP03', cfg.stillinger.tabel, 'ITAV28', 'KV2AI2'];
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Jobtemperaturen | Tager AI mit job?',
    description: 'Månedlig måling af, om ledigheden i fag, der er meget udsat for generativ AI (ILO 2025), afviger fra mønsteret før ChatGPT. Målt i normale udsving og beregnet automatisk ud fra tal fra Danmarks Statistik.',
    url: site.url + URL.metode,
    inLanguage: 'da',
    keywords: ['kunstig intelligens', 'AI', 'arbejdsmarked', 'ledighed', 'Danmark'],
    license: 'https://creativecommons.org/licenses/by/4.0/',
    isAccessibleForFree: true,
    creator: { '@type': 'Person', name: om.afsender.navn || site.navn, url: site.url + URL.om },
    isBasedOn: tabeller.map((t) => `https://www.statistikbanken.dk/${t}`),
    spatialCoverage: { '@type': 'Place', name: 'Danmark' },
    temporalCoverage: `${baro.historik[0].periode.replace('M', '-')}/${baro.periode.replace('M', '-')}`,
    dateModified: baro.beregnet,
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${site.url}/data/barometer.json` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${site.url}/data/jobtemperatur.csv` },
    ],
  };
}

// Strukturerede data for jobdataene (schema.org/Dataset).
function jobDatasetLd() {
  return {
    '@context': 'https://schema.org', '@type': 'Dataset',
    name: 'AI og job i Danmark: risikomærke, ILO-tal og løn pr. job | Tager AI mit job?',
    description: `${fag.length} danske job koblet til ILO's fagliste (ISCO-08) med ILO's vurdering af, hvor meget generativ AI kan udføre af fagets opgaver, og gennemsnitlig månedsløn fra Danmarks Statistik.`,
    url: site.url + URL.metode + '#opgaver', inLanguage: 'da', license: 'https://creativecommons.org/licenses/by/4.0/', isAccessibleForFree: true,
    creator: { '@type': 'Person', name: om.afsender.navn || site.navn, url: site.url + URL.om },
    isBasedOn: [ILO_DOI, ILO_DATA, loen.url],
    spatialCoverage: { '@type': 'Place', name: 'Danmark' },
    distribution: [
      { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${site.url}/data/job.json` },
      { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `${site.url}/data/job.csv` },
    ],
  };
}

// Kort FAQ på forsiden (med FAQPage JSON-LD). Svarene henviser til barometerets aktuelle værdi.
function forsideFaq() {
  const status = baro ? `Jobtemperaturen er lige nu “${baro.niveau.toLowerCase()}”: ${betydningNu(baro.niveau).replace(/^./, (c) => c.toLowerCase())}` : 'Jobtemperaturen følger udviklingen måned for måned.';
  return [
    { q: 'Kan AI erstatte mennesker?', a: 'Kunstig intelligens kan overtage mange opgaver, især skærmarbejde med tekst og tal, men sjældent hele job. Mennesker er stadig nødvendige, når der skal tages ansvar, vurderes og arbejdes med hænder og relationer. Jobtemperaturen på forsiden følger, om det begynder at koste job i Danmark.' },
    { q: 'Tager AI vores jobs?', a: `Det er for tidligt at sige, at AI tager vores jobs i stor stil. ${status} Tallene er usikre, og forskellen kan også skyldes andet end AI.` },
    { q: 'Vil AI overtage mit job?', a: 'Det afhænger af, hvor meget af dit arbejde der foregår ved en skærm med tekst og tal. Se det korte svar for dit fag under Hvilke job kan AI erstatte?, og lær at bruge AI, så du står stærkere.' },
  ];
}
// Spørgsmål og svar som en rigtig FAQ: hvert spørgsmål kan foldes ud og lukkes igen (uden JavaScript).
function faqHtml(items, svarHtml = (x) => esc(x.a)) {
  return `<h2>Spørgsmål og svar</h2>
<div class="faq">
${items.map((x) => `<details><summary>${esc(x.q)}</summary><div class="faq-svar"><p>${svarHtml(x)}</p></div></details>`).join('\n')}
</div>`;
}

function forsideFaqHtml() {
  const links = { 'Vil AI overtage mit job?': (t) => t.replace('Hvilke job kan AI erstatte?', `<a href="${URL.fagOversigt}">Hvilke job kan AI erstatte?</a>`).replace('lær at bruge AI', `<a href="${URL.laerAI}">lær at bruge AI</a>`) };
  return faqHtml(forsideFaq(), (x) => (links[x.q] ?? ((t) => t))(esc(x.a)));
}

// Vurdering af job og hjælpere, som både forsiden og Dit fag bruger.
const VURDERING = {
  lav: { tal: 1, navn: 'Lav risiko', kort: 'lav', tekst: 'AI kan kun klare en lille del af de daglige opgaver. Det meste af arbejdet kræver stadig mennesker.' },
  middel: { tal: 2, navn: 'Middel risiko', kort: 'middel', tekst: 'AI kan klare en del af de daglige opgaver, men kernen i jobbet kræver stadig mennesker. Arbejdet ændrer sig.' },
  høj: { tal: 3, navn: 'Høj risiko', kort: 'hoej', tekst: 'AI kan allerede klare mange af de daglige opgaver. Jobbet forsvinder ikke nødvendigvis, men der kan blive brug for færre, og arbejdet ændrer sig meget.' },
};
const stort = (t) => t[0].toUpperCase() + t.slice(1);
// Søgning: ligeglad med store og små bogstaver, og æ/ø/å matcher både sig selv og ae/oe/aa.
const soegNorm = (s) => s.toLowerCase().replace(/æ/g, 'ae').replace(/ø/g, 'oe').replace(/å/g, 'aa').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

// "Find dit job" på forsiden: forslag mens man skriver. Uden JavaScript sendes man til Dit fag med søgningen.
function findJob() {
  const data = fag.map((f) => [stort(f.titel), URL.fag(f), VURDERING[f.vurdering].kort, VURDERING[f.vurdering].navn.toLowerCase(), soegNorm([f.titel, ...(f.andre_navne || [])].join(' | '))]);
  return `<form class="find-job" role="search" action="${URL.fagOversigt}" method="get">
<label for="find-job" class="sr-only">Find dit job</label>
<div class="find-felt"><input class="soeg" id="find-job" name="q" type="search" placeholder="Skriv dit job, fx sygeplejerske" autocomplete="off" aria-controls="find-job-forslag">
<ul id="find-job-forslag" class="find-forslag" hidden></ul></div>
<button class="find-knap" type="submit"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></g></svg>Find dit job</button>
<p class="sr-only" aria-live="polite" id="find-job-status"></p>
</form>
<script>(function(){
var JOB=${JSON.stringify(data).replace(/</g, '\\u003c')};
function norm(s){return s.toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\\s+/g,' ').trim()}
var f=document.querySelector('.find-job'),i=f.querySelector('input'),l=f.querySelector('ul'),st=document.getElementById('find-job-status'),fund=[];
function vis(){
  var q=norm(i.value);
  if(!q){l.hidden=true;l.innerHTML='';st.textContent='';return}
  fund=JOB.filter(function(j){return j[4].indexOf(q)>-1}).sort(function(a,b){return (norm(b[0]).indexOf(q)===0)-(norm(a[0]).indexOf(q)===0)||a[0].localeCompare(b[0],'da')}).slice(0,6);
  l.innerHTML=fund.length?fund.map(function(j){return '<li><a href="'+j[1]+'"><span class="rprik rprik-'+j[2]+'" aria-hidden="true"></span><span>'+j[0]+'</span><span class="sr-only">: '+j[3]+'</span></a></li>'}).join(''):'<li class="find-ingen">Vi har ikke det job endnu. <a href="${URL.fagOversigt}">Se alle job</a></li>';
  l.hidden=false;st.textContent=fund.length?fund.length+' forslag':'Ingen forslag';
}
i.addEventListener('input',vis);
f.addEventListener('submit',function(e){if(fund.length){e.preventDefault();location.href=fund[0][1]}});
f.addEventListener('keydown',function(e){
  var links=[].slice.call(l.querySelectorAll('a')),n=links.indexOf(document.activeElement);
  if(e.key==='ArrowDown'&&links.length){e.preventDefault();links[Math.min(n+1,links.length-1)].focus()}
  else if(e.key==='ArrowUp'&&links.length){e.preventDefault();if(n<=0)i.focus();else links[n-1].focus()}
  else if(e.key==='Escape'){i.value='';vis();i.focus()}
});
document.addEventListener('click',function(e){if(!f.contains(e.target))l.hidden=true});
i.addEventListener('focus',function(){if(i.value)vis()});
// Eksemplet i søgefeltet skifter mellem forskellige job (ikke ved ønske om mindre bevægelse).
var EKS=['sygeplejerske','programmør','tømrer','revisor','lærer','frisør','journalist','elektriker','bogholder','pædagog','kok','grafiker'],e=0;
if(!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))setInterval(function(){if(i.value)return;e=(e+1)%EKS.length;i.placeholder='Skriv dit job, fx '+EKS[e]},3500);
})()</script>`;
}

// ---------- Sider ----------

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// Del-knap: telefonens delingsmenu, ellers kopieres linket.
const DEL_IKON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/></svg>';
const topLinje = (href, tekst) => `<div class="top-linje"><p class="tilbage small"><a href="${href}">${tekst}</a></p><button type="button" class="del-knap" hidden>${DEL_IKON}<span>Del</span></button></div>`;
const DEL_SCRIPT = `<script>(function(){var k=document.querySelector('.del-knap');if(!k)return;k.hidden=false;var t=k.querySelector('span'),o=t.textContent;
k.addEventListener('click',function(){var d={title:document.title.split(' | ')[0],url:location.href.split('?')[0].split('#')[0]};if(k.dataset.tekst)d.text=k.dataset.tekst;
if(navigator.share){navigator.share(d).catch(function(){})}else if(navigator.clipboard){navigator.clipboard.writeText(d.url).then(function(){t.textContent='Link kopieret';setTimeout(function(){t.textContent=o},2000)})}})})()</script>`;

// Forside
side({
  url: URL.forside,
  title: 'Tager AI mit job? Svar, tal og nyheder om AI og arbejde i Danmark',
  description: 'Se om AI tager dit job. Kort svar for hvert fag, tal fra Danmarks Statistik og de seneste nyheder.',
  opdateret: null,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.navn, url: site.url + '/', inLanguage: 'da' }, datasetLd(), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: forsideFaq().map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }].filter(Boolean),
  body: `<div class="hero">
<h1>Tager AI mit job?</h1>
<p class="lede">Her kan du se, om kunstig intelligens (AI) koster job i Danmark, <br class="kun-desktop">og hvor meget af arbejdet AI laver. Tallene opdateres automatisk.</p>
${findJob()}
</div>
<div class="maalere">
${jobMaaler()}
${aiMaaler()}
</div>
${baro ? DEL_SCRIPT : ''}
${udviklingKort()}
${noegletal()}
${nyheder()}
${forsideFaqHtml()}
${linkListe()}`,
});

// ---------- Dit fag: job og uddannelser ----------
// Vurderingen af et job: hvor stor en del af de daglige opgaver AI kan udføre i dag.

const JOB_GRUPPER = ['Kontor og administration', 'Sundhed og omsorg', 'Undervisning og børn', 'Håndværk og byggeri', 'Produktion og landbrug', 'Handel og service', 'Transport og lager', 'It og teknik', 'Ledelse, jura og økonomi', 'Kreative fag og kommunikation'];
const jobById = new Map(fag.map((f) => [f.id, f]));
const KENDETEGN = jobIkkeAI.kendetegn;
for (const f of fag) {
  for (const t of f.tekst || []) if (/[{}]/.test(t.replace(/\{ansatte: [^}]+\}/g, ''))) throw new Error(`Job ${f.id}: ukendt felt i teksten: "${t}"`);
  if (!f.bygger_paa?.length || f.bygger_paa.some((k) => !KENDETEGN[k])) throw new Error(`Job ${f.id}: bygger_paa skal være en eller flere af ${Object.keys(KENDETEGN).join(', ')}`);
  if (!VURDERING[f.vurdering]) throw new Error(`Job ${f.id}: ukendt vurdering "${f.vurdering}"`);
  if (!JOB_GRUPPER.includes(f.gruppe)) throw new Error(`Job ${f.id}: ukendt gruppe "${f.gruppe}"`);
}
// En uddannelses prik er gennemsnittet af vurderingerne for de job, den fører til (lav=1, middel=2, høj=3).
for (const u of uddannelser) {
  const job = u['fører_til'].map((id) => jobById.get(id));
  if (job.some((j) => !j)) throw new Error(`Uddannelse ${u.id}: fører til et job, der ikke findes i data/jobs.json`);
  const snit = job.reduce((s, j) => s + VURDERING[j.vurdering].tal, 0) / job.length;
  u.vurdering = snit < 1.5 ? 'lav' : snit < 2.5 ? 'middel' : 'høj';
  u.job = job;
}
const iSaetning = (navn) => (/^[A-ZÆØÅ][a-zæøå]/.test(navn) && !/^International/.test(navn) ? navn[0].toLowerCase() + navn.slice(1) : navn);
const prik = (v) => `<span class="rprik rprik-${VURDERING[v].kort}" aria-hidden="true"></span>`;
const skjult = (t) => `<span class="sr-only">${t}</span>`;
// Brødkrummer til Google (Forside › Dit fag › Sygeplejerske). led = [[navn, url], ...]
const kruemmer = (...led) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [['Forside', '/'], ...led].map(([name, url], i) => ({ '@type': 'ListItem', position: i + 1, name, item: site.url + url })),
});
const maerker = (f) => `<span class="maerker">${f.bygger_paa.map((k) => `<span class="maerke">${KENDETEGN[k].navn}</span>`).join('')}</span>`;
// Skift til et sikrere fag: begge job skal findes, og målet skal have lav risiko.
for (const x of skift) {
  x.fraJob = jobById.get(x.fra); x.tilJob = jobById.get(x.til);
  if (!x.fraJob || !x.tilJob) throw new Error(`Skift ${x.fra} -> ${x.til}: job findes ikke i data/jobs.json`);
  if (x.fraJob.vurdering === 'lav' || x.tilJob.vurdering !== 'lav') throw new Error(`Skift ${x.fra} -> ${x.til}: skal gå fra høj eller middel til lav risiko`);
  x.udd = x.uddannelse ? uddannelser.find((u) => u.id === x.uddannelse) : null;
  if (x.uddannelse && !x.udd) throw new Error(`Skift ${x.fra} -> ${x.til}: uddannelsen ${x.uddannelse} findes ikke`);
}

// Når flere fag bruger samme a-kasse eller branche, viser de samme tal. Det siger vi åbent.
function deltKilde(f) {
  const samme = fag.filter((x) => x !== f && (f.akasse ? x.akasse?.kode === f.akasse.kode : f.stillinger && x.stillinger?.kode === f.stillinger.kode));
  if (!samme.length) return '';
  const navne = samme.map((x) => `<a href="${URL.fag(x)}">${esc(x.fag || x.titel)}</a>`);
  const liste = navne.length > 1 ? `${navne.slice(0, -1).join(', ')} og ${navne.at(-1)}` : navne[0];
  const hvad = f.akasse ? 'a-kasse' : 'branche';
  return ` Tallene er de samme som for ${liste}, fordi Danmarks Statistik kun opgør tallene pr. ${hvad} og ikke pr. fag.`;
}

// Spørgsmål og svar på jobsiden. "Vil AI erstatte ...?" vises ikke her, fordi det korte svar øverst allerede svarer på det
// (spørgsmålet bruges stadig som sidens titel, se jobTitel).
const fagFaq = (f) => (f.faq || []).filter((x) => !/^(Kan|Vil) AI erstatte/i.test(x.q));

// Løn i faget fra Danmarks Statistik (LONS20). Vises kun, hvor mindst 1.000 fuldtidsansatte ligger bag tallet.
const loen = readJson('data/loen.json', { fag: {} });
const loenTal = (f) => { const l = loen.fag[f.disco || f.isco]; return l && l.antal >= 1000 ? l : null; };
// {ansatte: fuldtidsansatte ...} i et jobs tekst bliver til sætninger med antal ansatte nu og i 2022 (LONS20).
// Ordene følger tallene (flere, færre eller stort set det samme), så teksten passer, når nye tal kommer.
function medAnsatte(t, f) {
  return t.replace(/\{ansatte: ([^}]+)\}/g, (_, hvem) => {
    const a = loenTal(f)?.ansatte;
    if (!a) return '';
    const pctAendring = (x) => Math.round((x.antal / x.foer - 1) * 100);
    const ord = (p) => `ca. ${Math.abs(p)} % ${p > 0 ? 'flere' : 'færre'}`;
    const p = pctAendring(a);
    const alle = loen.alle?.aar === a.aar && loen.alle.foerAar === a.foerAar ? pctAendring(loen.alle) : null;
    const hele = alle === null ? '' : ` For hele arbejdsmarkedet er tallet ${alle ? `${alle > 0 ? 'steget' : 'faldet'} ca. ${Math.abs(alle)} %` : 'stort set det samme'}.`;
    return `Danmarks Statistiks lønstatistik viser ${tal(a.antal)} ${hvem} i ${a.aar} mod ${tal(a.foer)} i ${a.foerAar}, året hvor ChatGPT kom. Det er ${p ? ord(p) : 'stort set det samme'}.${hele}`;
  }).trim();
}
// "Tal for faget": et kort med de vigtigste tal. Forbehold og detaljer kan foldes ud under "Om tallene".
const talRaekke = (navn, note, vaerdi) => `<div><dt>${navn}${note ? `<small>${note.replace(/ %/g, '&nbsp;%')}</small>` : ''}</dt><dd>${vaerdi}</dd></div>`;
const mere = (titel, indhold, klasse = '') => `<details class="mere${klasse}"><summary>${titel}</summary>${indhold}</details>`;
function fagTal(f) {
  const raekker = [], korte = [], om = [];
  const l = loenTal(f);
  if (l) {
    const gruppe = l.kode.length < 4;
    raekker.push(talRaekke('Månedsløn', `gennemsnit før skat i ${esc(l.aar)}, inkl. pension${gruppe ? ', for hele faggruppen' : ''}`, `${tal(l.kr)} kr.`));
    om.push(`<strong>Løn:</strong> Tallet gælder faget “${esc(l.navn)}” (DISCO ${esc(l.kode)}${gruppe ? ', hele gruppen' : ''}) med ${tal(l.antal)} fuldtidsansatte. Elever og unge under 18 år er ikke med, og lønnen varierer meget med erfaring og arbejdsgiver. Kilde: <a href="${esc(loen.url)}">Danmarks Statistik (LONS20)</a>.`);
  }
  let t = f.akasse || f.stillinger ? baro?.fag?.[f.id] : null;
  // Data skal passe til fagets kilde (kan være ude af trit lige efter, at et fag er ændret).
  if (t && (t.type === 'stillinger' ? !f.stillinger : !f.akasse)) t = null;
  if (t?.type === 'stillinger') {
    raekker.push(talRaekke(`Ledige stillinger i ${esc(f.stillinger.navn.toLowerCase())}`, `pr. kvartal i gennemsnit, ${pct(t.aendring)} på et år`, tal(t.stillinger)));
    korte.push('Stillingerne gælder hele branchen, ikke kun faget.');
    om.push(`<strong>Ledige stillinger:</strong> Gennemsnit fra ${periodeTekst(t.periodeFra)} til ${periodeTekst(t.periode)}. ${esc(f.stillinger.forbehold)}${deltKilde(f)} Tallene bygger på en stikprøve, derfor viser vi et gennemsnit for et helt år. Kilde: Danmarks Statistik (${esc(cfg.stillinger.tabel)}).`);
  } else if (t) {
    const sammenlign = t.landsAendring == null ? '' : ` I hele Danmark: ${pct(t.landsAendring)}.`;
    if (t.procent != null) {
      const note = [periodeTekst(t.periode), t.procentFoer != null ? `for et år siden ${tal(t.procentFoer, 1)} %` : '', t.landsProcent != null ? `alle a-kasser ${tal(t.landsProcent, 1)} %` : ''].filter(Boolean);
      raekker.push(talRaekke(`Ledighed i ${esc(f.akasse.navn)}`, note.join(', '), `${tal(t.procent, 1)} %`));
    } else {
      raekker.push(talRaekke(`Fuldtidsledige i ${esc(f.akasse.navn)}`, `${periodeTekst(t.periode)}, ${pct(t.aendring)} på et år`, tal(t.ledige)));
    }
    korte.push('Ledigheden gælder hele a-kassen, ikke kun faget.');
    om.push(`<strong>Ledighed:</strong> Der var ${tal(t.ledige)} fuldtidsledige i a-kassen i ${periodeTekst(t.periode)}, ${pct(t.aendring)} på et år.${sammenlign} ${esc(f.akasse.forbehold)}${deltKilde(f)} Kilde: Danmarks Statistik (AUF01 og AUP03).`);
  }
  if (!raekker.length) return f.akasse || f.stillinger ? '<h2>Tal for faget</h2><p class="muted">Vi har endnu ingen tal, der passer godt til netop dette fag. Se i stedet <a href="/">jobtemperaturen</a> for hele Danmark.</p>' : '';
  return `<h2>Tal for faget</h2><div class="card tal-kort">
<dl>${raekker.join('')}</dl>
<p class="muted small">${[...korte, "Kilde: Danmarks Statistik."].join(" ")}</p>
${mere('Om tallene', om.map((x) => `<p class="muted small">${x}</p>`).join(''))}
</div>`;
}

// Opgaveliste: opgaverne i jobbets fag (ISCO-08) med ILO's score for, hvor meget generativ AI kan udføre.
const ILO_DOI = 'https://doi.org/10.54394/HETP0387';
const ILO_DATA = 'https://github.com/pgmyrek/2025_GenAI_scores_ISCO08';
const ILO_BEARBEJDNING = 'Opgaverne er oversat og forkortet af os. Det er en bearbejdning af et værk fra ILO, som ILO ikke har lavet, gennemgået eller godkendt. ILO har intet ansvar for indholdet.';
// Grænserne følger ILO's egne bånd for opgavernes score (under 0,25, 0,25 til 0,49 og 0,50 og derover).
const OPGAVE_AI = [
  { min: 0.5, kort: 'meget', navn: 'AI kan klare meget', tekst: 'AI kan udføre en stor del af opgaven (0,50 eller mere).' },
  { min: 0.25, kort: 'hjaelper', navn: 'AI kan hjælpe', tekst: 'AI kan udføre dele af opgaven (0,25 til 0,49).' },
  { min: 0, kort: 'mennesker', navn: 'Bliver hos mennesker', tekst: 'AI kan kun udføre lidt af opgaven (under 0,25).' },
];
const opgaveNiveau = (score) => OPGAVE_AI.find((n) => score >= n.min);
function opgaveListe(isco) {
  const f = ilo.fag[isco];
  if (!f) throw new Error(`Ingen ILO-opgaver for ISCO ${isco}`);
  const sorteret = [...f.opgaver].sort((a, b) => b.score - a.score);
  const raekke = (o) => { const n = opgaveNiveau(o.score); return `<li><span>${esc(o.tekst)}</span><span class="opg opg-${n.kort}">${n.navn}<span class="opg-tal">${skjult(', score ')}${tal(o.score, 2)}</span></span></li>`; };
  const ul = (o) => `<ul class="opgaver">${o.map(raekke).join('')}</ul>`;
  // Lange lister: de tre mest udsatte og den mindst udsatte er synlige, resten foldes ud imellem dem.
  const kort = sorteret.length > 5;
  const brugt = OPGAVE_AI.filter((n) => sorteret.some((o) => opgaveNiveau(o.score) === n));
  return `<h2>Hvad kan AI i jobbet?</h2>
<p>FN's arbejdsorganisation ILO har vurderet, hvor meget AI kan udføre af hver opgave, fra 0 (slet ikke) til 1 (helt).${kort ? ' Her er de tre mest udsatte opgaver og den mindst udsatte.' : ''}</p>
${kort ? `${ul(sorteret.slice(0, 3))}${mere(`Se de ${sorteret.length - 4} andre opgaver`, ul(sorteret.slice(3, -1)), ' mere-opgaver')}${ul(sorteret.slice(-1))}` : ul(sorteret)}
<p class="muted small opg-kilde">Kilde: <a href="${ILO_DOI}">Gmyrek m.fl. (2025), ILO Working Paper 140</a>, oversat og forkortet af os.</p>
${mere('Om vurderingen', `<p class="muted small">Tallene gælder generativ AI og faget ${esc(f.navn)} (ISCO ${isco}). De viser, hvad AI teknisk kan, ikke om jobbet forsvinder. Fagets gennemsnit er ${tal(f.snit, 2)}.</p>
<p class="muted small">${brugt.map((n) => `<strong>${n.navn}:</strong> ${n.tekst}`).join(' ')}</p>
<p class="muted small">© ILO, <a href="${ILO_DATA}">data</a> under CC BY 4.0. ${ILO_BEARBEJDNING} <a href="${URL.metode}#opgaver">Om opgavelisterne</a></p>`)}`;
}
const liste = (titel, punkter, niveau = 'h2') => (punkter?.length ? `<${niveau}>${titel}</${niveau}><ul>${punkter.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
const UDD_TEKST = {
  lav: 'I de job, uddannelsen typisk fører til, kan AI kun klare en lille del af opgaverne.',
  middel: 'I de job, uddannelsen typisk fører til, kan AI klare en del af opgaverne, men kernen kræver stadig mennesker.',
  høj: 'I de job, uddannelsen typisk fører til, kan AI allerede klare mange af opgaverne, og arbejdet ændrer sig meget.',
};
const vurderingBoks = (v, overskrift = '', tekst = VURDERING[v].tekst, note = '') => `<div class="vurdering vurdering-${VURDERING[v].kort}"><p class="vurdering-navn">${prik(v)}${overskrift}${VURDERING[v].navn}</p><p>${tekst}</p>${note ? `<p class="vurdering-note">${note}</p>` : ''}</div>`;
// Forklaring under mærket på jobsiderne: hvad mærket måler, og hvornår det er vurderet.
const MAERKE_NOTE = (dato) => `Mærket bygger på ILO's vurdering af, hvor meget AI kan udføre af fagets opgaver. Det siger ikke, om jobbet forsvinder.${dato ? ` Vurderet ${datoTekst(dato)}.` : ''} <a href="${URL.fagOversigt}#saadan-vurderer-vi">Sådan vurderer vi</a>`;
// Del-knap: bruger telefonens egen delingsmenu; ellers kopieres linket. Vises kun, når JavaScript kører.

// "Er vurderingen forkert?" åbner en mail med jobbets navn udfyldt.
const forkertLink = (navn) => om.afsender?.kontakt ? `<p class="muted small">Er vurderingen forkert, eller mangler der noget? <a href="mailto:${esc(om.afsender.kontakt)}?subject=${encodeURIComponent(`Vurdering af ${navn}`)}&amp;body=${encodeURIComponent(`Hej Kim\n\nJeg har en kommentar til siden om ${navn}:\n\n`)}">Skriv til os</a></p>` : '';
// Ændringslog: "aendringer": [{ "dato": "ÅÅÅÅ-MM-DD", "tekst": "Hvad og hvorfor" }] på et job eller en uddannelse.
const aendringer = (x) => [...(x.aendringer || [])].filter((a) => a.dato && a.tekst).sort((a, b) => b.dato.localeCompare(a.dato));
const aendringsLog = (x) => {
  const a = aendringer(x);
  return a.length ? `<h2>Ændringer i vurderingen</h2><ul>${a.map((e) => `<li><time datetime="${e.dato}">${datoTekst(e.dato)}</time>: ${esc(e.tekst)}</li>`).join('')}</ul>` : '';
};
// Er mange vurderinger ændret samme dag af samme grund, samles de i ét punkt, og jobbene kan foldes ud.
function samletLog() {
  const alle = [...fag.map((f) => ({ navn: stort(f.titel), url: URL.fag(f), x: f })), ...uddannelser.map((u) => ({ navn: u.navn, url: URL.udd(u), x: u }))]
    .flatMap(({ navn, url, x }) => aendringer(x).map((e) => {
      const [, hvad, grund] = /^(.+?\.)\s+(.+)$/s.exec(e.tekst) ?? [null, e.tekst, ''];
      return { ...e, navn, url, hvad, grund };
    }))
    .sort((a, b) => b.dato.localeCompare(a.dato));
  const saml = (liste, noegle) => [...liste.reduce((m, e) => m.set(noegle(e), [...(m.get(noegle(e)) ?? []), e]), new Map()).values()];
  const link = (e) => `<a href="${e.url}">${esc(e.navn)}</a>`;
  const dato = (e) => `<time datetime="${e.dato}">${datoTekst(e.dato)}</time>`;
  const punkter = saml(alle, (e) => `${e.dato}|${e.grund || e.tekst}`).flatMap((g) => g.length < 4
    ? g.map((e) => `<li>${dato(e)}, ${link(e)}: ${esc(e.tekst)}</li>`)
    : [`<li>${dato(g[0])}: ${g.length} vurderinger er ændret. ${esc(g[0].grund)}
${mere(`Se de ${g.length} ændringer`, saml(g, (e) => e.hvad).map((h) => `<p><strong>${esc(h[0].hvad.replace(/\.$/, ''))}:</strong> ${h.map(link).join(', ')}.</p>`).join(''))}</li>`]);
  return `<h2 id="aendringslog">Ændringslog for vurderingerne</h2>
<p>Når vi ændrer vurderingen af et job eller en uddannelse, skriver vi det her med dato og begrundelse. Ændringen står også på jobbets eller uddannelsens egen side. Du kan følge nye målinger og ændringer i en nyhedslæser via vores <a href="/opdateringer.xml">RSS-feed</a>.</p>
${punkter.length ? `<ul>${punkter.join('')}</ul>` : '<p class="muted">Loggen blev startet den 17. december 2026. Der er ingen ændringer endnu.</p>'}`;
}
const sidstOpdateret = (dato, link = true) => `<p class="muted small" style="margin-top:40px">Sidst opdateret <time datetime="${dato}">${datoTekst(dato)}</time>${link ? ` · <a href="${URL.fagOversigt}#saadan-vurderer-vi">Sådan vurderer vi</a>` : ''}</p>`;

// Delingsbillede pr. jobside: build skriver dist/og/<id>.html, og scripts/og-image.mjs tager et skærmbillede af den.
// Reservebilledet kopieres først, så siden altid har et billede. ?v= skifter, når indholdet ændres.
const OG_FARVE = { lav: '#5aa889', middel: '#dcb64a', høj: '#cf6b52' };
// Fælles opbygning af delingsbilleder: lille spørgsmål, stor titel, prik med niveau og mærker.
function ogBillede({ fil, spg, titel, vurdering, niveauTekst, ekstra = '', alt }) {
  const str = titel.length > 24 ? 60 : titel.length > 16 ? 76 : 88;
  const html = `<!doctype html><html lang="da"><head><meta charset="utf-8"><style>${css.replace(/url\(\/fonts\//g, 'url(../fonts/')}
html,body{width:1200px;height:630px;overflow:hidden;min-height:0}
body{display:block;background:#fff}
.og{box-sizing:border-box;width:1200px;height:630px;padding:60px 72px;display:flex;flex-direction:column}
.og-logo{display:flex;align-items:center;gap:16px;font-weight:600;font-size:26px;color:var(--muted)}
.og-spg{font-size:40px;color:var(--muted);margin:auto 0 6px;font-family:"Newsreader",Georgia,serif}
.og h1{font-size:${str}px;line-height:1.05;margin:0 0 34px;hyphens:none}
.og-raekke{display:flex;align-items:center;gap:22px;flex-wrap:wrap}
.og-niv{display:inline-flex;align-items:center;gap:14px;font-size:30px;font-weight:700;padding:10px 24px 10px 18px;border:2px solid var(--line);border-radius:999px}
.og-niv i{width:22px;height:22px;border-radius:50%;background:${OG_FARVE[vurdering]}}
.og .maerke{font-size:22px;padding:6px 18px}
.og .maerke-neutral{background:#efeee9;color:var(--muted)}
.og .maerker{gap:10px}
.og-url{font-size:26px;font-weight:600;margin:auto 0 0}
</style><meta name="robots" content="noindex"></head><body><div class="og">
<div class="og-logo">${logoMaaler(56)}Tager AI mit job?</div>
<p class="og-spg">${esc(spg)}</p>
<h1>${esc(titel)}</h1>
<div class="og-raekke"><span class="og-niv"><i></i>${esc(niveauTekst)}</span>${ekstra}</div>
<p class="og-url">tageraimitjob.dk</p>
</div></body></html>`;
  mkdirSync(`${DIST}/og`, { recursive: true });
  writeFileSync(`${DIST}/og/${fil}.html`, html);
  copyFileSync(p('src/og-image.png'), `${DIST}/og/${fil}.png`);
  const v = createHash('sha1').update(html).digest('hex').slice(0, 8);
  return { billede: `/og/${fil}.png?v=${v}`, alt };
}
const ogJob = (f) => ogBillede({
  fil: f.id, spg: 'Tager AI job som', titel: f.titel + '?', vurdering: f.vurdering,
  niveauTekst: VURDERING[f.vurdering].navn, ekstra: maerker(f),
  alt: `Tager AI job som ${f.titel}? ${VURDERING[f.vurdering].navn}.`,
});
const ogUdd = (u) => ogBillede({
  fil: `udd-${u.id}`, spg: 'Er uddannelsen fremtidssikret med AI?', titel: u.navn, vurdering: u.vurdering,
  niveauTekst: `Retning: ${VURDERING[u.vurdering].navn.toLowerCase()}`,
  ekstra: `<span class="maerker"><span class="maerke maerke-neutral">${u.type === 'erhvervsuddannelse' ? 'Erhvervsuddannelse' : 'Videregående uddannelse'}</span></span>`,
  alt: `Er ${iSaetning(u.navn)} fremtidssikret med AI? Retning lige nu: ${VURDERING[u.vurdering].navn.toLowerCase()}.`,
});

// Jobsider: /fag/<id>/
for (const f of fag) {
  const faq = fagFaq(f);
  const tekst = (f.tekst || []).map((t) => medAnsatte(t, f)).filter(Boolean);
  const opd = [f.opdateret, f.akasse || f.stillinger ? dataDato.slice(0, 10) : ''].sort().at(-1);
  const seOgsaa = (f.seOgsaa || []).map((id) => jobById.get(id)).filter(Boolean);
  // Højst fem andre job: først de håndplukkede, så de næste i samme gruppe. Vi starter efter jobbet selv, så alle job får links.
  const gruppe = fag.filter((x) => x.gruppe === f.gruppe);
  const plads = gruppe.indexOf(f);
  const andre = [...seOgsaa, ...[...gruppe.slice(plads + 1), ...gruppe.slice(0, plads)].filter((x) => !seOgsaa.includes(x))].slice(0, 5);
  const udd = uddannelser.filter((u) => u['fører_til'].includes(f.id));
  side({
    url: URL.fag(f),
    aktiv: URL.fagOversigt,
    title: jobTitel(f),
    og: ogJob(f),
    description: f.description || `${VURDERING[f.vurdering].navn}: ${VURDERING[f.vurdering].tekst.split('. ')[0]}. Se hvad AI kan overtage, og hvad der bliver hos mennesker som ${f.titel}.`,
    opdateret: opd,
    egenDato: true,
    jsonld: [kruemmer(['Dit fag', URL.fagOversigt], [stort(f.titel), URL.fag(f)]), ...(faq.length ? [{
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    }] : [])],
    body: `<div class="prose">
<h1>Tager AI job som ${esc(f.titel)}?</h1>
${topLinje(URL.fagOversigt, 'Tilbage til Dit fag')}
${vurderingBoks(f.vurdering, '', f.kortSvar ? `<strong class="kort-svar">Kort svar:</strong> ${esc(f.kortSvar)}` : VURDERING[f.vurdering].tekst, MAERKE_NOTE(f.opdateret))}
${liste('Det kan du gøre nu', f.det_kan_du_goere_nu)}
<p><a href="${URL.laerAI}">Lær at bruge AI på arbejdet</a></p>
${f.isco ? opgaveListe(f.isco) : `${liste('Opgaver AI kan tage', f.opgaver_ai_kan_tage)}
${liste('Det bliver hos mennesker', f.bliver_hos_mennesker)}`}
<p class="kendetegn-linje"><span class="muted">Det menneskelige i jobbet bygger på:</span> ${maerker(f)}</p>
${fagTal(f)}
${tekst.length ? `<h2>Mere om faget</h2>\n${tekst.map((t) => `<p>${esc(t).replace(/(\d) %/g, '$1&nbsp;%')}</p>`).join('\n')}` : ''}
${f.kilder?.length ? `<p class="muted small">Kilder: ${f.kilder.map((k) => `<a href="${esc(k.url)}">${esc(k.navn)}</a>`).join(', ')}.</p>` : ''}
${udd.length ? `<h2>Uddannelser, der fører hertil</h2><ul class="jobliste spalter">${udd.map((u) => `<li><a href="${URL.udd(u)}">${prik(u.vurdering)}<span>${esc(u.navn)}</span>${skjult(`: ${VURDERING[u.vurdering].navn.toLowerCase()}`)}</a></li>`).join('')}</ul>` : ''}
${faq.length ? faqHtml(faq) : ''}
${andre.length ? `<h2>Andre job</h2><ul class="jobliste spalter">${andre.map((x) => `<li><a href="${URL.fag(x)}">${prik(x.vurdering)}<span>${esc(stort(x.titel))}</span>${skjult(`: ${VURDERING[x.vurdering].navn.toLowerCase()}`)}</a></li>`).join('')}</ul>` : ''}
<p>${f.vurdering !== 'lav' ? `<a href="${URL.jobIkkeAI}">Se sikrere fag med noget af det samme</a><br>` : ''}<a href="${URL.fagOversigt}">Se alle job</a></p>
${aendringsLog(f)}
${sidstOpdateret(opd, false)}
${forkertLink(f.titel)}
</div>
${DEL_SCRIPT}`,
  });
}

// De gamle fagsider (/vil-ai-overtage/<slug>/) sender videre til de nye jobsider. GitHub Pages kan ikke lave rigtige
// 301-omdirigeringer; en øjeblikkelig meta refresh med canonical læses af Google som en permanent flytning.
// Brug ikke noindex her, så taber den nye side de gamle siders placering i søgeresultaterne.
const GAMLE_FAGSIDER = ['advokater', 'bogholdere', 'chauffoerer', 'grafikere', 'haandvaerkere', 'journalister', 'jurister', 'kundeservice', 'laerere', 'marketing', 'oversaettere', 'programmoerer', 'psykologer', 'paedagoger', 'revisorer', 'sygeplejersker', 'saelgere'];
for (const f of GAMLE_FAGSIDER.map((id) => jobById.get(id))) {
  const til = site.url + URL.fag(f);
  const ud = `${DIST}/vil-ai-overtage/${f.id}/index.html`;
  mkdirSync(dirname(ud), { recursive: true });
  writeFileSync(ud, `<!doctype html><html lang="da"><head><meta charset="utf-8"><title>Tager AI job som ${esc(f.titel)}?</title><link rel="canonical" href="${til}"><meta http-equiv="refresh" content="0; url=${(site.basePath || '') + URL.fag(f)}"></head><body><p><a href="${(site.basePath || '') + URL.fag(f)}">Gå til Tager AI job som ${esc(f.titel)}?</a></p></body></html>\n`);
}

// Sidetitel på jobsiderne: et spørgsmål, som folk søger på. Sidens navn kommer kun med, hvis der er plads (ca. 60 tegn).
function jobTitel(f) {
  const spm = (f.faq || []).map((x) => x.q).find((q) => /^Vil AI erstatte /.test(q)) || `Kan AI overtage jobbet som ${f.titel}?`;
  const hel = `${spm} | Tager AI mit job?`;
  return hel.length <= 60 ? hel : spm;
}

// Uddannelsessider: /uddannelse/<id>/
const kildeLink = (k) => `<a href="${esc(k.url)}">${esc(k.kilde)}</a>`;
// "Tal for uddannelsen": de vigtigste tal i et kort som på jobsiderne. Forbehold og kilder kan foldes ud.
function uddTal(u) {
  const raekker = [], korte = [], om = [], kilder = new Set();
  const kilde = (k) => { kilder.add(esc(k.kilde.split(/[:,]/)[0])); return `Kilde: ${kildeLink(k)}.`; };
  const { dimittendledighed: led, efter_afgang: e, soegning_udvikling: soeg } = u;
  if (led) {
    raekker.push(talRaekke('Ledighed blandt nyuddannede', `1 til 2 år efter endt uddannelse, målt ${esc(led.aar)}`, `${tal(led.procent, 0)} %`));
    if (led.note) korte.push(esc(led.note).replace(/^Tallet er for/, 'Ledigheden er for'));
    om.push(`<strong>Ledighed:</strong> Gennemsnit for 4 til 7 kvartaler efter endt uddannelse, målt ${esc(led.aar)}. ${kilde(led)}`);
  }
  // Nyuddannede 21 måneder efter afgang (OVGARB10). Gælder hele fagområdet, så det står på siden.
  if (e) {
    raekker.push(talRaekke('Nyuddannede i job', `21 måneder efter. ${e.i_uddannelse} % var i gang med en ny uddannelse, ${e.ledige} % var ledige`, `${e.i_job} %`));
    korte.push('Tallet for nyuddannede gælder en større gruppe af uddannelser, ikke kun denne.');
    om.push(`<strong>Nyuddannede:</strong> 21 måneder efter var ${e.i_job} % i job, ${e.i_uddannelse} % var i gang med en ny uddannelse, og ${e.ledige} % var ledige. Det gælder dem, der blev færdige i ${esc(e.aar)}, i hele gruppen “${esc(e.gruppe)}” med ${tal(e.antal, 0)} nyuddannede. ${kilde(e)}`);
  }
  if (!led && !e) raekker.push(talRaekke('Ledighed blandt nyuddannede', '', TAL_SNART));
  const erhverv = u.type === 'erhvervsuddannelse';
  // Teksten skrives af hent-uddannelser.mjs. Passer den ikke til mønsteret, står den i stedet hel under kortets tal.
  const x = soeg?.tekst.match(/^([\d.]+) (?:søgte som 1\. prioritet|begyndte på uddannelsen) i (\d{4}) mod ([\d.]+) i (\d{4}) \(([^)]+)\)\.\s*(.*)$/);
  const navn = erhverv ? 'Begyndte på uddannelsen' : 'Søgte som 1. prioritet';
  if (x) raekker.push(talRaekke(navn, `i ${x[2]}, mod ${x[3]} i ${x[4]} (${x[5]})`, x[1]));
  else if (soeg) korte.push(esc(soeg.tekst));
  else raekker.push(talRaekke(navn, '', TAL_SNART));
  if (soeg) om.push(`<strong>${erhverv ? 'Nye elever' : 'Søgning'}:</strong> ${x?.[6] ? `${esc(x[6])} ` : ''}${kilde(soeg)}`);
  const kildeTekst = kilder.size ? `Kilde: ${[...kilder].join(' og ')}.` : '';
  return `<h2>Tal for uddannelsen</h2><div class="card tal-kort">
<dl>${raekker.join('')}</dl>
<p class="muted small">${[...korte, kildeTekst].filter(Boolean).join(' ')}</p>
${om.length ? mere('Om tallene', om.map((t) => `<p class="muted small">${t}</p>`).join('')) : ''}
</div>`;
}
const TAL_SNART = '<span class="muted tal-snart">Tal kommer snart</span>';
for (const u of uddannelser) {
  const led = u.dimittendledighed;
  side({
    url: URL.udd(u),
    jsonld: [kruemmer(['Dit fag', URL.fagOversigt], [u.navn, URL.udd(u)])],
    og: ogUdd(u),
    aktiv: URL.fagOversigt,
    title: `Er ${iSaetning(u.navn)} fremtidssikret med AI? | Tager AI mit job?`,
    description: `Hvad betyder AI for ${iSaetning(u.navn)}? ${led ? `Ledigheden blandt nyuddannede er ${tal(led.procent, 0)} %. ` : ''}Se jobbene, uddannelsen fører til, hvad AI vil ændre, og hvad der bliver hos mennesker.`,
    opdateret: uddData.opdateret,
    egenDato: true,
    body: `<div class="prose">
<h1>Er ${esc(iSaetning(u.navn))} fremtidssikret med AI?</h1>
${topLinje(`${URL.fagOversigt}?vis=uddannelser`, 'Tilbage til uddannelserne')}
${vurderingBoks(u.vurdering, 'Retning lige nu: ', `${UDD_TEKST[u.vurdering]}${u.godt_raad ? `</p><p class="vurdering-raad"><strong class="kort-svar">Godt råd:</strong> ${esc(u.godt_raad)}` : ''}`, `Retningen er et gennemsnit af jobbene, som uddannelsen fører til, og bygger på, hvad AI kan i dag. <a href="${URL.fagOversigt}#saadan-vurderer-vi">Sådan vurderer vi</a>`)}
<h2>Fører typisk til</h2>
<ul class="jobliste spalter">${u.job.map((j) => `<li><a href="${URL.fag(j)}">${prik(j.vurdering)}<span>${esc(stort(j.titel))}</span>${skjult(`: ${VURDERING[j.vurdering].navn.toLowerCase()}`)}</a></li>`).join('')}</ul>
<h2>Hvad betyder AI for arbejdet?</h2>
${liste('Det vil AI ændre', u.ai_vil_aendre, 'h3')}
${liste('Det bliver hos mennesker', u.bliver_hos_mennesker, 'h3')}
${uddTal(u)}
${aendringsLog(u)}
${sidstOpdateret(uddData.opdateret, false)}
${forkertLink(iSaetning(u.navn))}
</div>
${DEL_SCRIPT}`,
  });
}

// "Dit fag": oversigt med søgning og to visninger (job og uddannelser).
{
  const linje = (href, navn, v, soeg) => `<li data-soeg="${esc(soegNorm(soeg))}"><a href="${href}">${prik(v)}<span>${esc(stort(navn))}</span>${skjult(`: ${VURDERING[v].navn.toLowerCase()}`)}</a></li>`;
  const gruppe = (titel, items) => `<details><summary>${esc(titel)} <span class="antal">${items.length}</span></summary><ul class="jobliste spalter">${items.join('')}</ul></details>`;
  const forklaring = `<ul class="zoner risiko-forklaring" aria-label="Forklaring på prikkerne">${Object.keys(VURDERING).map((v) => `<li>${prik(v)}${VURDERING[v].navn}</li>`).join('')}</ul>`;
  const soegefelt = (id, label, eks) => `<div class="soeg-felt"><label for="${id}" class="sr-only">${label}</label><input class="soeg" type="search" id="${id}" placeholder="${eks}" autocomplete="off" data-soeg-felt></div>`;
  const jobGrupper = JOB_GRUPPER.map((g) => gruppe(g, fag.filter((f) => f.gruppe === g).map((f) => linje(URL.fag(f), f.titel, f.vurdering, [f.titel, ...(f.andre_navne || [])].join(' | '))))).join('\n');
  const uddGrupper = [['videregående', 'Videregående uddannelser'], ['erhvervsuddannelse', 'Erhvervsuddannelser']]
    .map(([type, titel]) => gruppe(titel, uddannelser.filter((u) => u.type === type).map((u) => linje(URL.udd(u), u.navn, u.vurdering, u.navn)))).join('\n');
  side({
    url: URL.fagOversigt,
    title: 'Hvilke job kan AI erstatte?',
    description: `Hvilke job kan AI erstatte, og hvilke er sikre? Kort og ærligt svar for ${fag.length} job og ${uddannelser.length} uddannelser.`,
    opdateret: dataDato.slice(0, 10),
    body: `<h1>Hvilke job kan<br class="kun-mobil"> AI erstatte?</h1>
<p class="lede">Kunstig intelligens kan overtage nogle opgaver i næsten alle job, men meget få job forsvinder helt. Find dit job eller en uddannelse herunder.</p>
<nav class="skift" aria-label="Vis job eller uddannelser"><a href="${URL.fagOversigt}?vis=job" data-vis="job" aria-current="true">Job</a><a href="${URL.fagOversigt}?vis=uddannelser" data-vis="uddannelser">Uddannelser</a></nav>
<section class="visning" data-visning="job" aria-label="Job">
${soegefelt('soeg-job', 'Søg efter et job', 'Søg efter dit job, fx sygeplejerske')}
${forklaring}
<div class="faq grupper">
${jobGrupper}
</div>
<p class="ingen muted" hidden>Vi har ikke det job endnu. Prøv et andet ord, eller se gruppen, der ligner mest.</p>
<h2 id="mest-beroert">Job, hvor AI kan klare flest opgaver</h2>
<p>Af de ${fag.length} job på siden er det disse ${fag.filter((f) => f.vurdering === 'høj').length}, hvor AI allerede kan klare mange af de daglige opgaver. Det betyder ikke, at jobbene forsvinder, og listen er ikke en spådom. Den viser, hvor arbejdet ændrer sig mest.</p>
<ul class="jobliste spalter">${fag.filter((f) => f.vurdering === 'høj').map((x) => `<li><a href="${URL.fag(x)}">${prik(x.vurdering)}<span>${esc(stort(x.titel))}</span>${skjult(`: ${VURDERING[x.vurdering].navn.toLowerCase()}`)}</a></li>`).join('')}</ul>
<p class="muted small">Det modsatte: <a href="${URL.jobIkkeAI}">Job AI ikke kan overtage</a>.</p>
<h2 id="saadan-vurderer-vi">Sådan vurderer vi</h2>
<p>Mærket følger FN's arbejdsorganisation ILO. ILO har vurderet, hvor meget generativ AI kan udføre af hver opgave i 427 fag, og har delt fagene i grupper ud fra opgavernes gennemsnit og spredning (<a href="https://doi.org/10.54394/HETP0387">Gmyrek m.fl. 2025</a>, tabel 5). Vi bruger ILO's grupper sådan:</p>
<ul>
<li><strong>Lav risiko:</strong> fag, ILO kalder ikke eller kun lidt udsat. AI kan kun klare en lille del af opgaverne.</li>
<li><strong>Middel risiko:</strong> ILO's grad 1 og 2. AI kan klare en del af opgaverne, men kernen i jobbet kræver mennesker.</li>
<li><strong>Høj risiko:</strong> ILO's grad 3 og 4, hvor opgaverne i snit ligger på 0,50 eller mere. AI kan allerede klare mange af opgaverne. Der kan blive brug for færre, og arbejdet ændrer sig meget.</li>
</ul>
<p>Hvert job er koblet til det fag i ILO's fagliste, der passer bedst, og jobsiden viser alle fagets opgaver. Tallene viser, hvad AI teknisk kan udføre, ikke om jobbet forsvinder. AI udvikler sig hurtigt, og det kan ikke udelukkes, at AI og robotter en dag kan overtage mere, også i job med lav risiko i dag. Ændringer står i <a href="${URL.metode}#aendringslog">ændringsloggen</a> med dato og begrundelse.</p>
<p>Teksterne på jobsiderne, fx hvad du kan gøre nu, er skrevet med AI-værktøjet Claude Code. Kim er ikke ekspert i de enkelte fag, og teksterne er ikke tjekket af folk fra fagene. Arbejder du selv i et af fagene, hører vi gerne, hvis noget ikke passer. <a href="${URL.metode}#ai-bag-siden">Læs mere om AI bag siden</a>.</p>
<p class="muted small" style="margin-top:28px">Mangler dit job? Vi tilføjer løbende flere.</p>
</section>
<section class="visning" data-visning="uddannelser" aria-label="Uddannelser">
<p class="udd-intro">Ingen ved præcis, hvordan arbejdsmarkedet ser ud, når dit barn er færdiguddannet. Her viser vi retningen lige nu, bygget på de job uddannelserne fører til. Vi opdaterer hvert år i juli, når de nye ansøgertal kommer.</p>
${soegefelt('soeg-udd', 'Søg efter en uddannelse', 'Søg efter en uddannelse, fx tømrer')}
${forklaring}
<div class="faq grupper">
${uddGrupper}
</div>
<p class="ingen muted" hidden>Vi har ikke den uddannelse endnu. Prøv et andet ord.</p>
<h2>Sådan gør vi</h2>
<p>Prikken ved hver uddannelse er gennemsnittet af vurderingerne for de job, uddannelsen typisk fører til. Den sættes ikke i hånden.</p>
<p>Videregående uddannelser er de 25 mest søgte i 2026 målt på førsteprioritetsansøgere (<a href="https://ufsn.dk/media/0eajv3ky/notat-5-juli-2026.pdf">Uddannelses- og Forskningsstyrelsen</a>). Erhvervsuddannelser er de 10, flest begyndte på i 2025 (<a href="https://www.statistikbanken.dk/UDDAKT35">Danmarks Statistik</a>), fordi der ikke findes offentlige søgetal for hver erhvervsuddannelse. Ledighed for nyuddannede kommer fra <a href="https://ufsn.dk/statistik/uddannelseszoom/">Uddannelseszoom</a>. For erhvervsuddannelserne og International Business viser vi i stedet, hvor de nyuddannede er 21 måneder efter afgang, for hele fagområdet (<a href="https://www.statistikbanken.dk/OVGARB10">Danmarks Statistik, OVGARB10</a>).</p>
</section>
<script>(function(){
function norm(s){return s.toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/\\s+/g,' ').trim()}
var visninger=document.querySelectorAll('[data-visning]'),knapper=document.querySelectorAll('[data-vis]');
visninger.forEach(function(v){
  var felt=v.querySelector('[data-soeg-felt]'),grupper=v.querySelectorAll('details'),ingen=v.querySelector('.ingen');
  felt.addEventListener('input',function(){
    var q=norm(felt.value),alle=0;
    grupper.forEach(function(g){var n=0;g.querySelectorAll('li').forEach(function(li){var ok=!q||li.getAttribute('data-soeg').indexOf(q)>-1;li.hidden=!ok;if(ok)n++});g.hidden=!!q&&!n;g.open=!!q&&n>0;alle+=n});
    ingen.hidden=!q||alle>0;
  });
});
function vis(navn,gem){
  visninger.forEach(function(v){v.hidden=v.getAttribute('data-visning')!==navn});
  knapper.forEach(function(k){if(k.getAttribute('data-vis')===navn)k.setAttribute('aria-current','true');else k.removeAttribute('aria-current')});
  if(gem&&history.replaceState)history.replaceState(null,'',location.pathname+'?vis='+navn);
}
knapper.forEach(function(k){k.addEventListener('click',function(e){e.preventDefault();vis(k.getAttribute('data-vis'),true)})});
vis(/[?&]vis=uddannelser/.test(location.search)?'uddannelser':'job',false);
var q=new URLSearchParams(location.search).get('q');
if(q){var felt=document.querySelector('[data-visning=job] [data-soeg-felt]');felt.value=q;felt.dispatchEvent(new Event('input'))}
})()</script>`,
  });
}

// Faste sider
// Guide: AI til jobansøgning
side({
  url: URL.ansoegning, title: ansoegning.title, description: ansoegning.description, opdateret: ansoegning.opdateret, aktiv: URL.guides,
  jsonld: [kruemmer(['Guides', URL.guides], ['Ansøgning med AI', URL.ansoegning]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ansoegning.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }],
  body: `<div class="prose"><h1>${esc(ansoegning.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(ansoegning.kortSvar)}</p>
${ansoegning.body}
${faqHtml(ansoegning.faq.slice(1))}
<p style="margin-top:32px"><a href="${URL.guides}">Se alle guides</a></p></div>`,
});

// Guides: oversigt, jobsamtale og årets ekspertopsamling
{
  const kort = (href, ikonNavn, titel, tekst) => `<li><a class="med-ikon" href="${href}">${ikon(ikonNavn)}<span>${titel}<small>${tekst}</small></span></a></li>`;
  side({
    url: URL.guides, title: guidesOversigt.title, description: guidesOversigt.description, opdateret: guidesOversigt.opdateret,
    body: `<h1>${esc(guidesOversigt.h1)}</h1>
<p class="lede">${esc(guidesOversigt.lede)}</p>
<h2>Kom i gang med AI</h2>
<ul class="links">
${kort(URL.laerAI, 'laer', 'Lær at bruge AI', 'Fem trin og gode første opgaver')}
${kort(URL.ansoegning, 'pen', 'Ansøgning med AI', 'Fem trin og en prompt')}
${kort(URL.jobsamtale, 'fag', 'Jobsamtale med AI', 'Øv spørgsmål og få feedback')}
</ul>
<h2>Hvad ved vi?</h2>
<ul class="links">
${kort(URL.kanAI, 'fag', 'Hvad kan AI nu?', 'Seks eksempler, og hvad de betyder for dit job')}
${kort(URL.eksperter, 'avis', 'Hvad siger eksperterne?', 'Citater fra 2026 og tallene')}
${kort(URL.nationalbanken, 'graf', 'Virksomheder med AI ansætter færre', 'Nationalbankens analyse kort fortalt')}
</ul>
<h2>Til undervisere og vejledere</h2>
<ul class="links">
${kort(URL.vejledning, 'samtale', 'Undervisning og vejledning', 'Forløb og spørgsmål til samtalen')}
${kort(URL.metode, 'maaler', 'Metoden bag tallene', 'Kilder og forbehold')}
</ul>`,
  });

  side({
    url: URL.nationalbanken, aktiv: URL.guides, title: nationalbanken.title, description: nationalbanken.description, opdateret: nationalbanken.opdateret,
    jsonld: [kruemmer(['Guides', URL.guides], ['Virksomheder med AI ansætter færre', URL.nationalbanken]),
      { '@context': 'https://schema.org', '@type': 'Article', headline: nationalbanken.h1, inLanguage: 'da', dateModified: nationalbanken.opdateret, author: { '@type': 'Person', name: 'Kim Høyberg' }, isBasedOn: nationalbanken.kilde.url }],
    body: `<div class="prose"><h1>${esc(nationalbanken.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(nationalbanken.kortSvar)}</p>
${nationalbanken.body}
<p class="muted small">Kilde: <a href="${esc(nationalbanken.kilde.url)}">${esc(nationalbanken.kilde.navn)}</a></p>
<p style="margin-top:32px"><a href="${URL.guides}">Se alle guides</a></p></div>`,
  });

  const kanAIFag = (id) => {
    const f = jobById.get(id);
    if (!f) throw new Error(`Ukendt job i guiden "${kanAI.h1}": ${id}`);
    return `<a href="${URL.fag(f)}">${esc(f.titel)}</a>`;
  };
  side({
    url: URL.kanAI, aktiv: URL.guides, title: kanAI.title, description: kanAI.description, opdateret: kanAI.opdateret,
    jsonld: [kruemmer(['Guides', URL.guides], ['Hvad kan AI nu?', URL.kanAI]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: kanAI.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }],
    body: `<div class="prose"><h1>${esc(kanAI.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(kanAI.kortSvar)}</p>
${kanAI.intro}
<ol class="hop">${kanAI.eksempler.map((x) => `<li><a href="#${x.id}">${esc(x.titel.replace(/^\d+\. /, ''))}</a></li>`).join('')}</ol>
<p class="muted small">${esc(kanAI.friskhed)}</p>
${kanAI.betydning}
${kanAI.eksempler.map((x) => `<h2 id="${x.id}">${esc(x.titel)}</h2>
${x.tekst.map((t) => `<p>${esc(t)}</p>`).join('\n')}
<p><strong>Forbehold:</strong> ${esc(x.mangler)}</p>
<p><strong>Job, det rører ved:</strong> ${x.fag.map(kanAIFag).join(', ')}</p>
<p class="muted small">${x.kilder.length > 1 ? 'Kilder' : 'Kilde'}: ${x.kilder.map((k) => `<a href="${esc(k.url)}">${esc(k.navn)}</a>`).join(', ')}.</p>`).join('\n')}
${faqHtml(kanAI.faq)}
<p style="margin-top:32px"><a href="${URL.guides}">Se alle guides</a></p></div>`,
  });

  side({
    url: URL.vejledning, aktiv: URL.guides, title: vejledning.title, description: vejledning.description, opdateret: vejledning.opdateret,
    jsonld: [kruemmer(['Guides', URL.guides], ['Undervisning og vejledning', URL.vejledning]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: vejledning.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }],
    body: `<div class="prose"><h1>${esc(vejledning.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(vejledning.kortSvar)}</p>
${vejledning.body}
${faqHtml(vejledning.faq)}
<p style="margin-top:32px"><a href="${URL.guides}">Se alle guides</a></p></div>`,
  });

  side({
    url: URL.jobsamtale, aktiv: URL.guides, title: jobsamtale.title, description: jobsamtale.description, opdateret: jobsamtale.opdateret,
    jsonld: [kruemmer(['Guides', URL.guides], ['Jobsamtale med AI', URL.jobsamtale]), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: jobsamtale.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }],
    body: `<div class="prose"><h1>${esc(jobsamtale.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(jobsamtale.kortSvar)}</p>
${jobsamtale.body}
${faqHtml(jobsamtale.faq)}
<p style="margin-top:32px"><a href="${URL.ansoegning}">Skriv ansøgningen med AI</a> · <a href="${URL.guides}">Se alle guides</a></p></div>`,
  });

  const e = eksperter2026;
  const GRUPPER = [['tech', 'Tech-direktørerne'], ['forskning', 'Forskere og internationale organisationer'], ['danmark', 'Danske stemmer']];
  const grupper = GRUPPER.filter(([g]) => e.citater.some((c) => c.gruppe === g));
  const datoKort = (d) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? datoTekst(d) : d);
  const citatHtml = (c) => `<figure class="citat">
<blockquote><p>”${esc(c.citat)}”</p></blockquote>
${c.original ? `<details class="citat-original"><summary>Originalt citat</summary><p lang="en">”${esc(c.original)}”</p></details>` : ''}
<figcaption><strong>${esc(c.navn)}</strong>, ${esc(c.rolle)} · <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.kilde)}<span class="sr-only"> (åbner i nyt vindue)</span></a>${c.interesse ? `<span class="citat-interesse">${esc(c.interesse)}</span>` : ''}</figcaption>
</figure>`;
  const temp = baro ? `<p>Lige nu står jobtemperaturen på <strong>${esc(baro.niveau.toLowerCase())}</strong>. <a href="/">Se den på forsiden</a>.</p>` : '';
  side({
    url: URL.eksperter, aktiv: URL.guides, title: e.title, description: e.description, opdateret: e.opdateret,
    jsonld: [kruemmer(['Guides', URL.guides], ['Eksperterne om AI og job 2026', URL.eksperter])],
    body: `<div class="prose"><h1>${esc(e.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(e.kortSvar)}</p>
<p>Først kan du se, hvad tallene viser i Danmark. Derefter kommer nogle af de vigtigste udtalelser fra 2026:</p>
<ul class="hop">${grupper.map(([g, titel]) => `<li><a href="#${g}">${titel}</a></li>`).join('')}</ul>
<h2>Hvad viser tallene?</h2>
${e.tal}
${temp}
<div class="notice"><strong>Husk, når du læser citaterne:</strong> ${esc(e.forbehold)}</div>
${grupper.map(([g, titel]) => `<h2 id="${g}">${titel}</h2>${e.citater.filter((c) => c.gruppe === g).map(citatHtml).join('\n')}`).join('\n')}
<p class="muted small" style="margin-top:28px">Citaterne er gengivet ordret med link til kilden. Engelske citater er oversat af os; originalen kan foldes ud under hvert citat. Mangler der en vigtig stemme? <a href="mailto:${esc(om.afsender.kontakt)}">Skriv til os</a>.</p>
<p><a href="${URL.guides}">Se alle guides</a></p></div>`,
  });
}

// Om siden
{
  const a = om.afsender;
  const bag = a.navn || a.tekst
    ? `<h2>Hvem står bag?</h2>${a.tekst ? `<p>${a.tekst}</p>` : ''}` : '';
  const kontakt = a.kontakt
    ? `<h2>Kontakt</h2><p>Har du rettelser, idéer eller spørgsmål? Skriv til <a href="mailto:${esc(a.kontakt)}">${esc(a.kontakt)}</a>.</p>` : '';
  side({
    url: URL.om, title: om.title, description: om.description, opdateret: om.opdateret,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: om.h1, url: site.url + URL.om, inLanguage: 'da' }],
    body: `<div class="prose"><h1>${esc(om.h1)}</h1><p class="lede">${om.lede}</p>${bag}${om.body}${kontakt}<p style="margin-top:32px"><a href="/">Se jobtemperaturen</a></p></div>`,
  });
}

// "Sikre job": de tre kendetegn, alle job med lav risiko (bygges ud fra data/jobs.json) og skift til et sikrere fag.
{
  const s = jobIkkeAI;
  const sikre = fag.filter((f) => f.vurdering === 'lav');
  const grupper = JOB_GRUPPER.map((g) => [g, sikre.filter((f) => f.gruppe === g)]).filter(([, l]) => l.length)
    .sort((a, b) => b[1].length - a[1].length)
    .map(([g, l]) => `<details><summary>${esc(g)} <span class="antal">${l.length}</span></summary><ul class="jobliste sikker-liste">${l.map((f) => `<li><a href="${URL.fag(f)}"><span>${esc(stort(f.titel))}</span></a>${maerker(f)}</li>`).join('')}</ul></details>`).join('\n');
  const skiftKort = skift.map((x) => `<div class="card skift-kort">
<p class="skift-fra-til">Fra <a href="${URL.fag(x.fraJob)}">${esc(x.fraJob.titel)}</a> → til <a href="${URL.fag(x.tilJob)}">${esc(x.tilJob.titel)}</a></p>
<p>${esc(x.vej)}</p>
${x.udd ? `<p class="small skift-links"><a href="${URL.udd(x.udd)}">Om uddannelsen: ${esc(x.udd.navn)}</a></p>` : x.kilde ? `<p class="small skift-links"><a href="${esc(x.kilde)}" target="_blank" rel="noopener">Læs mere på UddannelsesGuiden<span class="sr-only"> (åbner i nyt vindue)</span></a></p>` : ''}
</div>`);
  side({
    url: URL.jobIkkeAI, title: s.title, description: s.description, opdateret: s.opdateret,
    body: `<h1>${esc(s.h1)}</h1>
<p class="lede">${esc(s.lede)}</p>
<h2 id="liste">Job med lav risiko</h2>
<p>De ${sikre.length} job med grøn prik på <a href="${URL.fagOversigt}">Dit fag</a>. Åbn en gruppe for at se jobbene. Mærkerne viser, hvad der gør det enkelte job svært for AI.</p>
<div class="faq grupper">
${grupper}
</div>
<h2>Det har de sikre job til fælles</h2>
<div class="kendetegn">
${Object.values(KENDETEGN).map((k) => `<div class="card kendetegn-kort"><h3><span class="maerke">${k.navn}</span></h3><p>${esc(k.tekst)}</p></div>`).join('\n')}
</div>
<h2>Sikkert betyder ikke uændret</h2>
<p>${esc(s.sikkert)}</p>
<p><a href="${URL.laerAI}">Lær at bruge AI</a></p>
<h2>Vil du over i et sikrere fag?</h2>
<p>${esc(s.skiftIntro)}</p>
<div class="skift-liste">
${skiftKort.slice(0, 3).join('\n')}
</div>
${skiftKort.length > 3 ? mere(`Se ${skiftKort.length - 3} andre eksempler`, `<div class="skift-liste">${skiftKort.slice(3).join('\n')}</div>`) : ''}
<p class="small muted" style="margin-top:20px">Vejene er eksempler. Tal med en studievejleder eller din a-kasse om, hvad der passer til dig. Se alle job på <a href="${URL.fagOversigt}">Dit fag</a>.</p>
`,
  });
}

for (const s of [laerAI]) {
  side({ url: `/${s.slug}/`, aktiv: URL.guides, jsonld: [kruemmer(['Guides', URL.guides], [s.h1, `/${s.slug}/`])], title: s.title, description: s.description, opdateret: s.opdateret, body: `<div class="prose"><h1>${esc(s.h1)}</h1>${s.body}<p style="margin-top:32px"><a href="/">Se jobtemperaturen</a></p></div>` });
}

// Nyhedsside og årsarkiv
{
  const dato = (it) => it.date || it.firstSeen;
  const aarAf = (it) => new Date(dato(it)).toLocaleDateString('da-DK', { year: 'numeric', timeZone: 'Europe/Copenhagen' });
  const iMaaneder = (items) => {
    const maaneder = new Map();
    for (const it of samlHistorier(items)) {
      const k = new Date(dato(it)).toLocaleDateString('da-DK', { month: 'long', year: 'numeric', timeZone: 'Europe/Copenhagen' });
      if (!maaneder.has(k)) maaneder.set(k, []);
      maaneder.get(k).push(it);
    }
    return [...maaneder].map(([k, arr]) => `<h2>${k[0].toUpperCase() + k.slice(1)}</h2><ul class="news">${arr.map(nyhedLi).join('')}</ul>`).join('\n');
  };
  const alle = [...arkiv.items].sort((a, b) => Date.parse(dato(b)) - Date.parse(dato(a)));
  const aar = [...new Set(alle.map(aarAf))];
  const arkivLinks = (aktuelt) => aar.length
    ? `<p class="small" style="margin-top:32px"><strong>Arkiv:</strong> ${aar.map((a) => a === aktuelt ? `<span aria-current="page">${a}</span>` : `<a href="${URL.nyheder}${a}/">${a}</a>`).join(' · ')}</p>` : '';
  const kildeNote = `<p class="muted small" style="margin-top:32px">Kilder: ${[...new Set(nyhedCfg.kilder.map((k) => k.navn))].join(', ')}. Artiklerne udvælges automatisk: overskriften skal handle om AI, og overskrift eller manchet skal handle om job eller arbejde. Hos DR ser vi også på mellemoverskrifterne. Skriver flere medier om den samme historie, samler vi dem. Vi finder artiklerne i mediernes egne, offentlige RSS-feeds og viser kun overskrift, kilde, dato og link. Nogle gange skriver vi selv en kort linje om, hvad artiklen har med job at gøre. Læs hele artiklen hos mediet.</p>`;

  // Forsiden af nyhederne: alle artikler fra det seneste år.
  const etAar = Date.now() - 365 * 86_400_000;
  const items = alle.filter((i) => Date.parse(dato(i)) >= etAar);
  const nyhedStatus = status.kilder['Nyheder (RSS)'];
  side({
    url: URL.nyheder,
    title: 'Nyheder om AI og job i Danmark',
    description: 'De seneste danske nyheder om kunstig intelligens, arbejde og fyringer, samlet ét sted og opdateret flere gange i døgnet.',
    opdateret: (nyhedStatus?.senesteSucces || dataDato).slice(0, 10),
    body: `<h1>Nyheder om AI<br class="kun-mobil"> og job</h1>
<p class="lede">Artikler fra danske medier om AI, arbejde og fyringer. <br class="kun-desktop">Listen opdateres flere gange i døgnet.</p>
${overblikKort()}
<details class="forbehold"><summary>Når en virksomhed siger, at AI er grunden til fyringer</summary>
<p>Nogle virksomheder nævner AI, når de skærer ned. Det betyder ikke nødvendigvis, at AI er årsagen. Fyringer kan også skyldes økonomien, for mange ansættelser tidligere eller et ønske om at virke moderne over for investorer. Det kaldes nogle gange “AI-washing”.</p>
<p>Derfor tæller vi ikke fyringsannonceringer i jobtemperaturen. Vi ser i stedet på ledighed og ledige stillinger fra Danmarks Statistik, som dækker hele landet. Se også <a href="${URL.nationalbanken}">Virksomheder med AI ansætter færre</a>.</p>
</details>
${iMaaneder(items) || '<p class="muted">Der er ingen nyheder endnu.</p>'}
${arkivLinks(null)}
${kildeNote}`,
  });

  // Ét arkiv pr. år med alle artikler fra året.
  for (const a of aar) {
    const iAar = alle.filter((it) => aarAf(it) === a);
    side({
      url: `${URL.nyheder}${a}/`,
      aktiv: URL.nyheder,
      jsonld: [kruemmer(['Nyheder', URL.nyheder], [`${a}`, `${URL.nyheder}${a}/`])],
      title: `Nyheder om AI og job i ${a}`,
      description: `Alle ${iAar.length} danske nyheder om kunstig intelligens, arbejde og fyringer fra ${a}, samlet måned for måned.`,
      opdateret: dato(iAar[0]).slice(0, 10),
      body: `<h1>Nyheder om AI<br class="kun-mobil"> og job i ${a}</h1>
<p class="lede">${iAar.length} artikler fra danske medier om AI, arbejde og fyringer i ${a}. Den nyeste står øverst.</p>
${iMaaneder(iAar)}
${arkivLinks(a)}
<p><a href="${URL.nyheder}">Se de seneste nyheder</a></p>
${kildeNote}`,
    });
  }
}

// Metode
const fmt = (x, d = 1) => (x == null || !Number.isFinite(x) ? '–' : tal(x, d));
const zTekst = (z) => (z == null ? '–' : `${z > 0 ? '+' : z < 0 ? '−' : ''}${tal(Math.abs(z), 1)}`);

// Brede tabeller kan trækkes til siden på telefon, så selve siden ikke bliver for bred.
const bredTabel = (navn, tabel) => `<div class="bred-tabel" role="region" aria-label="${navn}" tabindex="0">${tabel}</div>`;
function metodeTabel() {
  if (!baro) return '';
  const rows = baro.komponenter.map((k) => {
    const per = k.fra ? `${periodeTekst(k.fra)} til ${periodeTekst(k.periode)}` : `3 måneder til ${periodeTekst(k.periode)}`;
    return `<tr><td>${k.navn}</td><td class="n">${k.vaegt} %</td><td>${pct(k.forskel, 1).replace('%', 'point')} (${per})</td><td>${pct(k.grundlag.snit, 1).replace('%', 'point')} ± ${fmt(k.grundlag.spredning)}</td><td class="n"><strong>${zTekst(k.z)}</strong></td></tr>`;
  }).join('');
  return bredTabel('Beregningen for den seneste måned', `<table><thead><tr><th>Indikator</th><th class="n">Vægt</th><th>Forskel nu</th><th>Normalt før ChatGPT</th><th class="n">Udsving</th></tr></thead><tbody>${rows}
<tr><td><strong>Jobtemperaturen</strong></td><td></td><td colspan="2">${esc(baro.niveau)}</td><td class="n"><strong>${zTekst(baro.z)}</strong></td></tr></tbody></table>`);
}

function gruppeTabel() {
  if (!baro?.grupper) return '';
  const udsatte = new Set(baro.grupper.udsatte.map((x) => x.kode)), lidt = new Set(baro.grupper.lidtUdsatte.map((x) => x.kode));
  const u = readJson('config/udsathed.json');
  const rows = baro.grupper.alle.map((a) => {
    const fagListe = u.akasser[a.kode].fag.map((f) => `${f.isco} ${esc(f.titel)} (${tal(u.ilo[f.isco].snit, 2)})`).join('<br>');
    const gruppe = udsatte.has(a.kode) ? '<strong>Meget udsat</strong>' : lidt.has(a.kode) ? '<strong>Lidt udsat</strong>' : 'Midt imellem (indgår ikke)';
    return `<tr><td>${esc(a.navn)}</td><td class="small">${fagListe}</td><td class="n">${tal(a.score, 2)}</td><td>${gruppe}</td></tr>`;
  }).join('');
  return bredTabel('A-kasserne og deres fag', `<table><thead><tr><th>A-kasse</th><th>Typiske fag (ISCO-08) og ILO-score</th><th class="n">Snit</th><th>Gruppe</th></tr></thead><tbody>${rows}</tbody></table>`);
}

function aiAfsnit() {
  const a = baro?.aiArbejde;
  if (!a) return '<p class="muted">Tallene for brug af AI er ikke hentet endnu.</p>';
  const eu = a.eu;
  const sidst = (o) => { const k = Object.keys(o ?? {}).sort().at(-1); return k ? [k, o[k]] : null; };
  const euV = eu && sidst(eu.virksomheder?.EU27_2020), dkV = eu && sidst(eu.virksomheder?.DK);
  const euA = eu && sidst(eu.arbejde?.EU27_2020), dkA = eu && sidst(eu.arbejde?.DK);
  return `<table><tbody>
<tr><td>Danskere, der bruger AI i forbindelse med arbejde (${a.brugerAiPaaArbejdet.aar})</td><td class="n"><strong>${fmt(a.brugerAiPaaArbejdet.vaerdi, 0)} %</strong></td></tr>
${a.virksomheder ? `<tr><td>Virksomheder med mindst 10 ansatte, der bruger AI (${a.virksomheder.aar})</td><td class="n">${fmt(a.virksomheder.vaerdi, 0)} %</td></tr>` : ''}
<tr><td>Tid, AI sparer brugerne (dansk undersøgelse)</td><td class="n">${tal(a.tidsbesparelse.lav, 1)}–${tal(a.tidsbesparelse.hoej, 0)} %</td></tr>
<tr><td><strong>AI laver altså ca. denne andel af alt arbejde</strong></td><td class="n"><strong>${tal(a.spaend.lav, 1)}–${tal(a.spaend.hoej, 1)} %</strong></td></tr>
</tbody></table>
${dkV && euV ? `<p class="small muted">Til sammenligning (Eurostat): ${fmt(dkV[1], 0)} % af danske virksomheder bruger AI mod ${fmt(euV[1], 0)} % i EU (${dkV[0]}).${dkA && euA ? ` ${fmt(dkA[1], 0)} % af danskerne har brugt generativ AI til arbejde mod ${fmt(euA[1], 0)} % i EU (${dkA[0]}).` : ''}</p>` : ''}`;
}

// Hvornår kom der sidst nye tal hos kilden? Danmarks Statistik oplyser det for hver tabel.
const KILDE_FIL = { AUF01: 'auf01', AUP01: 'aup01', AUP03: 'aup03', LSK14: 'stillinger' };
function nyeTalHosKilden(navn) {
  const kode = navn.match(/\(([A-Z0-9]+)\)$/)?.[1];
  const d = KILDE_FIL[kode] && readJson(`data/sources/${KILDE_FIL[kode]}.json`)?.opdateretHosKilden;
  return d ? datoTekst(d.slice(0, 10)) : '–';
}
function kildeStatus() {
  const rows = Object.entries(status.kilder).filter(([n]) => !n.startsWith('Beregning')).map(([navn, s]) =>
    `<tr><td>${esc(navn)}</td><td>${s.ok ? 'OK' : 'Fejl ved seneste forsøg'}</td><td>${nyeTalHosKilden(navn)}</td><td>${s.senesteSucces ? datoTekst(s.senesteSucces) : 'aldrig'}</td></tr>`).join('');
  return rows ? bredTabel('Datakilder', `<table><thead><tr><th>Kilde</th><th>Status</th><th>Nye tal hos kilden</th><th>Senest hentet</th></tr></thead><tbody>${rows}</tbody></table>`) : '';
}

const g = cfg.grundlag;
side({
  url: URL.metode,
  title: 'Sådan beregner vi jobtemperaturen: kilder, metode og forbehold',
  jsonld: [datasetLd(), jobDatasetLd()].filter(Boolean),
  description: 'Sådan beregner vi, hvor meget arbejde AI laver, og om AI koster job i Danmark: kilder, beregninger, valg og forbehold, i almindeligt sprog.',
  opdateret: dataDato.slice(0, 10),
  body: `<div class="prose">
<h1>Sådan beregner vi jobtemperaturen</h1>
<p class="lede">Forsiden viser to ting: hvor meget af arbejdet AI laver, og om AI koster job. Begge tal beregnes automatisk ud fra åbne data. Ingen sætter dem med hånden.</p>

<h2>Kort fortalt</h2>
<ul>
<li><strong>Hvor meget arbejde laver AI?</strong> Vi ganger andelen af danskere, der bruger AI på jobbet, med den tid, AI sparer dem. Det giver et skøn over, hvor stor en del af alt arbejde AI laver.</li>
<li><strong>Koster AI job? (jobtemperaturen)</strong> Vi ser, om ledigheden udvikler sig dårligere i fag, som ifølge FN's arbejdsorganisation (ILO) er meget udsat for AI, end i fag, der er lidt udsat. Vi sammenligner med, hvordan det plejede at være før ChatGPT. Kun det, der er usædvanligt i forhold til før, tæller.</li>
</ul>

<h2>På denne side</h2>
<ul class="hop">
<li><a href="#arbejde">Hvor meget arbejde laver AI?</a></li>
<li><a href="#jobtemperaturen">Koster AI job? (jobtemperaturen)</a></li>
<li><a href="#ikke-vise">Det kan tallene ikke vise</a></li>
<li><a href="#forbehold">Forbehold</a></li>
<li><a href="#opgaver">Opgavelisterne</a></li>
<li><a href="#ai-bag-siden">AI bag siden</a></li>
<li><a href="#datakilder">Opdatering og datakilder</a></li>
<li><a href="#citer">Sådan citerer du tallene</a></li>
<li><a href="#aendringslog">Ændringslog for vurderingerne</a></li>
</ul>

<h2 id="arbejde">Hvor meget arbejde laver AI?</h2>
${aiAfsnit()}
<p>Andelen af danskere, der bruger AI i forbindelse med arbejde, kommer fra Danmarks Statistik (tabel <a href="https://www.statistikbanken.dk/KV2AI2">KV2AI2</a>). Tidsbesparelsen kommer fra en dansk undersøgelse af 25.000 ansatte i 11 udsatte fag: Brugerne sparede i gennemsnit 2,8 % af arbejdstiden og op til ca. 7 %, hvor arbejdspladsen opfordrede til at bruge AI (<a href="https://www.nber.org/papers/w33777">Humlum &amp; Vestergaard, NBER-arbejdspapir, første version 2025</a>). Den opdaterede version fra 2026 finder fortsat ingen forskel i løn og arbejdstimer for dem, der bruger AI (<a href="https://www.rfberlin.com/research-insights/still-waters-rapid-currents/">RFBerlin, juli 2026</a>). Virksomhedernes brug kommer fra Danmarks Statistik (<a href="https://www.statistikbanken.dk/ITAV28">ITAV28</a>) og Eurostat. Tallene opdateres én gang om året.</p>
<p>Skønnet er groft. Andelen af brugere gælder hele befolkningen, ikke kun dem i job, og tidsbesparelsen er målt i udvalgte fag. Men selv hvis vi tager fejl med en faktor to, laver AI stadig kun en lille del af arbejdet.</p>

<h2 id="jobtemperaturen">Koster AI job? (jobtemperaturen)</h2>
<h3>1. Hvilke fag er udsat for AI?</h3>
<p>Vi bruger ILO's forskningsbaserede indeks for, hvor meget generativ AI kan påvirke opgaverne i hvert fag (<a href="https://doi.org/10.54394/HETP0387">Gmyrek m.fl., 2025</a>, CC BY 4.0). Indekset giver hvert fag en score fra 0 til 1.</p>
<p>Danske ledighedstal findes pr. a-kasse, ikke pr. fag. Derfor har vi koblet hver a-kasse til de 1–6 fag, de fleste medlemmer typisk har, og taget gennemsnittet af fagenes score. Den tredjedel af a-kasserne med højest score er “meget udsat”, og den tredjedel med lavest er “lidt udsat”. A-kasserne i midten indgår ikke.</p>
<details class="forbehold"><summary>Se a-kasserne og deres fag</summary>
${gruppeTabel()}
</details>
<p class="small muted">Tværfaglige a-kasser (fx ASE, Krifa, Det Faglige Hus, Frie, Min A-kasse og A&amp;Til) indgår ikke, fordi deres medlemmer kommer fra mange forskellige fag. Koblingen mellem a-kasser og fag er vores eget skøn og den mest usikre del af metoden.</p>

<h3>2. Tre indikatorer</h3>
<ul>
<li><strong>Ledighed i alt (${cfg.vaegte.ledighed} %):</strong> Hvor meget ledigheden i procent har ændret sig på et år i de udsatte a-kasser minus ændringen i de lidt udsatte. Gennemsnit af 3 måneder. Kilde: Danmarks Statistik, <a href="https://www.statistikbanken.dk/AUP03">AUP03</a> og <a href="https://www.statistikbanken.dk/AUF01">AUF01</a>.</li>
<li><strong>Unge 25–29 år (${cfg.vaegte.unge} %):</strong> Det samme for medlemmer på 25–29 år. Mange er nyuddannede, og de mærker ofte ændringer først. Der findes ingen åbne månedstal for nyuddannede pr. fag, så aldersgruppen er det nærmeste.</li>
<li><strong>Ledige stillinger (${cfg.vaegte.stillinger} %):</strong> Ændringen i ledige stillinger over 4 kvartaler i brancher med mange udsatte fag (${esc(Object.values(cfg.stillinger.udsatte).join(', '))}) mod brancher med få (${esc(Object.values(cfg.stillinger.lidtUdsatte).join(', '))}). Kilde: Danmarks Statistik, <a href="https://www.statistikbanken.dk/${cfg.stillinger.tabel}">${cfg.stillinger.tabel}</a>.</li>
</ul>
<p>Nyheder tæller ikke med. De vises på forsiden, men omtale er ikke det samme som virkelighed.</p>

<h3>3. Sammenligning med tiden før ChatGPT</h3>
<p>Forskellen mellem udsatte og lidt udsatte fag svingede også før AI. Derfor måler vi, hvad der var normalt fra ${periodeTekst(g.fra)} til ${periodeTekst(g.til)} (ChatGPT kom i november 2022). Coronamånederne fra ${periodeTekst(g.udeladFra)} til ${periodeTekst(g.udeladTil)} er udeladt, fordi de var helt ekstraordinære. For ledige stillinger bruger vi ${periodeTekst(cfg.stillingerGrundlag.fra)}–${periodeTekst(cfg.stillingerGrundlag.til)}.</p>
<p>Ledighedstallene pr. a-kasse findes kun fra 2017, så vi kan ikke gå længere tilbage end 2018. Det er en kort periode, og det gør målingen mere usikker.</p>
<p>For hver indikator beregner vi, hvor mange “normale udsving” den nuværende forskel ligger fra gennemsnittet før ChatGPT. Et normalt udsving er den typiske afvigelse i perioden før (standardafvigelsen). Indikatorerne lægges sammen med vægtene ovenfor.</p>

<h3>4. Niveauerne</h3>
<table><tbody>
${cfg.niveauer.map((n, i, arr) => {
  const fra = i === 0 ? null : arr[i - 1].til;
  const spaend = fra == null ? `under ${zTekst(n.til)}` : n.til == null ? `over ${zTekst(fra)}` : `${zTekst(fra)} til ${zTekst(n.til)}`;
  return `<tr><td><strong>${n.navn}</strong></td><td class="n">${spaend}</td><td>${esc(betydning[n.navn]?.generel ?? '')}</td></tr>`;
}).join('')}
</tbody></table>
<p class="small muted">Tallene i midten er normale udsving. Omkring 2 ud af 3 måneder før ChatGPT lå inden for “normal”.</p>

<h3>5. Tallene lige nu</h3>
<details class="forbehold"><summary>Se beregningen for den seneste måned</summary>
${metodeTabel()}
</details>

<h2 id="ikke-vise">Det kan tallene ikke vise</h2>
<ul>
<li><strong>Om AI er årsagen.</strong> Vi kan se, om det går usædvanligt dårligt for de udsatte fag, men ikke hvorfor. Fx kan færre offentlige ansættelser, renten eller en svag økonomi ramme kontor- og akademikerfag mere end andre.</li>
<li><strong>Hvad der sker i det enkelte fag eller på den enkelte arbejdsplads.</strong> En a-kasse rummer mange forskellige job.</li>
<li><strong>Job, der ændrer sig uden at forsvinde.</strong> Mange får nye opgaver i stedet for at blive ledige. Det kan ledighedstal ikke se.</li>
<li><strong>Hvad der sker i fremtiden.</strong> Tallene viser udviklingen indtil nu.</li>
</ul>

<h2 id="forbehold">Forbehold</h2>
<ul>
<li>Koblingen mellem a-kasser og fag er et skøn. ILO's indeks er lavet for hele verden og passer ikke nødvendigvis præcist på danske job.</li>
<li>Perioden før ChatGPT er kort (fra 2018), så det “normale” er usikkert bestemt.</li>
<li>Tallene fra Danmarks Statistik er foreløbige og kan blive justeret. Ledige stillinger bygger på en stikprøve.</li>
<li>Skønnet over, hvor meget arbejde AI laver, bygger på én dansk undersøgelse og på årlige tal for brug af AI.</li>
</ul>

<h2 id="opgaver">Opgavelisterne</h2>
<p>Hver jobside viser jobbets opgaver, og hvor meget generativ AI kan udføre af hver af dem. Opgaverne og tallene kommer fra FN's arbejdsorganisation ILO, som i 2025 har vurderet 3.265 opgaver i 427 fag efter den internationale fagliste ISCO-08 (<a href="${ILO_DOI}">Gmyrek m.fl. 2025, ILO Working Paper 140</a>). Hvert job på siden er koblet til det fag i ISCO-08, der passer bedst. Nogle danske job dækker mere, end faget gør, og nogle af ILO's opgaver findes ikke i alle job i Danmark. Vi viser alle fagets opgaver, så vi ikke selv vælger, hvad der kommer med.</p>
<p>ILO's tal er også lavet med hjælp fra AI. ILO har spurgt 1.640 ansatte i Polen og en gruppe eksperter, hvor meget AI kan udføre af en lang række opgaver. Ud fra det har to AI-modeller givet hver opgave i ISCO-08 en score, og eksperter har rettet en lille del af dem. Tallene viser, hvad AI teknisk kan udføre, ikke om job forsvinder. Til gengæld er metoden offentlig og ens for alle fag, og tallene er ikke vores eget skøn.</p>
<p class="muted small">Data: <a href="${ILO_DATA}">ILO's opgavescores</a>, © ILO, CC BY 4.0. Tallene er gengivet uændret og afrundet til to decimaler. ${ILO_BEARBEJDNING}</p>

<h2 id="ai-bag-siden">AI bag siden</h2>
<p>Siden er lavet med AI-værktøjet Claude Code fra Anthropic. Det gælder koden, den automatiske hentning af data, koblingen af job til ILO's fag, oversættelsen af ILO's opgaver og teksterne. Kim har gennemgået siden og står inde for beregningerne og for, hvordan tallene bliver fortalt. Kim er derimod ikke ekspert i de enkelte fag.</p>
<p>Tallene finder AI ikke på. Jobtemperaturen og de andre tal hentes automatisk fra Danmarks Statistik og andre åbne kilder og beregnes efter de faste regler på denne side. Det gælder også risikomærket og opgavelisterne på jobsiderne: de kommer fra ILO. Det, AI har lavet, er koblingen af hvert job til et fag i ILO's fagliste, oversættelsen af opgaverne og teksterne om, hvad du kan gøre. Ændringer står i <a href="#aendringslog">ændringsloggen</a>.</p>
<p>Koblingerne og teksterne er endnu ikke tjekket af folk, der arbejder i fagene. Hvad AI kan i et bestemt fag, ved de bedst. Arbejder du selv i et af fagene og ser noget, der ikke passer, så <a href="mailto:${esc(om.afsender.kontakt)}?subject=${encodeURIComponent('Vurdering af et job')}">skriv til os</a>. Så retter vi det og skriver det i ændringsloggen.</p>

<h2 id="datakilder">Opdatering og datakilder</h2>
<p>Data hentes automatisk flere gange i døgnet. Hvis en kilde ikke svarer, bruger vi de seneste gyldige tal og viser deres dato.</p>
${kildeStatus()}
<p>Tal fra Danmarks Statistik og Eurostat er udgivet under <a href="https://creativecommons.org/licenses/by/4.0/deed.da">CC BY 4.0</a>. ILO's indeks er gengivet uændret under CC BY 4.0. Du kan hente vores beregnede tal som <a href="/data/barometer.json">JSON</a> og jobtemperaturen måned for måned som <a href="/data/jobtemperatur.csv" download>CSV-fil</a>, der kan åbnes i Excel. Alle job med risikomærke, ILO-tal og løn ligger som <a href="/data/job.json">JSON</a> og <a href="/data/job.csv" download>CSV-fil</a>.</p>

<h2 id="citer">Sådan citerer du tallene</h2>
<p>Du er velkommen til at citere jobtemperaturen og tallene på siden, fx i undervisning, opgaver og artikler, med kildeangivelse og link. Teksterne må ikke kopieres i deres helhed uden tilladelse. Skriv fx:</p>
<p class="prompt">Kilde: Tager AI mit job? (tageraimitjob.dk), beregnet ud fra tal fra Danmarks Statistik. Set ${datoTekst(dataDato)}.</p>
<p>Skriv gerne også, hvad tallet viser: Jobtemperaturen sammenligner ledigheden i fag, der er meget udsat for AI, med fag, der er lidt udsat, og med tiden før ChatGPT. Den kan ikke vise, om AI er årsagen.</p>
${maalteMaaneder.length ? `<p>Hver måling har sin egen side med tal og en tekst, der er klar til at citere: <a href="${URL.maalinger}">Jobtemperaturen måned for måned</a>.</p>` : ''}

${samletLog()}
</div>`,
});

// ---------- Jobtemperaturen måned for måned: /jobtemperaturen/ og /jobtemperaturen/<måned>-<år>/ ----------
// Hver måned regnes ud med de samme regler som forsiden, men kun med ledighedstal til og med den måned.
const maalingFor = (periode) => {
  const tilOgMed = (kilde) => ({ ...kilde, perioder: kilde.perioder.filter((x) => x <= periode) });
  const aup01 = readJson('data/sources/aup01.json');
  return beregn({
    udsathed: readJson('config/udsathed.json'), auf01: readJson('data/sources/auf01.json'), lsk11,
    aup01: aup01 && tilOgMed(aup01), aup03: tilOgMed(readJson('data/sources/aup03.json')), cfg, fag: [],
  });
};
const procent1 = (x) => (x == null ? 'intet tal' : `${tal(x, 1)}\u00a0%`);
const udviklede = (x) => (Math.round(x) === 0 ? 'var stort set uændret' : `${x > 0 ? 'steg' : 'faldt'} ${tal(Math.abs(x))}\u00a0%`);

// Delingsbillede for en måling: måneden til venstre og måleren til højre.
function ogMaaling(r) {
  const fil = `maaling-${r.periode.toLowerCase()}`;
  const html = `<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="robots" content="noindex"><style>${css.replace(/url\(\/fonts\//g, 'url(../fonts/')}
html,body{width:1200px;height:630px;overflow:hidden;min-height:0}
body{display:block;background:#fff}
.og{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:grid;grid-template-columns:1fr 440px;gap:48px;align-items:center}
.og-venstre{display:flex;flex-direction:column;height:100%}
.og-spg{font-size:36px;color:var(--muted);margin:auto 0 10px;font-family:"Newsreader",Georgia,serif}
.og h1{font-size:76px;line-height:1.05;margin:0 0 26px;hyphens:none}
.og-tal{font-size:28px;line-height:1.4;color:var(--muted);margin:0 0 auto}
.og-tal strong{color:var(--text)}
.og-navn{font-weight:600;font-size:26px;color:var(--muted);margin:0}
.og-url{font-size:26px;font-weight:600;margin:0}
</style></head><body><div class="og">
<div class="og-venstre">
<p class="og-navn">Tager AI mit job?</p>
<p class="og-spg">Jobtemperaturen i ${esc(periodeTekst(r.periode))}</p>
<h1>${esc(r.niveau)}</h1>
<p class="og-tal">Ledighed i fag meget udsat for AI: <strong>${procent1(r.noegletal.udsatte.procent.udsatte)}</strong></p>
<p class="og-url">tageraimitjob.dk</p>
</div>
${maalerSvg({ vaerdi: r.vaerdi, bredde: 440, streg: 26, zoner: TEMP_ZONER, farver: TEMP_FARVER })}
</div></body></html>`;
  mkdirSync(`${DIST}/og`, { recursive: true });
  writeFileSync(`${DIST}/og/${fil}.html`, html);
  copyFileSync(p('src/og-image.png'), `${DIST}/og/${fil}.png`);
  return {
    billede: `/og/${fil}.png?v=${createHash('sha1').update(html).digest('hex').slice(0, 8)}`,
    alt: `Jobtemperaturen i ${periodeTekst(r.periode)}: ${r.niveau.toLowerCase()}.`,
  };
}

function maalingSide(periode, i) {
  const r = maalingFor(periode);
  const maaned = periodeTekst(periode), niv = r.niveau.toLowerCase();
  const u = r.noegletal.udsatte.procent, unge = r.noegletal.unge?.procent, land = r.noegletal.ledighed;
  // Teksten på forsiden står i nutid. Her handler den om en måned, der er gået.
  const betyder = betydning[r.niveau][u.udsatte < u.udsatteFoer ? 'falder' : 'stiger']
    .replace(/\bstiger\b/g, 'steg').replace(/\bfalder\b/g, 'faldt').replace(/\budvikler\b/g, 'udviklede');
  const ledighedTekst = `Ledigheden i fag, der er meget udsat for AI, var ${procent1(u.udsatte)}, mod ${procent1(u.udsatteFoer)} et år før.`;
  const st = r.komponenter.find((k) => k.id === 'stillinger');
  const raekke = (navn, nu, foer) => `<tr><td>${navn}</td><td class="n"><strong>${procent1(nu)}</strong></td><td class="n">${procent1(foer)}</td></tr>`;
  const nyere = maalteMaaneder[i - 1], aeldre = maalteMaaneder[i + 1];
  const url = URL.maaling(periode);
  const h1 = `Jobtemperaturen i ${maaned}: ${niv}`;
  side({
    url, aktiv: URL.forside, egenDato: true, opdateret: maaltDato[periode], og: ogMaaling(r),
    title: `Jobtemperaturen i ${maaned}: ${niv}`,
    description: `Koster AI job i Danmark? ${ledighedTekst} Se tallene for ${maaned} og hvad de betyder.`,
    jsonld: [kruemmer(['Jobtemperaturen', URL.maalinger], [stort(maaned), url]), {
      '@context': 'https://schema.org', '@type': 'Article', headline: h1, inLanguage: 'da', dateModified: maaltDato[periode], url: site.url + url,
      author: { '@type': 'Person', name: 'Kim Høyberg' }, publisher: { '@type': 'Organization', name: site.navn, url: site.url },
      isBasedOn: ['AUF01', 'AUP01', 'AUP03', cfg.stillinger.tabel].map((t) => `https://www.statistikbanken.dk/${t}`),
    }],
    body: `<div class="prose"><h1>${esc(h1)}</h1>
${topLinje(URL.maalinger, 'Alle målinger')}
<div class="card maaling-top" data-niveau="${niveauFarve(r.niveau)}">
${maalerSvg({ vaerdi: r.vaerdi, bredde: 220, streg: 22, zoner: TEMP_ZONER, farver: TEMP_FARVER, titel: `Jobtemperaturen: ${r.niveau}.` })}
<div><p class="maal-vaerdi">${esc(r.niveau)}</p>
<p>${betyder}</p>
<p class="muted small">${r.forrige ? (r.forrige.niveau === r.niveau ? `Samme niveau som i ${periodeTekst(r.forrige.periode)}. ` : `I ${periodeTekst(r.forrige.periode)} var niveauet ${r.forrige.niveau.toLowerCase().replace(/^normal$/, 'normalt')}. `) : ''}${sammenligningTekst(r.sammenligning)}</p></div>
</div>

<h2>Tallene for ${maaned}</h2>
<table><thead><tr><th>Ledighed</th><th class="n">${kortPeriode(periode)}</th><th class="n">${kortPeriode(aaretFoer(periode))}</th></tr></thead><tbody>
${land?.periode === periode ? raekke('Hele Danmark', land.vaerdi, land.aaretFoer) : ''}
${raekke('Fag meget udsat for AI', u.udsatte, u.udsatteFoer)}
${raekke('Fag lidt udsat for AI', u.lidtUdsatte, u.lidtUdsatteFoer)}
${unge ? raekke('25–29-årige i fag meget udsat for AI', unge.udsatte, unge.udsatteFoer) + raekke('25–29-årige i fag lidt udsat for AI', unge.lidtUdsatte, unge.lidtUdsatteFoer) : ''}
</tbody></table>
${st ? `<p>Antallet af ledige stillinger ${udviklede(st.udsatte)} på et år i brancher, hvor AI kan mest (fx it og finans). I byggeri og industri ${udviklede(st.lidtUdsatte).replace(' ', ' det ')}. Tallet er et gennemsnit af fire kvartaler til og med ${periodeTekst(st.periode)}.</p>` : ''}
<p class="muted small">Tallene for fagene gælder medlemmer af a-kasserne og sammenlignes med samme måned året før. Kilde: Danmarks Statistik (AUF01, AUP01, AUP03 og ${esc(cfg.stillinger.tabel)}).</p>

<h2>Udviklingen til og med ${maaned}</h2>
<div class="card udv">${kurve(r.historik, r.niveau)}</div>

<h2>Hvad tallet siger, og hvad det ikke siger</h2>
<p>Jobtemperaturen sammenligner ledigheden i fag, der er meget udsat for AI, med fag, der er lidt udsat, og med tiden før ChatGPT. Den viser, om noget afviger fra det normale. Den kan ikke vise, om AI er årsagen. <a href="${URL.metode}">Sådan beregner vi jobtemperaturen</a>.</p>

<h2>Klar til at citere</h2>
<p class="prompt">Jobtemperaturen var ${niv} i ${maaned}. ${ledighedTekst} Forskellen kan også skyldes andet end AI. Kilde: Tager AI mit job? (tageraimitjob.dk), beregnet ud fra tal fra Danmarks Statistik.</p>
<p>Skriver du om tallene, er du velkommen til at stille spørgsmål på <a href="mailto:${esc(om.afsender.kontakt)}?subject=${encodeURIComponent(`Jobtemperaturen i ${maaned}`)}">${esc(om.afsender.kontakt)}</a>. Alle måneder ligger som <a href="/data/jobtemperatur.csv" download>CSV-fil</a>.</p>

${aeldre || nyere ? `<p>${[aeldre && `<a href="${URL.maaling(aeldre)}">Forrige måling: ${periodeTekst(aeldre)}</a>`, nyere && `<a href="${URL.maaling(nyere)}">Næste måling: ${periodeTekst(nyere)}</a>`].filter(Boolean).join(' · ')}</p>` : ''}
<p class="muted small">Målt første gang <time datetime="${maaltDato[periode]}">${datoTekst(maaltDato[periode])}</time>. Siden regnes ud igen, hvis Danmarks Statistik retter sine tal, eller vi retter metoden, så tallene kan ændre sig lidt.</p>
</div>
${DEL_SCRIPT}`,
  });
  return { periode, niveau: r.niveau, udsatte: u.udsatte };
}

if (maalteMaaneder.length) {
  const maalinger = maalteMaaneder.map(maalingSide);
  side({
    url: URL.maalinger, aktiv: URL.forside, egenDato: true, opdateret: maaltDato[maalteMaaneder[0]],
    title: 'Jobtemperaturen måned for måned: koster AI job i Danmark?',
    description: `Se jobtemperaturen for hver måned siden ${periodeTekst(baro.historik[0].periode)}. Den måler, om ledigheden i fag, der er meget udsat for AI, afviger fra det normale.`,
    jsonld: [kruemmer(['Jobtemperaturen', URL.maalinger])],
    body: `<div class="prose"><h1>Jobtemperaturen måned for måned</h1>
<p class="lede">Jobtemperaturen viser, om ledigheden i fag, der er meget udsat for AI, afviger fra det normale. Den bliver målt, hver gang Danmarks Statistik udgiver nye tal.</p>
${udviklingKort(false)}
<h2>Målingerne</h2>
<ul class="links">
${maalinger.map((m) => `<li><a href="${URL.maaling(m.periode)}">${stort(periodeTekst(m.periode))}<small>${esc(m.niveau)}. Ledighed i fag meget udsat for AI: ${procent1(m.udsatte)}</small></a></li>`).join('\n')}
</ul>
<h2>Alle måneder</h2>
<details class="forbehold"><summary>Niveauet for hver måned siden ${periodeTekst(baro.historik[0].periode)}</summary>
<table><thead><tr><th>Måned</th><th>Niveau</th></tr></thead><tbody>
${[...baro.historik].reverse().map((h) => `<tr><td>${stort(periodeTekst(h.periode))}</td><td>${esc(niveauFor(h.z, cfg))}</td></tr>`).join('\n')}
</tbody></table></details>
<p>Vil du have besked om nye målinger, kan du følge vores <a href="/opdateringer.xml">RSS-feed</a>. <a href="${URL.metode}">Sådan beregner vi jobtemperaturen</a>.</p>
</div>`,
  });
}

// 404
side({
  url: '/404.html', title: 'Siden findes ikke | Tager AI mit job?', description: 'Siden findes ikke.',
  body: `<h1>Siden findes ikke</h1>
<p class="lede">Siden er måske flyttet, eller adressen er skrevet forkert. Prøv at finde dit job her:</p>
${findJob()}
<h2>Eller gå til</h2>
<ul class="links">
<li><a href="${URL.forside}">Forsiden<small>Jobtemperaturen og de seneste tal</small></a></li>
<li><a href="${URL.fagOversigt}">Dit fag<small>${fag.length} job og ${uddannelser.length} uddannelser</small></a></li>
<li><a href="${URL.jobIkkeAI}">Sikre job<small>Job AI ikke kan overtage</small></a></li>
<li><a href="${URL.nyheder}">Nyheder<small>Danske artikler om AI og arbejde</small></a></li>
</ul>`,
});

// Filer
writeFileSync(`${DIST}/robots.txt`, `User-agent: *\n${site.indeksering ? 'Allow: /' : 'Disallow: /'}\n\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(`${DIST}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((s) => `<url><loc>${s.loc}</loc><lastmod>${s.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
if (site.domæne) writeFileSync(`${DIST}/CNAME`, site.domæne + '\n');
// Favicon: samme måler som logoet, på hvid baggrund.
writeFileSync(`${DIST}/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#fff"/><g transform="translate(2 6) scale(.14)">${maalerSvg({ vaerdi: 62, bredde: 32, streg: 30, mellemrum: 4, zoner: TEMP_ZONER, farver: FAVICON_FARVER }).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/var\(--mark\)/g, '#1f2428').replace(/ class="viser"/, '').replace(/style="[^"]*"/, (m) => `transform="rotate(${m.match(/rotate\(([-\d.]+)deg\)/)[1]} 100 100)"`)}</g></svg>`);
// Delingsbillede: reserven fra src/ kopieres først. scripts/og-image.mjs tager bagefter et skærmbillede
// af dist/og.html, så billedet altid følger sidens design og barometerets aktuelle værdi.
copyFileSync(p('src/og-image.png'), `${DIST}/og-image.png`);
{
  const v = baro?.vaerdi ?? 50;
  const ogCss = `${css.replace(/url\(\/fonts\//g, 'url(fonts/')}
html,body{width:1200px;height:630px;overflow:hidden;min-height:0}
body{display:block;background:#fff}
.og{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:grid;grid-template-columns:1fr 460px;gap:40px;align-items:center}
.og-venstre{display:flex;flex-direction:column;height:100%}
.og-logo{display:flex;align-items:center;gap:14px;font-weight:700;font-size:26px}
.og h1{font-size:92px;line-height:1.02;margin:auto 0 18px}
.og-sub{font-size:28px;color:var(--muted);margin:0 0 auto}
.og-url{font-size:26px;font-weight:600;color:var(--text);margin:0}
.og-hoejre{display:flex;flex-direction:column;align-items:center;gap:18px;background:#fff;border:1px solid var(--line);border-radius:36px;padding:40px 36px 36px}
.og-hoejre .baro-value{justify-content:center}
.og-label{align-self:flex-start;font-size:18px;margin:0 0 -4px}
.og-niveau{font-size:22px;line-height:1.4;margin:0;color:var(--muted);align-self:flex-start}
.og-niveau strong{font-size:32px;color:var(--text)}`;
  writeFileSync(`${DIST}/og.html`, `<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="robots" content="noindex"><style>${ogCss}</style></head>
<body><div class="og">
<div class="og-venstre">
<div class="og-logo">${logoMaaler(64)}</div>
<h1>Tager AI mit job?</h1>
<p class="og-sub">Hvor meget arbejde laver AI, og koster det job? Tal fra Danmarks Statistik.</p>
<p class="og-url">tageraimitjob.dk</p>
</div>
<div class="og-hoejre">
<p class="baro-label og-label">Koster AI job?</p>
${maalerSvg({ vaerdi: v, bredde: 380, streg: 26, zoner: TEMP_ZONER, farver: TEMP_FARVER })}
${baro ? `<p class="og-niveau">Jobtemperaturen i ${esc(periodeTekst(baro.periode))}<br><strong>${esc(baro.niveau.toLowerCase())}</strong></p>` : ''}
</div>
</div></body></html>`);
}
mkdirSync(`${DIST}/fonts`, { recursive: true });
copyFileSync(p('src/fonts/inter.woff2'), `${DIST}/fonts/inter.woff2`);
copyFileSync(p('src/fonts/newsreader.woff2'), `${DIST}/fonts/newsreader.woff2`);
mkdirSync(`${DIST}/data`, { recursive: true });
if (existsSync(p('data/barometer.json'))) copyFileSync(p('data/barometer.json'), `${DIST}/data/barometer.json`);
// Jobtemperaturen pr. måned som CSV (semikolon og komma som decimaltegn, så filen åbner rigtigt i dansk Excel).
if (baro?.historik?.length) {
  const linjer = ['maaned;niveau;afvigelse_i_normale_udsving;vaerdi_0_100',
    ...baro.historik.map((h) => [h.periode.replace('M', '-'), niveauFor(h.z, cfg), h.z.toFixed(2).replace('.', ','), h.vaerdi].join(';'))];
  writeFileSync(`${DIST}/data/jobtemperatur.csv`, '\uFEFF' + linjer.join('\r\n') + '\r\n');
}

// Åbne data for alle job (JSON og CSV): risikomærke, ILO-tal og løn med kilder.
const jobData = fag.map((f) => {
  const i = ilo.fag[f.isco];
  const l = loenTal(f);
  return {
    id: f.id, titel: f.titel, url: site.url + URL.fag(f), risiko: f.vurdering, vurderet: f.opdateret,
    isco: f.isco, ilo_fag: i.titel, ilo_snit: i.snit, ilo_grad: i.grad,
    loen_kr: l?.kr ?? null, loen_aar: l?.aar ?? null, loen_disco: l?.kode ?? null,
  };
});
writeFileSync(`${DIST}/data/job.json`, JSON.stringify({
  _forklaring: 'Alle job på tageraimitjob.dk. risiko (lav, middel eller høj) følger ILO\'s inddeling af faget (ilo_grad): grad 3 og 4 er høj, grad 1 og 2 middel, resten lav. ilo_snit er ILO\'s gennemsnit for, hvor meget generativ AI kan udføre af fagets opgaver (0 til 1). loen_kr er gennemsnitlig månedsløn før skat inkl. pension fra Danmarks Statistik (LONS20) og er tom, hvor færre end 1.000 fuldtidsansatte ligger bag tallet.',
  kilder: [ilo.kilde, `${loen.kilde}: ${loen.url}`],
  licens: 'Data: CC BY 4.0. Angiv kilden som "Tager AI mit job? (tageraimitjob.dk)" og de oprindelige kilder.',
  job: jobData,
}, null, 2) + '\n');
const csvFelt = (v) => (v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : `"${String(v).replace(/"/g, '""')}"`);
const jobFelter = Object.keys(jobData[0]);
writeFileSync(`${DIST}/data/job.csv`, '\uFEFF' + [jobFelter.join(';'), ...jobData.map((d) => jobFelter.map((k) => csvFelt(d[k])).join(';'))].join('\r\n') + '\r\n');

// llms.txt: kort oversigt over siden til AI-assistenter og andre maskiner (se llmstxt.org).
writeFileSync(`${DIST}/llms.txt`, `# ${site.navn}

> Dansk side, der roligt og ærligt viser, hvad generativ AI betyder for job og uddannelser i Danmark. Jobtemperaturen måler hver måned, om ledigheden i fag meget udsat for AI afviger fra mønsteret før ChatGPT, ud fra tal fra Danmarks Statistik. Risikomærket og opgavelisterne på jobsiderne kommer fra FN's arbejdsorganisation ILO (Gmyrek m.fl. 2025). Tallene viser, hvad AI teknisk kan, ikke om job forsvinder.

Siden er lavet med AI-værktøjet Claude Code og redigeret af ${om.afsender?.navn || site.navn}. Tal finder AI ikke på; de hentes automatisk fra åbne kilder.

## Vigtigste sider

- [Jobtemperaturen](${site.url}/): status lige nu for det danske arbejdsmarked
- [Jobtemperaturen måned for måned](${site.url}${URL.maalinger}): én side pr. måling${maalteMaaneder[0] ? `, senest [${periodeTekst(maalteMaaneder[0])}](${site.url}${URL.maaling(maalteMaaneder[0])})` : ''}
- [Dit fag](${site.url}${URL.fagOversigt}): ${fag.length} job og ${uddannelser.length} uddannelser
- [Job AI ikke kan overtage](${site.url}${URL.jobIkkeAI})
- [Sådan beregnes tallene](${site.url}${URL.metode}): metode, kilder, forbehold og ændringslog
- [Hvad kan AI nu?](${site.url}${URL.kanAI}): seks eksempler med tal, kilder og berørte job
- [Nyheder](${site.url}${URL.nyheder}): overskrifter fra danske medier om AI og job
- [Om siden](${site.url}${URL.om})

## Job

${fag.map((f) => `- [${stort(f.titel)}](${site.url}${URL.fag(f)}): ${VURDERING[f.vurdering].navn.toLowerCase()}, ILO-gennemsnit ${String(ilo.fag[f.isco].snit).replace('.', ',')}`).join('\n')}

## Uddannelser

${uddannelser.map((u) => `- [${u.navn}](${site.url}${URL.udd(u)}): ${VURDERING[u.vurdering].navn.toLowerCase()}`).join('\n')}

## Data

- [Alle job som JSON](${site.url}/data/job.json) og [CSV](${site.url}/data/job.csv): risikomærke, ILO-tal og løn
- [Jobtemperaturen som JSON](${site.url}/data/barometer.json) og [CSV](${site.url}/data/jobtemperatur.csv)

## Kilder og licens

- ${ilo.kilde}
- ${loen.kilde}: ${loen.url}
- Danmarks Statistik, tabel AUF01, AUP03 m.fl. (CC BY 4.0)
- Data fra siden må bruges under CC BY 4.0 med kildeangivelse. Tekster: © ${om.afsender?.navn || site.navn}, korte citater med kilde og link er i orden.
`);

// RSS-feed med nye målinger af jobtemperaturen og ændringer i vurderingerne.
// En måling får datoen for den dag, vi første gang så den (data/history.json), så datoen altid er sand.
{
  const xmlEsc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rfc = (d) => new Date(`${d}T12:00:00Z`).toUTCString();
  const maalinger = (baro?.historik || []).filter((h) => maaltDato[h.periode]).map((h) => ({
    titel: `Jobtemperaturen i ${periodeTekst(h.periode)}: ${niveauFor(h.z, cfg).toLowerCase()}`,
    tekst: 'Ny måling af jobtemperaturen ud fra Danmarks Statistiks tal for ledighed og ledige stillinger.',
    link: site.url + URL.maaling(h.periode), guid: `${site.url}/#maaling-${h.periode}`, dato: maaltDato[h.periode],
  }));
  const log = [...fag.map((f) => ({ navn: stort(f.titel), url: URL.fag(f), x: f })), ...uddannelser.map((u) => ({ navn: u.navn, url: URL.udd(u), x: u }))]
    .flatMap(({ navn, url, x }) => aendringer(x).map((e) => ({ titel: `${navn}: vurderingen er ændret`, tekst: e.tekst, link: site.url + url, guid: `${site.url}${url}#${e.dato}`, dato: e.dato })));
  const items = [...maalinger, ...log].sort((a, b) => b.dato.localeCompare(a.dato)).slice(0, 50);
  const rss = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>
<title>Tager AI mit job? Nye målinger og ændringer</title>
<link>${site.url}/</link>
<atom:link href="${site.url}/opdateringer.xml" rel="self" type="application/rss+xml"/>
<description>Nye målinger af jobtemperaturen og ændringer i vurderingerne af job og uddannelser.</description>
<language>da</language>
${items.map((i) => `<item><title>${xmlEsc(i.titel)}</title><link>${xmlEsc(i.link)}</link><guid isPermaLink="false">${xmlEsc(i.guid)}</guid><pubDate>${rfc(i.dato)}</pubDate><description>${xmlEsc(i.tekst)}</description></item>`).join('\n')}
</channel></rss>
`;
  writeFileSync(`${DIST}/opdateringer.xml`, rss);
}

console.log(`Bygget ${sitemap.length + 1} sider i dist/`);
