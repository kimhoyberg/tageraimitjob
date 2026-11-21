// Engangs-probe: afprøver datakilder og skriver resultat til loggen.
const DST = 'https://api.statbank.dk/v1';
const j = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(r.status + ' ' + u); return r.json(); };

async function dst() {
  const tables = await j(`${DST}/tables?format=JSON&lang=da`);
  console.log('DST antal tabeller:', tables.length);
  const hit = tables.filter(t => /ledig|a-kasse|arbejdsløs|stilling|beskæftig/i.test(t.text));
  for (const t of hit) console.log(`  ${t.id} | ${t.text} | ${t.firstPeriod}-${t.latestPeriod} | opd ${t.updated}`);
  for (const id of ['AUF01','AUF02','AUF03','AULK01','AUP01','AUP02','LS01','LS02']) {
    try {
      const info = await j(`${DST}/tableinfo/${id}?format=JSON&lang=da`);
      console.log(`\n== ${id}: ${info.text} (opd ${info.updated})`);
      for (const v of info.variables) {
        const vals = v.values.map(x => `${x.id}=${x.text}`);
        console.log(`  ${v.id} [${v.values.length}]: ${vals.length > 60 ? vals.slice(0,5).join('; ') + ' ... ' + vals.slice(-3).join('; ') : vals.join('; ')}`);
      }
    } catch (e) { console.log(`\n== ${id}: FEJL ${e.message}`); }
  }
}

const feeds = {
  'DR senestenyt': 'https://www.dr.dk/nyheder/service/feeds/senestenyt',
  'DR allenyheder': 'https://www.dr.dk/nyheder/service/feeds/allenyheder',
  'DR penge': 'https://www.dr.dk/nyheder/service/feeds/penge',
  'Version2': 'https://www.version2.dk/rss',
  'Version2 alt': 'https://www.version2.dk/it-nyheder/rss',
  'Computerworld': 'https://www.computerworld.dk/rss/all',
  'Computerworld alt': 'https://www.computerworld.dk/rss',
  'Finans': 'https://finans.dk/rss',
  'Berlingske': 'https://www.berlingske.dk/content/rss',
  'Politiken': 'https://politiken.dk/rss/senestenyt.rss',
  'Google News': 'https://news.google.com/rss/search?q=%22kunstig+intelligens%22+job&hl=da&gl=DK&ceid=DK:da',
};
async function rss() {
  console.log('\n== RSS');
  for (const [n, u] of Object.entries(feeds)) {
    try {
      const r = await fetch(u, { headers: { 'user-agent': 'tageraimitjob-bot/0.1' } });
      const t = await r.text();
      const items = (t.match(/<item[\s>]/g) || []).length + (t.match(/<entry[\s>]/g) || []).length;
      const title = (t.match(/<item[\s\S]*?<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) || [])[1];
      const date = (t.match(/<pubDate>([^<]+)/) || [])[1];
      console.log(`  ${n}: HTTP ${r.status}, ${items} items, første: ${title?.slice(0,80)} | ${date}`);
    } catch (e) { console.log(`  ${n}: FEJL ${e.message}`); }
  }
}
await dst().catch(e => console.log('DST FEJL', e));
await rss();
