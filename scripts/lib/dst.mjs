// Hentning fra Danmarks Statistiks Statistikbank-API (gratis, ingen nøgle, CC BY 4.0).
const API = 'https://api.statbank.dk/v1';

// Ventetid før hvert nyt forsøg. Korte udfald hos Danmarks Statistik skal ikke gøre kørslen rød.
const PAUSER = [5_000, 15_000];
// Svarer serveren slet ikke efter alle forsøg, prøver resten af kørslen kun én gang pr. kald, så den ikke trækker ud.
let nede = false;

async function hent(url, body) {
  for (let forsoeg = 0; ; forsoeg++) {
    let fejl;
    try {
      const res = await fetch(url, {
        method: body ? 'POST' : 'GET',
        headers: { 'content-type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60_000),
      });
      if (res.ok) { nede = false; return res; }
      fejl = new Error(`HTTP ${res.status} fra ${url}: ${(await res.text()).slice(0, 200)}`);
      // 4xx er en fejl i vores forespørgsel (fx en ændret tabel). Den bliver ikke bedre af at prøve igen.
      if (res.status < 500 && res.status !== 429) throw Object.assign(fejl, { endelig: true });
    } catch (e) {
      if (e.endelig) throw e;
      fejl = e;
    }
    // dstNede: slet ingen forbindelse. En serverfejl på en enkelt tabel (HTTP 5xx) tæller ikke som nedbrud.
    if (nede || forsoeg >= PAUSER.length) { nede = true; throw Object.assign(fejl, { dstNede: fejl.message === 'fetch failed' }); }
    await new Promise((ok) => setTimeout(ok, PAUSER[forsoeg]));
  }
}

export async function tabelInfo(tabel) {
  return (await hent(`${API}/tableinfo/${tabel}?format=JSON&lang=da`)).json();
}

/**
 * Henter en tabel. `valg` angiver værdier for udvalgte variabler ({ AKASSE: ['15','43'] }).
 * Alle andre variabler (undtagen tid) får deres første værdi, som i Statistikbanken er "i alt".
 * Returnerer rækker: [{ <VARIABEL>: kode, ..., tid: '2026M09', vaerdi: 1234 }]
 */
export async function hentTabel(tabel, valg = {}) {
  const info = await tabelInfo(tabel);
  const variables = info.variables.map((v) => {
    if (v.time) return { code: v.id, values: ['*'] };
    if (valg[v.id]) return { code: v.id, values: valg[v.id] };
    return { code: v.id, values: [v.values[0].id] };
  });
  const res = await hent(`${API}/data`, {
    table: tabel, format: 'CSV', lang: 'da', delimiter: 'Semicolon', valuePresentation: 'Code', variables,
  });
  const linjer = (await res.text()).replace(/^﻿/, '').trim().split(/\r?\n/);
  const hoved = linjer.shift().split(';').map((h) => h.trim().toUpperCase());
  const tidVar = info.variables.find((v) => v.time).id.toUpperCase();
  const rows = [];
  for (const linje of linjer) {
    const felter = linje.split(';');
    const raa = felter[felter.length - 1].trim().replace(/\s/g, '').replace(',', '.');
    const vaerdi = Number(raa);
    if (raa === '' || raa === '..' || !Number.isFinite(vaerdi)) continue;
    const row = { vaerdi };
    hoved.slice(0, -1).forEach((h, i) => { row[h === tidVar ? 'tid' : h] = felter[i].trim(); });
    rows.push(row);
  }
  if (!rows.length) throw new Error(`Ingen tal i svaret fra ${tabel}`);
  return { info, rows };
}
