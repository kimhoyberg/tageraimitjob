// Henter RSS fra danske medier og finder artikler om AI og arbejde.
// Vi gemmer kun titel, link, kilde og dato, aldrig artikeltekst.

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function rens(s = '') {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
}

const felt = (xml, navn) => {
  const m = new RegExp(`<${navn}(?:\\s[^>]*)?>([\\s\\S]*?)</${navn}>`, 'i').exec(xml);
  return m ? rens(m[1]) : '';
};

export function parseRss(xml) {
  const items = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const x = m[0];
    const title = felt(x, 'title');
    let link = felt(x, 'link') || felt(x, 'guid');
    const dato = felt(x, 'pubDate') || felt(x, 'dc:date');
    const t = Date.parse(dato);
    if (!title || !/^https?:\/\//.test(link)) continue;
    items.push({ title, link, description: felt(x, 'description'), date: Number.isFinite(t) ? new Date(t).toISOString() : null });
  }
  return items;
}

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const BOGSTAV = 'a-zA-ZæøåÆØÅéÉäöüÄÖÜ0-9';

export function lavFilter(cfg) {
  // Ord matches fra ordets start (fx "fyring" rammer "fyringer", men "løn" rammer ikke "kølon").
  const start = (ord, flag) => new RegExp(`(^|[^${BOGSTAV}])(${ord.map(escRe).join('|')})`, flag);
  const ai = start(cfg.aiOrd, 'i');
  const aiStore = new RegExp(`(^|[^${BOGSTAV}])(${cfg.aiOrdStoreBogstaver.map(escRe).join('|')})(?![${BOGSTAV}])`);
  const job = start(cfg.jobOrd, 'i');
  // Ord, der også tæller inde i sammensatte ord (fx "branche" i "modelbranchen").
  const jobIndeni = cfg.jobOrdIndeni?.length ? new RegExp(cfg.jobOrdIndeni.map(escRe).join('|'), 'i') : null;
  const udeluk = cfg.udelukOrd?.length ? start(cfg.udelukOrd, 'i') : null;
  const filter = (item) => {
    if (udeluk?.test(item.title)) return false;
    const erAI = (t) => ai.test(t) || aiStore.test(t);
    const erJob = (t) => job.test(t) || !!jobIndeni?.test(t);
    const hele = `${item.title} ${item.description}`;
    // Enten handler overskriften om AI, og overskrift eller manchet om job,
    // eller overskriften handler om job, og manchetten om AI (fx "Tendens i jobannoncer …" med "kunstig intelligens" i manchetten).
    return (erAI(item.title) && erJob(hele)) || (erJob(item.title) && erAI(item.description || ''));
  };
  // Bruges til mellemoverskrifter: handler overskriften om AI, og står der noget om job i en mellemoverskrift?
  filter.overskriftOmAI = (titel) => !udeluk?.test(titel) && (ai.test(titel) || aiStore.test(titel));
  filter.omJob = (tekst) => job.test(tekst) || !!jobIndeni?.test(tekst);
  return filter;
}

// Nævner overskrift eller manchet AI? Bruges kun til loggen.
export function lavAiFilter(cfg) {
  const ai = new RegExp(`(^|[^${BOGSTAV}])(${cfg.aiOrd.map(escRe).join('|')})`, 'i');
  const aiStore = new RegExp(`(^|[^${BOGSTAV}])(${cfg.aiOrdStoreBogstaver.map(escRe).join('|')})(?![${BOGSTAV}])`);
  return (i) => { const t = `${i.title} ${i.description}`; return ai.test(t) || aiStore.test(t); };
}

// Bruges til også at rydde allerede gemte artikler, når udelukkelsesordene ændres.
export function lavUdeluk(cfg) {
  if (!cfg.udelukOrd?.length) return () => false;
  const re = new RegExp(`(^|[^${BOGSTAV}])(${cfg.udelukOrd.map(escRe).join('|')})`, 'i');
  return (titel) => re.test(titel);
}

export async function hentFeed(url) {
  const res = await fetch(url, {
    headers: { 'user-agent': 'tageraimitjob.dk nyhedsoversigt (+https://tageraimitjob.dk/sadan-beregnes-barometeret/)' },
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const items = parseRss(await res.text());
  if (!items.length) throw new Error('Ingen artikler i feedet');
  return items;
}

// Mediets eget artikelnummer, hvis det står i adressen (fx computerworld.dk/art/298147/… og avisen.dk/…_846241.aspx).
// Nummeret er det samme, selvom mediet skriver en helt ny overskrift. null, når adressen ikke har et nummer.
export function artikelNr(link) {
  try {
    const { hostname, pathname } = new URL(link);
    const m = /\/(\d{5,})(?=\/|$)|_(\d{5,})\.aspx$/.exec(pathname);
    return m ? `${hostname}/${m[1] ?? m[2]}` : null;
  } catch { return null; }
}

// To overskrifter regnes for samme artikel, hvis de næsten har de samme ord (fx når et medie retter
// et ord i overskriften, eller når Version2 og Ingeniøren bringer samme artikel).
const ordI = (t) => new Set(t.toLowerCase().replace(/[^a-z0-9æøåéäöü]+/g, ' ').trim().split(' ').filter((o) => o.length > 1));
export function sammeArtikel(a, b) {
  if (a.link && a.link === b.link) return true;
  const nr = artikelNr(a.link);
  if (nr && nr === artikelNr(b.link)) return true;
  const x = ordI(a.title), y = ordI(b.title);
  // Korte overskrifter skal være helt ens. Ét ords forskel kan være en helt anden historie.
  if (x.size < 6 || y.size < 6) return [...x].sort().join(' ') === [...y].sort().join(' ');
  let faelles = 0;
  for (const o of x) if (y.has(o)) faelles++;
  return faelles / (x.size + y.size - faelles) >= 0.75;
}

// Samme historie hos to medier, selvom overskrifterne er forskellige (fx når DR og Berlingske skriver om det samme).
// Kravet er tre fælles ord med betydning inden for halvandet døgn. Bruges kun til visningen, arkivet beholder begge artikler.
const FYLDORD = new Set('ai og på er en et at de den det der som for til af med vil kan har ikke din dit dine vi du man om fra så nu mere hvad hvor hvordan skal bliver blive få får nye ny nyt selv sig deres sin sit men når efter over ved mange flere her hun han jeg eller også siger være var blev alle år ud op ind ned mod'.split(' '));
const betydningsord = (t) => [...ordI(t.replace(/kunstige? intelligens/gi, 'AI'))].filter((o) => !FYLDORD.has(o));
export function sammeHistorie(a, b) {
  if (a.source === b.source) return false;
  if (!(Math.abs(Date.parse(a.date || a.firstSeen) - Date.parse(b.date || b.firstSeen)) <= 36 * 3.6e6)) return false;
  const y = new Set(betydningsord(b.title));
  return betydningsord(a.title).filter((o) => y.has(o)).length >= 3;
}

// Adressen uden sporing (?utm_source=…), så samme artikel kan genkendes i config/nyheder.json.
export const renLink = (link) => link.split(/[?#]/)[0].replace(/\/$/, '');

// Mellemoverskrifterne i en artikel. Nogle gange handler artiklen om job, uden at overskrift eller manchet fortæller det.
// Alt efter "Mere fra …" er links til andre artikler og tæller ikke med. Teksten gemmes ikke.
export function mellemrubrikker(html) {
  const alle = [...html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').matchAll(/<h[2-4](?:\s[^>]*)?>([\s\S]*?)<\/h[2-4]>/gi)].map((m) => rens(m[1])).filter(Boolean);
  const slut = alle.findIndex((t) => /^(mere fra|læs også)/i.test(t));
  return slut < 0 ? alle : alle.slice(0, slut);
}
