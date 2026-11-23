// Bygger hele hjemmesiden som statiske HTML-filer i dist/.
import { readFileSync, readdirSync, rmSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from 'node:fs';
import { dirname } from 'node:path';
import { readJson, p, esc, datoTekst, kortDato, periodeTekst, kortPeriode, tal, pct } from './lib/util.mjs';
import { jobIkkeAI, laerAI, ansoegning, om, betydning } from '../content/sider.mjs';

const site = readJson('config/site.json');
const cfg = readJson('config/barometer.json');
const nyhedCfg = readJson('config/nyheder.json');
const baro = readJson('data/barometer.json');
const status = readJson('data/status.json', { kilder: {} });
const arkiv = readJson('data/news-archive.json', { items: [] });
const lsk11 = readJson('data/sources/stillinger.json');
const fag = readdirSync(p('content/fag')).filter((f) => f.endsWith('.json'))
  .map((f) => readJson(`content/fag/${f}`)).sort((a, b) => a.fag.localeCompare(b.fag, 'da'));
const css = readFileSync(p('src/style.css'), 'utf8').replace(/\n/g, '');
const DIST = p('dist');
const sitemap = [];

const URL = {
  forside: '/',
  metode: '/sadan-beregnes-barometeret/',
  fagOversigt: '/vil-ai-overtage/',
  fag: (f) => `/vil-ai-overtage/${f.slug}/`,
  jobIkkeAI: `/${jobIkkeAI.slug}/`,
  laerAI: `/${laerAI.slug}/`,
  nyheder: '/nyheder/',
  ansoegning: `/${ansoegning.slug}/`,
  om: `/${om.slug}/`,
};

const NAV = [
  ['Status', URL.forside],
  ['Nyheder', URL.nyheder],
  ['Dit fag', URL.fagOversigt],
  ['Sikre job', URL.jobIkkeAI],
  ['Lær AI', URL.laerAI],
  ['Om', URL.om],
];

const dataDato = baro ? baro.beregnet : new Date().toISOString();
const fejlKilder = Object.entries(status.kilder).filter(([, s]) => !s.ok);

function side({ url, title, description, body, jsonld = [], opdateret }) {
  const canonical = site.url + url;
  const nav = NAV.map(([t, h]) => `<li><a href="${h}"${h === url ? ' aria-current="page"' : h !== '/' && url.startsWith(h) ? ' aria-current="true"' : ''}>${t}</a></li>`).join('');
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
<meta property="og:image" content="${site.url}/og-image.png${baro ? `?v=${baro.vaerdi}` : ''}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Tager AI mit job?${baro ? ` Jobtemperaturen står på ${baro.vaerdi} af 100 (${baro.niveau}).` : ''}">
<meta name="twitter:card" content="summary_large_image">
<meta name="color-scheme" content="only light">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<style>${css}</style>
${ld}${gc}
</head>
<body${baro ? ` data-niveau="${NIVEAU_KLASSE[baro.niveau]}"` : ''}>
<header class="top"><div class="wrap"><div class="bar">
<a class="logo" href="/" aria-label="${esc(site.navn)} – til forsiden">${logoMaaler(44)}</a>
<button class="menu-knap" type="button" aria-expanded="false" aria-controls="hovedmenu" aria-label="Menu"><span></span></button>
<nav class="main" id="hovedmenu" aria-label="Hovedmenu"><ul>${nav}</ul></nav>
</div></div></header>
<script>(function(){var k=document.querySelector('.menu-knap'),b=k.parentNode;function s(a){b.classList.toggle('open',a);document.documentElement.classList.toggle('menu-aaben',a);k.setAttribute('aria-expanded',a)}k.addEventListener('click',function(){s(!b.classList.contains('open'))});document.addEventListener('click',function(e){if(!b.contains(e.target))s(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&b.classList.contains('open')){s(false);k.focus()}})})()</script>
<main><div class="wrap">
${body}
${opdateret ? `<p class="muted small" style="margin-top:40px">Opdateret <time datetime="${opdateret}">${datoTekst(opdateret)}</time></p>` : ''}
</div></main>
<footer><div class="wrap">
<p>Tal fra <a href="https://www.statistikbanken.dk">Danmarks Statistik</a> (CC BY 4.0). Nyheder linker til de oprindelige medier.</p>
<p class="fod-linje"><span><a href="${URL.metode}">Sådan beregner vi jobtemperaturen</a></span><span>Ingen cookies og ingen sporing</span><span><a href="https://offmode.co">OffMode</a></span></p>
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

// ---------- Måleren (bruges i barometeret, logoet og favicon) ----------
const ZONEFARVER = ['#8fc4b1', '#e5cd7f', '#e9a26a', '#d26a50'];
const NIVEAU_KLASSE = { Rolig: 'rolig', Lunken: 'lunken', Varm: 'varm', Ophedet: 'ophedet' };

// Punkt på en halvcirkel med centrum (cx, cy): v=0 er yderst til venstre, v=100 yderst til højre.
function punkt(cx, cy, r, v) {
  const a = Math.PI * (1 - v / 100);
  return [cx + r * Math.cos(a), cy - r * Math.sin(a)].map((n) => n.toFixed(2)).join(' ');
}
const bue = (cx, cy, r, fra, til) => `M ${punkt(cx, cy, r, fra)} A ${r} ${r} 0 0 1 ${punkt(cx, cy, r, til)}`;

// Halvcirkel i fire farvezoner med en viser. mellemrum = lille afstand mellem zonerne (i point på skalaen).
function maalerSvg({ vaerdi, bredde, streg, mellemrum = 1.2, animer = false, titel = '' }) {
  const cx = 100, cy = 100, r = 100 - streg / 2 - 2;
  const zoner = cfg.skala.map((z, i) => {
    const fra = i === 0 ? 0 : z.fra - 0.5 + mellemrum / 2;
    const til = i === cfg.skala.length - 1 ? 100 : z.til + 0.5 - mellemrum / 2;
    return `<path d="${bue(cx, cy, r, fra, til)}" stroke="${ZONEFARVER[i]}" stroke-width="${streg}" fill="none"/>`;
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

// Lille, fast måler til logoet (viser altid samme sted, så logoet er genkendeligt).
const logoMaaler = (bredde = 32) => maalerSvg({ vaerdi: 62, bredde, streg: 30, mellemrum: 4 });

function skala(vaerdi) {
  const forklaring = cfg.skala.map((z, i) => `<li><span class="prik" style="background:${ZONEFARVER[i]}"></span>${z.navn} <span class="muted">${z.fra}–${z.til}</span></li>`).join('');
  return `<div class="baro-top">
${maalerSvg({ vaerdi, bredde: 240, streg: 22, animer: true, titel: `Måler fra 0 til 100. Viseren står på ${vaerdi}.` })}
<div class="baro-value"><span class="tal"><span class="baro-num" data-vaerdi="${vaerdi}">${vaerdi}</span><span class="baro-max">af 100</span></span><span class="baro-level">${baro.niveau}</span></div>
</div>
<ul class="zoner">${forklaring}</ul>
<script>(function(){var e=document.querySelector('.baro-num');if(!e||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var m=+e.dataset.vaerdi,t0=null,d=1600,f=150;e.textContent='0';function s(t){if(t0===null)t0=t;var p=Math.min(Math.max((t-t0-f)/d,0),1);e.textContent=Math.round(m*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(s)}requestAnimationFrame(s)})()</script>`;
}

// Kurve: linjerne tegnes i SVG og strækkes til bredden; akseteksterne er almindelig HTML,
// så de har samme størrelse på mobil og på den brede forside.
function kurve(historik) {
  if (!historik || historik.length < 2) return '';
  const W = 600, H = 120;
  const x = (i) => (i / (historik.length - 1)) * W;
  const y = (v) => (1 - v / 100) * H;
  const pts = historik.map((h, i) => `${x(i).toFixed(1)},${y(h.vaerdi).toFixed(1)}`).join(' ');
  const last = historik.at(-1);
  const grid = [0, 50, 100].map((v) => `<line x1="0" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" vector-effect="non-scaling-stroke" ${v === 50 ? 'stroke-dasharray="4 4"' : ''}/>`).join('');
  return `<figure class="chart">
<div class="chart-plot">
<div class="chart-y" aria-hidden="true"><span style="top:0">100</span><span style="top:50%">50</span><span style="top:100%">0</span></div>
<div class="chart-area">
<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-labelledby="kurve-titel">
<title id="kurve-titel">Jobtemperaturens udvikling fra ${periodeTekst(historik[0].periode)} til ${periodeTekst(last.periode)}. Seneste værdi: ${last.vaerdi}.</title>
${grid}
<polyline points="${pts}" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>
</svg>
<span class="chart-dot" style="top:${(100 - last.vaerdi).toFixed(1)}%"></span>
</div>
</div>
<div class="chart-x" aria-hidden="true"><span>${kortPeriode(historik[0].periode)}</span><span>${kortPeriode(last.periode)}</span></div>
<figcaption class="muted small">Jobtemperaturen måned for måned. 50 betyder ingen forskel mellem fagene.</figcaption>
</figure>`;
}

function udvikling() {
  if (!baro.forrige) return '';
  const d = baro.vaerdi - baro.forrige.vaerdi;
  const siden = `siden ${periodeTekst(baro.forrige.periode)}`;
  if (d === 0) return `Uændret ${siden}`;
  return `${d > 0 ? 'Op' : 'Ned'} ${Math.abs(d)} point ${siden}`;
}

function fejlNotits() {
  if (!fejlKilder.length) return '';
  return `<p class="notice">Nogle data kunne ikke hentes ved seneste opdatering. Vi viser de seneste gyldige tal.</p>`;
}

// Konkrete tal i almindeligt sprog under "Hvad betyder det?".
function talTekst() {
  const pr = baro.noegletal?.udsatte?.procent;
  if (!pr) return '';
  const retning = (nu, foer) => {
    if (Math.abs(nu - foer) < 0.05) return `ligget stille på ${tal(nu, 1)}&nbsp;%`;
    return `${nu > foer ? 'steget' : 'faldet'} fra ${tal(foer, 1)}&nbsp;% til ${tal(nu, 1)}&nbsp;%`;
  };
  return `<p class="muted">På et år er ledigheden i fag, hvor AI kan klare mange af opgaverne, ${retning(pr.udsatte, pr.udsatteFoer)}. I andre fag er den ${retning(pr.lidtUdsatte, pr.lidtUdsatteFoer)}.</p>`;
}

function barometerKort() {
  if (!baro) {
    return `<section class="card baro"><p class="baro-label">Status lige nu</p><p>Jobtemperaturen er ved at blive beregnet. Kom tilbage lidt senere.</p></section>`;
  }
  return `<section class="card baro" aria-labelledby="baro-titel">
<p class="baro-label" id="baro-titel">Status lige nu</p>
${skala(baro.vaerdi)}
<h2>Hvad betyder det?</h2>
<p>${betydning[baro.niveau]}</p>
${talTekst()}
<div class="meta">
<span>${udvikling()}</span>
<span>Opdateret <time datetime="${baro.beregnet}">${datoTekst(baro.beregnet)}</time></span>
<span>Seneste ledighedstal: ${periodeTekst(baro.periode)}</span>
</div>
${fejlNotits()}
${kurve(baro.historik)}
<p class="small" style="margin:14px 0 0"><a href="${URL.metode}">Sådan beregner vi jobtemperaturen →</a></p>
</section>`;
}

function noegletal() {
  if (!baro) return '';
  const n = baro.noegletal;
  const kort = [];
  if (n.ledighed) {
    const diff = n.ledighed.aaretFoer != null ? n.ledighed.vaerdi - n.ledighed.aaretFoer : null;
    const foer = diff == null ? '' : Math.abs(diff) < 0.05 ? 'Samme som for et år siden.' : `${diff > 0 ? 'Op' : 'Ned'} fra ${tal(n.ledighed.aaretFoer, 1)} % for et år siden.`;
    kort.push(`<div class="card stat"><p class="lbl">Ledighed i Danmark</p><p class="num">${tal(n.ledighed.vaerdi, 1)} %</p><p class="lbl muted">${foer}</p><p class="src">Danmarks Statistik, ${periodeTekst(n.ledighed.periode)}</p></div>`);
  }
  if (n.udsatte) {
    const pr = n.udsatte.procent;
    const tekst = pr
      ? `For et år siden: ${tal(pr.udsatteFoer, 1)} %. I fag lidt udsat for AI: ${tal(pr.lidtUdsatte, 1)} %.`
      : `Ændring i antal ledige i fag meget udsat for AI. I fag lidt udsat: ${pct(n.udsatte.lidtUdsatte)}.`;
    kort.push(`<div class="card stat"><p class="lbl">Ledighed i fag meget udsat for AI</p><p class="num">${pr ? tal(pr.udsatte, 1) + ' %' : pct(n.udsatte.udsatte)}</p><p class="lbl muted">${tekst}</p><p class="src">Danmarks Statistik, ${periodeTekst(n.udsatte.periode)}</p></div>`);
  }
  if (n.itStillinger) {
    kort.push(`<div class="card stat"><p class="lbl">Ledige stillinger i ${esc(n.itStillinger.navn.toLowerCase().replace(/^it/, 'it'))}</p><p class="num">${pct(n.itStillinger.aendring)}</p><p class="lbl muted">på et år. I gennemsnit ${tal(n.itStillinger.vaerdi)} ledige stillinger pr. kvartal.</p><p class="src">Danmarks Statistik, ${periodeTekst(n.itStillinger.periodeFra)} – ${periodeTekst(n.itStillinger.periode)}</p></div>`);
  }
  return `<h2>De seneste målinger</h2><div class="stats">${kort.join('')}</div>`;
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

const nyhedLi = (it) => `<li><a href="${esc(it.link)}" rel="noopener">${esc(it.title)}</a><span class="src">${esc(it.source)} · <time datetime="${it.date || it.firstSeen}">${kortDato(it.date || it.firstSeen)}</time></span></li>`;

function nyheder() {
  const items = arkiv.items.slice(0, 10);
  const liste = items.length
    ? `<ul class="news">${items.map(nyhedLi).join('')}</ul>`
    : '<p class="muted">Der er ingen nyheder endnu.</p>';
  const note = items.length >= 10
    ? 'De 10 nyeste artikler om AI og arbejde fra danske medier.'
    : `Vi begyndte at samle nyheder ${datoTekst(arkiv.startet)} og har fundet ${items.length === 1 ? 'én artikel' : `${items.length} artikler`} indtil videre. Listen vokser, efterhånden som medierne skriver om emnet.`;
  return `<h2>Nyheder om AI og job</h2>
${overblikKort()}
${liste}
<p class="muted small">${note} Artiklerne udvælges automatisk efter nøgleord.</p>
<p><a href="${URL.nyheder}">Se alle nyheder →</a></p>`;
}

// Enkle stregikoner (24×24), tegnet til siden.
const IKON = {
  pen: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  avis: '<rect x="3" y="5" width="14" height="15" rx="2"/><path d="M17 9h3v9a2 2 0 0 1-2 2"/><path d="M7 9h6M7 13h6M7 16h4"/>',
  fag: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7"/><path d="M3 13h18"/>',
  haandvaerk: '<path d="M14.5 5.5a4 4 0 0 0-4.9 5.3L4 16.4a1.9 1.9 0 0 0 2.7 2.7l5.6-5.6a4 4 0 0 0 5.3-4.9l-2.4 2.4-2.1-.6-.6-2.1z"/>',
  laer: '<path d="M3 5.5h5.5A3.5 3.5 0 0 1 12 9v10.5a2.5 2.5 0 0 0-2.5-2.5H3z"/><path d="M21 5.5h-5.5A3.5 3.5 0 0 0 12 9v10.5a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
  maaler: '<path d="M3 16.5a9 9 0 1 1 18 0"/><path d="M12 16.5l4-5.5"/><circle cx="12" cy="16.5" r="1.3"/><path d="M5.6 10.1l1.2.9M12 7.5V9M18.4 10.1l-1.2.9"/>',
};
const ikon = (navn) => `<span class="ikon ikon-${navn}" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${IKON[navn]}</svg></span>`;

function linkListe() {
  const kort = (href, ik, titel, under) => `<li><a class="med-ikon" href="${href}">${ikon(ik)}<span>${titel}<small>${under}</small></span></a></li>`;
  return `<h2>Læs mere</h2>
<ul class="links">
${kort(URL.fagOversigt, 'fag', 'Hvilke job kan AI erstatte?', `Kort svar for ${fag.length} fag`)}
${kort(URL.jobIkkeAI, 'haandvaerk', 'Job AI ikke kan overtage', 'De sikreste fag')}
${kort(URL.laerAI, 'laer', 'Lær at bruge AI', 'Fem enkle trin')}
${kort(URL.ansoegning, 'pen', 'Skriv ansøgning med AI', 'Guide med prompt')}
${kort(URL.metode, 'maaler', 'Metoden bag tallene', 'Kilder og forbehold')}
${kort(URL.nyheder, 'avis', 'Nyheder om AI og job', 'Fra danske medier')}
</ul>`;
}

// Strukturerede data (schema.org/Dataset), så barometeret kan findes i fx Google Dataset Search.
function datasetLd() {
  if (!baro) return null;
  const tabeller = ['AUF01', 'AUP03', cfg.stillinger.tabel];
  return {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Jobtemperaturen – Tager AI mit job?',
    description: 'Månedligt indeks fra 0 til 100, der sammenligner ledighed og ledige stillinger i fag, der er meget udsat for AI, med fag, der er lidt udsat. Beregnet automatisk ud fra tal fra Danmarks Statistik.',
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
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: `${site.url}/data/barometer.json` }],
  };
}

// Kort FAQ på forsiden (med FAQPage JSON-LD). Svarene henviser til barometerets aktuelle værdi.
function forsideFaq() {
  const status = baro ? `Jobtemperaturen står lige nu på ${baro.vaerdi} af 100 (${baro.niveau}). ${betydning[baro.niveau].split('. ')[0].replace(/\.$/, '')}.` : 'Jobtemperaturen følger udviklingen måned for måned.';
  return [
    { q: 'Kan AI erstatte mennesker?', a: 'Kunstig intelligens kan overtage mange opgaver, især skærmarbejde med tekst og tal, men sjældent hele job. Mennesker er stadig nødvendige, når der skal tages ansvar, vurderes og arbejdes med hænder og relationer. Jobtemperaturen på forsiden følger, om det begynder at koste job i Danmark.' },
    { q: 'Tager AI vores jobs?', a: `Det er for tidligt at sige, at AI tager vores jobs i stor stil. ${status} Jobtemperaturen sammenligner fag, der er meget og lidt udsat for AI.` },
    { q: 'Vil AI overtage mit job?', a: 'Det afhænger af, hvor meget af dit arbejde der foregår ved en skærm med tekst og tal. Se det korte svar for dit fag under Hvilke job kan AI erstatte?, og lær at bruge AI, så du står stærkere.' },
  ];
}
function forsideFaqHtml() {
  const links = { 'Vil AI overtage mit job?': (t) => t.replace('Hvilke job kan AI erstatte?', `<a href="${URL.fagOversigt}">Hvilke job kan AI erstatte?</a>`).replace('lær at bruge AI', `<a href="${URL.laerAI}">lær at bruge AI</a>`) };
  return `<h2>Spørgsmål og svar</h2>
${forsideFaq().map((x) => `<h3>${esc(x.q)}</h3><p>${(links[x.q] ?? ((t) => t))(esc(x.a))}</p>`).join('\n')}`;
}

// ---------- Sider ----------

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

// Forside
side({
  url: URL.forside,
  title: 'Tager AI mit job? Svar, tal og nyheder om AI og arbejde i Danmark',
  description: 'Se om AI tager dit job. Kort svar for hvert fag, tal fra Danmarks Statistik og de seneste nyheder.',
  opdateret: null,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.navn, url: site.url + '/', inLanguage: 'da' }, datasetLd(), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: forsideFaq().map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }].filter(Boolean),
  body: `<h1>Tager AI mit job?</h1>
<p class="lede">Jobtemperaturen viser, om det går dårligere i de fag, hvor kunstig intelligens (AI) kan overtage mange opgaver. Det opdateres automatisk med tal fra Danmarks Statistik.</p>
${barometerKort()}
${noegletal()}
${nyheder()}
${forsideFaqHtml()}
${linkListe()}`,
});

// Fagsider
// Når flere fag bruger samme a-kasse eller branche, viser de samme tal. Det siger vi åbent.
function deltKilde(f) {
  const samme = fag.filter((x) => x !== f && (f.akasse ? x.akasse?.kode === f.akasse.kode : f.stillinger && x.stillinger?.kode === f.stillinger.kode));
  if (!samme.length) return '';
  const navne = samme.map((x) => `<a href="${URL.fag(x)}">${esc(x.fag)}</a>`);
  const liste = navne.length > 1 ? `${navne.slice(0, -1).join(', ')} og ${navne.at(-1)}` : navne[0];
  const hvad = f.akasse ? 'a-kasse' : 'branche';
  return ` Tallene er de samme som for ${liste}, fordi Danmarks Statistik kun opgør tallene pr. ${hvad} og ikke pr. fag.`;
}

// Ekstra FAQ: "Kan AI erstatte [fag]?" bygges ud fra fagets eget indhold.
function fagFaq(f) {
  const faq = [...f.faq];
  if (!faq.some((x) => /^Kan AI erstatte/i.test(x.q))) {
    const smaa = (t) => t.replace(/\.$/, '').replace(/^./, (c) => c.toLowerCase());
    const svar = [`${f.kortSvar}`];
    if (f.kanAI?.length) svar.push(`AI kan allerede fx ${smaa(f.kanAI[0])}.`);
    if (f.kanIkkeAI?.length) svar.push(`Men det er svært for AI: ${smaa(f.kanIkkeAI[0])}.`);
    faq.splice(1, 0, { q: `Kan AI erstatte ${f.fag}?`, a: svar.join(' ') });
  }
  return faq;
}

function fagTal(f) {
  let t = baro?.fag?.[f.slug];
  // Data skal passe til fagets kilde (kan være ude af trit lige efter, at et fag er ændret).
  if (t && (t.type === 'stillinger' ? !f.stillinger : !f.akasse)) t = null;
  if (!t) return `<p class="muted">Vi har endnu ingen tal, der passer godt til netop dette fag. Se i stedet <a href="/">jobtemperaturen</a> for hele Danmark.</p>`;
  if (t.type === 'stillinger') {
    return `<div class="card">
<p style="margin:0 0 4px">Ledige stillinger i ${esc(f.stillinger.navn.toLowerCase())}: i gennemsnit <strong>${tal(t.stillinger)}</strong> pr. kvartal fra ${periodeTekst(t.periodeFra)} til ${periodeTekst(t.periode)}.</p>
<p style="margin:0">Det er ${pct(t.aendring)} i forhold til de 4 kvartaler før.</p>
<p class="muted small" style="margin:10px 0 0">${esc(f.stillinger.forbehold)}${deltKilde(f)} Tallene bygger på en stikprøve og svinger meget fra kvartal til kvartal, derfor viser vi et gennemsnit for et helt år. Kilde: Danmarks Statistik (${esc(cfg.stillinger.tabel)}).</p>
</div>`;
  }
  const sammenlign = t.landsAendring == null ? '' : ` I hele Danmark: ${pct(t.landsAendring)}.`;
  return `<div class="card">
<p style="margin:0 0 4px">Ledighed i ${esc(f.akasse.navn)}: <strong>${t.procent != null ? tal(t.procent, 1) + ' %' : '–'}</strong> i ${periodeTekst(t.periode)}${t.procentFoer != null ? ` (${tal(t.procentFoer, 1)} % for et år siden)` : ''}.${t.landsProcent != null ? ` For hele Danmark er den ${tal(t.landsProcent, 1)} %.` : ''}</p>
<p style="margin:0">Antal fuldtidsledige: ${tal(t.ledige)}, ${pct(t.aendring)} på et år.${sammenlign}</p>
<p class="muted small" style="margin:10px 0 0">${esc(f.akasse.forbehold)}${deltKilde(f)} Kilde: Danmarks Statistik (AUF01 og AUP03).</p>
</div>`;
}

const liste = (titel, punkter) => (punkter?.length ? `<h2>${titel}</h2><ul>${punkter.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');

for (const f of fag) {
  const opd = [f.opdateret, dataDato.slice(0, 10)].sort().at(-1);
  side({
    url: URL.fag(f),
    title: f.title,
    description: f.description,
    opdateret: opd,
    jsonld: [{
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: fagFaq(f).map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    }],
    body: `<div class="prose">
<h1>Vil AI erstatte ${esc(f.fag)}?</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(f.kortSvar)}</p>
${f.seOgsaa?.length ? `<p class="muted">Se også: ${f.seOgsaa.map((slug) => fag.find((x) => x.slug === slug)).filter(Boolean).map((x) => `<a href="${URL.fag(x)}">Vil AI erstatte ${esc(x.fag)}?</a>`).join(' · ')}</p>` : ''}
${f.tekst.map((t) => `<p>${esc(t)}</p>`).join('\n')}
${liste('Det kan AI allerede', f.kanAI)}
${liste('Det er svært for AI', f.kanIkkeAI)}
${liste('Hvad kan du gøre?', f.goer)}
<h2>Tal for faget</h2>
${fagTal(f)}
<h2>Spørgsmål og svar</h2>
${fagFaq(f).map((x) => `<h3>${esc(x.q)}</h3><p>${esc(x.a)}</p>`).join('\n')}
<h2>Andre fag</h2>
<p>${fag.filter((x) => x !== f).map((x) => `<a href="${URL.fag(x)}">${esc(x.fag[0].toUpperCase() + x.fag.slice(1))}</a>`).join(' · ')}</p>
<p style="margin-top:32px"><a href="/">← Se jobtemperaturen for hele Danmark</a></p>
</div>`,
  });
}

// Oversigt over fag, grupperet efter det korte svar
{
  const kort = (f) => `<li><a href="${URL.fag(f)}">Vil AI erstatte ${esc(f.fag)}?<small>${esc(f.kortSvar)}</small></a></li>`;
  const grupper = [
    ['delvist', 'Delvist', 'I disse fag kan AI allerede overtage en stor del af opgaverne. Jobbene forsvinder ikke, men der bliver brug for færre til rutinearbejdet.'],
    ['nej', 'Nej, men arbejdet ændrer sig', 'I disse fag kan AI ikke erstatte mennesker, men værktøjerne ændrer, hvordan arbejdet bliver gjort.'],
  ];
  side({
    url: URL.fagOversigt,
    title: 'Hvilke job kan AI erstatte?',
    description: `Hvilke job kan AI erstatte, og hvilke er sikre? Kort og ærligt svar for ${fag.length} fag – med tal fra Danmarks Statistik.`,
    opdateret: dataDato.slice(0, 10),
    body: `<h1>Hvilke job kan AI erstatte?</h1>
<p class="lede">Kunstig intelligens kan overtage nogle opgaver i næsten alle fag, men meget få job forsvinder helt. Her er et kort svar for ${fag.length} fag, sorteret efter hvor meget AI kan overtage.</p>
${grupper.map(([id, titel, tekst]) => {
  const fg = fag.filter((f) => (f.gruppe || 'nej') === id);
  return fg.length ? `<h2>${titel}</h2><p>${tekst}</p><ul class="links">${fg.map(kort).join('')}</ul>` : '';
}).join('\n')}
<p class="muted small" style="margin-top:28px">Mangler dit fag? Vi tilføjer løbende flere. Se også <a href="${URL.jobIkkeAI}">job AI ikke kan overtage</a>.</p>`,
  });
}

// Faste sider
// Guide: AI til jobansøgning
side({
  url: URL.ansoegning, title: ansoegning.title, description: ansoegning.description, opdateret: ansoegning.opdateret,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: ansoegning.faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) }],
  body: `<div class="prose"><h1>${esc(ansoegning.h1)}</h1>
<p class="answer"><strong>Kort svar:</strong> ${esc(ansoegning.kortSvar)}</p>
${ansoegning.body}
<p style="margin-top:32px"><a href="${URL.laerAI}">← Lær at bruge AI på arbejdet</a></p></div>`,
});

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
    body: `<div class="prose"><h1>${esc(om.h1)}</h1><p class="lede">${om.lede}</p>${bag}${om.body}${kontakt}<p style="margin-top:32px"><a href="/">← Se jobtemperaturen</a></p></div>`,
  });
}

for (const s of [jobIkkeAI, laerAI]) {
  side({ url: `/${s.slug}/`, title: s.title, description: s.description, opdateret: s.opdateret, body: `<div class="prose"><h1>${esc(s.h1)}</h1>${s.body}<p style="margin-top:32px"><a href="/">← Se jobtemperaturen</a></p></div>` });
}

// Nyhedsside
{
  const items = arkiv.items.slice(0, 100);
  const maaneder = new Map();
  for (const it of items) {
    const d = new Date(it.date || it.firstSeen);
    const k = d.toLocaleDateString('da-DK', { month: 'long', year: 'numeric', timeZone: 'Europe/Copenhagen' });
    if (!maaneder.has(k)) maaneder.set(k, []);
    maaneder.get(k).push(it);
  }
  const grupper = [...maaneder].map(([k, arr]) => `<h2>${k[0].toUpperCase() + k.slice(1)}</h2><ul class="news">${arr.map(nyhedLi).join('')}</ul>`).join('\n');
  const nyhedStatus = status.kilder['Nyheder (RSS)'];
  side({
    url: URL.nyheder,
    title: 'Nyheder om AI og job i Danmark',
    description: 'De seneste danske nyheder om kunstig intelligens, arbejde og fyringer – samlet ét sted og opdateret hver time.',
    opdateret: (nyhedStatus?.senesteSucces || dataDato).slice(0, 10),
    body: `<h1>Nyheder om AI og job</h1>
<p class="lede">Artikler fra danske medier om AI, arbejde og fyringer. <br class="kun-desktop">Listen opdateres hver time.</p>
${overblikKort()}
${grupper || '<p class="muted">Der er ingen nyheder endnu.</p>'}
<p class="muted small" style="margin-top:32px">Kilder: ${[...new Set(nyhedCfg.kilder.map((k) => k.navn))].join(', ')}. Artiklerne udvælges automatisk: overskriften skal handle om AI, og overskrift eller manchet skal handle om job eller arbejde. Vi bruger kun mediernes egne, offentlige RSS-feeds og viser kun overskrift, kilde, dato og link – læs hele artiklen hos mediet.</p>`,
  });
}

// Metode
function metodeTabel() {
  if (!baro) return '';
  const rows = baro.komponenter.map((k) => {
    let detalje = '';
    if (k.id === 'nyheder') {
      detalje = k.neutral
        ? `${k.seneste30} artikler de seneste 30 dage. Tæller neutralt, indtil der er ${cfg.nyheder.minDageHistorik} dages historik (nu ${k.dageHistorik}).`
        : `${k.seneste30} artikler de seneste 30 dage. Normalt: ${tal(k.normal, 0)}.`;
    } else {
      detalje = `Meget udsatte: ${pct(k.udsatte, 1)}. Lidt udsatte: ${pct(k.lidtUdsatte, 1)}. (${k.periodeFra ? `${periodeTekst(k.periodeFra)} – ` : ""}${periodeTekst(k.periode)})`;
    }
    return `<tr><td>${k.navn}</td><td class="n">${k.vaegt} %</td><td>${detalje}</td><td class="n"><strong>${Math.round(k.score)}</strong></td></tr>`;
  }).join('');
  return `<table><thead><tr><th>Indikator</th><th class="n">Vægt</th><th>Seneste tal</th><th class="n">Point</th></tr></thead><tbody>${rows}
<tr><td><strong>Jobtemperaturen</strong></td><td></td><td>${baro.niveau}</td><td class="n"><strong>${baro.vaerdi}</strong></td></tr></tbody></table>`;
}

function kildeStatus() {
  const rows = Object.entries(status.kilder).filter(([n]) => !n.startsWith('Beregning')).map(([navn, s]) =>
    `<tr><td>${esc(navn)}</td><td>${s.ok ? 'OK' : 'Fejl ved seneste forsøg'}</td><td>${s.senesteSucces ? datoTekst(s.senesteSucces) : 'aldrig'}</td></tr>`).join('');
  return rows ? `<table><thead><tr><th>Kilde</th><th>Status</th><th>Senest hentet</th></tr></thead><tbody>${rows}</tbody></table>` : '';
}

const udsatteAkasser = Object.values(cfg.ledighed.udsatte).join(', ');
const lidtAkasser = Object.values(cfg.ledighed.lidtUdsatte).join(', ');
side({
  url: URL.metode,
  title: 'Sådan beregner vi jobtemperaturen – kilder, metode og forbehold',
  jsonld: [datasetLd()].filter(Boolean),
  description: 'Sådan beregner vi jobtemperaturen: åbne tal fra Danmarks Statistik og danske nyhedsmedier, samlet til én værdi fra 0 til 100. Kilder og forbehold.',
  opdateret: dataDato.slice(0, 10),
  body: `<div class="prose">
<h1>Sådan beregner vi jobtemperaturen</h1>
<p class="lede">Jobtemperaturen beregnes automatisk ud fra åbne data. Ingen sætter værdien med hånden.</p>

<h2>Kort fortalt</h2>
<p>Vi sammenligner fag, hvor AI kan overtage mange opgaver, med fag, hvor AI kun kan overtage få. Hver indikator giver 50 point, hvis det går lige godt for begge grupper. For hvert procentpoint det går dårligere for de udsatte fag, stiger den med ${tal(cfg.pointPrProcentpoint, 1)} point (højst 100). Jobtemperaturen er gennemsnittet af indikatorerne, vægtet som vist nedenfor.</p>

<h2>Skalaen</h2>
<table><tbody>${cfg.skala.map((s) => `<tr><td>${s.fra}–${s.til}</td><td><strong>${s.navn}</strong></td><td>${esc(betydning[s.navn])}</td></tr>`).join('')}</tbody></table>

<h2>Indikatorerne lige nu</h2>
${metodeTabel()}

<h3>1. Ledighed (${cfg.ledighed.vaegt} %)</h3>
<p>Ændringen på et år i ledighedsprocenten i a-kasser for fag, der er meget udsat for AI (${esc(udsatteAkasser)}), sammenlignet med a-kasser for fag, der er lidt udsat (${esc(lidtAkasser)}). Hvis ledigheden fx stiger med 10 % i de udsatte fag og falder med 5 % i de lidt udsatte, er forskellen 15 procentpoint. Kilde: Danmarks Statistik, tabel <a href="https://www.statistikbanken.dk/AUP03">AUP03</a> og <a href="https://www.statistikbanken.dk/AUF01">AUF01</a>. Opdateres hver måned.</p>

<h3>2. Ledige stillinger (${cfg.stillinger.vaegt} %)</h3>
<p>Antallet af ledige stillinger de seneste 4 kvartaler sammenlignet med de 4 kvartaler før i brancher, der er meget udsat for AI (${esc(Object.values(cfg.stillinger.udsatte).join(', '))}), sammenlignet med brancher, der er lidt udsat (${esc(Object.values(cfg.stillinger.lidtUdsatte).join(', '))}). Færre stillinger i de udsatte brancher giver højere temperatur. Vi bruger et helt års tal, fordi tallene bygger på en stikprøve og svinger meget fra kvartal til kvartal. Kilde: Danmarks Statistik, tabel <a href="https://www.statistikbanken.dk/${cfg.stillinger.tabel}">${cfg.stillinger.tabel}</a>. Opdateres hvert kvartal.</p>

<h3>3. Nyhedstryk (${cfg.nyheder.vaegt} %)</h3>
<p>Antal artikler om AI og arbejde de seneste 30 dage sammenlignet med det normale niveau. Dobbelt så mange artikler som normalt giver 75 point. Indikatoren tæller neutralt (50), indtil vi har samlet ${cfg.nyheder.minDageHistorik} dages historik. Kilder: RSS fra ${[...new Set(nyhedCfg.kilder.map((k) => k.navn))].join(', ')}. En artikel tælles med, hvis overskriften indeholder et AI-ord (fx “AI” eller “kunstig intelligens”), og overskrift eller manchet indeholder et job-ord (fx “job”, “fyring” eller “medarbejder”). Udvælgelsen er automatisk og kan tage fejl.</p>

<h2>Kurven</h2>
<p>Kurven på forsiden regner jobtemperaturen ud måned for måned med de samme regler. Nyhedstrykket findes kun for den aktuelle måned og tæller neutralt bagud i tid.</p>

<h2>Forbehold</h2>
<ul>
<li>En a-kasse svarer kun groft til et fag. Mange a-kasser har medlemmer fra flere fag.</li>
<li>Jobtemperaturen viser, om det går dårligere i fag, der er udsat for AI. Det kan ikke bevise, at AI er årsagen. Fx kan færre offentlige ansættelser eller en svag økonomi også ramme kontor- og akademikerfag.</li>
<li>Ledighed og ledige stillinger påvirkes af økonomien, renten og mange andre ting – ikke kun af AI. Derfor sammenligner vi to grupper af fag i stedet for at se på det samlede niveau.</li>
<li>Hvilke fag der er “meget” og “lidt” udsat for AI, er et skøn baseret på, hvor meget af arbejdet der foregår ved en skærm med tekst og tal.</li>
<li>Tallene fra Danmarks Statistik er foreløbige og kan blive justeret.</li>
<li>Nyhedstrykket måler omtale, ikke virkelighed. Derfor vejer det mindst.</li>
</ul>

<h2>Opdatering og datakilder</h2>
<p>Data hentes automatisk flere gange i døgnet. Hvis en kilde ikke svarer, bruger vi de seneste gyldige tal og viser deres dato.</p>
${kildeStatus()}
<p>Alle tal fra Danmarks Statistik er udgivet under <a href="https://creativecommons.org/licenses/by/4.0/deed.da">CC BY 4.0</a>. Du kan hente dataene som <a href="/data/barometer.json">JSON</a>.</p>
</div>`,
});

// 404
side({ url: '/404.html', title: 'Siden findes ikke – Tager AI mit job?', description: 'Siden findes ikke.', body: `<h1>Siden findes ikke</h1><p><a href="/">Gå til forsiden</a></p>` });

// Filer
writeFileSync(`${DIST}/robots.txt`, `User-agent: *\n${site.indeksering ? 'Allow: /' : 'Disallow: /'}\n\nSitemap: ${site.url}/sitemap.xml\n`);
writeFileSync(`${DIST}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map((s) => `<url><loc>${s.loc}</loc><lastmod>${s.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
if (site.domæne) writeFileSync(`${DIST}/CNAME`, site.domæne + '\n');
// Favicon: samme måler som logoet, på hvid baggrund.
writeFileSync(`${DIST}/favicon.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#fff"/><g transform="translate(2 6) scale(.14)">${logoMaaler().replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/var\(--mark\)/g, '#1f2428').replace(/ class="viser"/, '').replace(/style="[^"]*"/, (m) => `transform="rotate(${m.match(/rotate\(([-\d.]+)deg\)/)[1]} 100 100)"`)}</g></svg>`);
// Delingsbillede: reserven fra src/ kopieres først. scripts/og-image.mjs tager bagefter et skærmbillede
// af dist/og.html, så billedet altid følger sidens design og barometerets aktuelle værdi.
copyFileSync(p('src/og-image.png'), `${DIST}/og-image.png`);
{
  const v = baro?.vaerdi ?? 50;
  const ogCss = `${css.replace(/url\(\/fonts\//g, 'url(fonts/')}
html,body{width:1200px;height:630px;overflow:hidden;min-height:0}
body{display:block;background:#fff linear-gradient(180deg,var(--tint) 0,#fff 520px) no-repeat}
.og{box-sizing:border-box;width:1200px;height:630px;padding:64px 72px;display:grid;grid-template-columns:1fr 460px;gap:40px;align-items:center}
.og-venstre{display:flex;flex-direction:column;height:100%}
.og-logo{display:flex;align-items:center;gap:14px;font-weight:700;font-size:26px}
.og h1{font-size:92px;line-height:1.02;margin:auto 0 18px}
.og-sub{font-size:28px;color:var(--muted);margin:0 0 auto}
.og-url{font-size:26px;font-weight:600;color:var(--text);margin:0}
.og-hoejre{display:flex;flex-direction:column;align-items:center;gap:18px;background:#fff;border:1px solid var(--line);border-radius:36px;padding:40px 36px 36px}
.og-hoejre .baro-value{justify-content:center}
.og-label{align-self:flex-start;font-size:18px;margin:0 0 -4px}
.og-hoejre .baro-num{font-size:120px}
.og-hoejre .baro-max{font-size:26px}
.og-hoejre .baro-level{font-size:24px;padding:8px 20px}`;
  writeFileSync(`${DIST}/og.html`, `<!doctype html><html lang="da"><head><meta charset="utf-8"><style>${ogCss}</style></head>
<body${baro ? ` data-niveau="${NIVEAU_KLASSE[baro.niveau]}"` : ''}><div class="og">
<div class="og-venstre">
<div class="og-logo">${logoMaaler(64)}</div>
<h1>Tager AI mit job?</h1>
<p class="og-sub">Opdateres automatisk med tal fra Danmarks Statistik</p>
<p class="og-url">tageraimitjob.dk</p>
</div>
<div class="og-hoejre">
<p class="baro-label og-label">Status lige nu</p>
${maalerSvg({ vaerdi: v, bredde: 380, streg: 26 })}
${baro ? `<div class="baro-value"><span class="tal"><span class="baro-num">${v}</span><span class="baro-max">af 100</span></span><span class="baro-level">${baro.niveau}</span></div>` : ''}
</div>
</div></body></html>`);
}
mkdirSync(`${DIST}/fonts`, { recursive: true });
copyFileSync(p('src/fonts/inter.woff2'), `${DIST}/fonts/inter.woff2`);
copyFileSync(p('src/fonts/newsreader.woff2'), `${DIST}/fonts/newsreader.woff2`);
mkdirSync(`${DIST}/data`, { recursive: true });
if (existsSync(p('data/barometer.json'))) copyFileSync(p('data/barometer.json'), `${DIST}/data/barometer.json`);

console.log(`Bygget ${sitemap.length + 1} sider i dist/`);
