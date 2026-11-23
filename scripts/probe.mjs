// Midlertidig: afprøver kandidat-feeds og viser, hvad der faktisk kommer tilbage.
const kandidater = [
  'https://feeds.tv2.dk/nyhederne_seneste/rss', 'https://feeds.tv2.dk/nyheder/rss', 'https://nyheder.tv2.dk/rss',
  'https://feeds.services.tv2.dk/api/feeds/nyheder/rss', 'https://tv2.dk/rss',
  'https://finans.dk/rss', 'https://finans.dk/rss/seneste', 'https://finans.dk/service/rss',
  'https://www.a4nu.dk/rss', 'https://www.a4nu.dk/feed', 'https://www.a4nu.dk/rss.xml',
  'https://www.a4arbejdsliv.dk/rss', 'https://www.a4arbejdsliv.dk/feed',
  'https://www.altinget.dk/rss',
];
for (const u of kandidater) {
  try {
    const r = await fetch(u, { redirect: 'follow', headers: { 'user-agent': 'tageraimitjob.dk nyhedsoversigt' }, signal: AbortSignal.timeout(20000) });
    const t = await r.text();
    const items = (t.match(/<item[\s>]/g) || []).length, entries = (t.match(/<entry[\s>]/g) || []).length;
    console.log(`${r.status} ${r.headers.get('content-type')} items=${items} entries=${entries} ${u} -> ${r.url}\n   ${t.slice(0, 160).replace(/\s+/g, ' ')}`);
  } catch (e) { console.log(`ERR ${u}: ${e.message} ${e.cause?.code ?? ''}`); }
}
