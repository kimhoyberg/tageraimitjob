// Midlertidig: afprøver kandidat-feeds.
import { hentFeed } from './lib/news.mjs';
const kandidater = {
  'A4 Arbejdsliv': ['https://www.a4arbejdsliv.dk/rss', 'https://www.a4arbejdsliv.dk/feed', 'https://www.a4arbejdsliv.dk/rss.xml'],
  'Altinget Arbejdsmarked': ['https://www.altinget.dk/arbejdsmarked/rss', 'https://www.altinget.dk/rss/arbejdsmarked', 'https://www.altinget.dk/rss'],
  'Ingeniøren': ['https://ing.dk/rss', 'https://ing.dk/rss/nyheder', 'https://ing.dk/feed'],
  'TV 2': ['https://feeds.tv2.dk/nyhederne_seneste/rss', 'https://nyheder.tv2.dk/rss', 'https://feeds.tv2.dk/nyheder/rss'],
  'Børsen': ['https://borsen.dk/rss', 'https://borsen.dk/rss/nyheder', 'https://borsen.dk/feed'],
};
for (const [navn, urls] of Object.entries(kandidater)) {
  for (const u of urls) {
    try {
      const items = await hentFeed(u);
      const dage = items.filter((i) => i.date).map((i) => Date.parse(i.date));
      const span = dage.length ? ((Math.max(...dage) - Math.min(...dage)) / 3.6e6).toFixed(1) : '?';
      console.log(`OK  ${navn} ${u}: ${items.length} artikler over ${span} timer. Fx: ${items[0].title.slice(0, 70)}`);
    } catch (e) { console.log(`ERR ${navn} ${u}: ${e.message}`); }
  }
}
// Hvor hurtigt udskiftes de nuværende feeds?
for (const u of ['https://www.dr.dk/nyheder/service/feeds/senestenyt', 'https://www.dr.dk/nyheder/service/feeds/penge', 'https://www.version2.dk/rss', 'https://www.computerworld.dk/rss/all', 'https://www.berlingske.dk/content/rss', 'https://politiken.dk/rss/senestenyt.rss']) {
  try { const it = await hentFeed(u); const d = it.filter((i) => i.date).map((i) => Date.parse(i.date)); console.log(`NU  ${u}: ${it.length} over ${((Math.max(...d) - Math.min(...d)) / 3.6e6).toFixed(1)} timer`); } catch (e) { console.log('ERR', u, e.message); }
}
