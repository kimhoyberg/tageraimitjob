import { tabelInfo, hentTabel } from './lib/dst.mjs';
for (const id of ['AUP03', 'LSK11', 'LSK14', 'LSK15']) {
  try {
    const info = await tabelInfo(id);
    console.log(`\n== ${id}: ${info.text}`);
    for (const v of info.variables) console.log(`  ${v.id}${v.time ? ' (tid)' : ''} [${v.values.length}]: ${v.values.slice(0, 30).map((x) => `${x.id}=${x.text}`).join('; ')}`);
  } catch (e) { console.log(id, 'FEJL', e.message); }
}
try {
  const { rows } = await hentTabel('AUP03', { AKASSE: ['15', '39', '41', '48', '43', '44', '06', '26', 'TOT'] });
  for (const r of rows.filter((r) => r.tid === '2025M09' || r.tid === '2026M09')) console.log(JSON.stringify(r));
} catch (e) { console.log('AUP03 data FEJL', e.message); }
