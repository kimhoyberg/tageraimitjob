// Henter RSS fra danske medier og finder artikler om AI og arbejde.
// Vi gemmer kun titel, link, kilde og dato – aldrig artikeltekst.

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
  const udeluk = cfg.udelukOrd?.length ? start(cfg.udelukOrd, 'i') : null;
  return (item) => {
    if (udeluk?.test(item.title)) return false;
    // AI-ordet skal stå i overskriften; job-ordet må stå i overskrift eller manchet.
    return (ai.test(item.title) || aiStore.test(item.title)) && job.test(`${item.title} ${item.description}`);
  };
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
