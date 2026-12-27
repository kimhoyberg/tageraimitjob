// Hvornår en fejlende kilde skal gøre kørslen på GitHub rød (så GitHub sender en mail).
// Alarmen går én gang pr. nedbrud og derefter højst en gang om ugen, så det samme nedbrud ikke giver flere mails om dagen.
const GRAENSE_TIMER = 24;
// Danmarks Statistiks tal kommer højst en gang om måneden, så et nedbrud hos dem må vare længere, før alarmen går.
// Andre fejl i deres tabeller (fx HTTP 404 eller en ændret tabel) følger den almindelige grænse.
const GRAENSE_DST_NEDE = 72;
const PAAMINDELSE_TIMER = 7 * 24;

const timerSiden = (iso) => (Date.now() - Date.parse(iso)) / 3.6e6;
export const fejletTimer = (s) => timerSiden(s.foersteFejl);
export const serverNede = (fejl) => /fetch failed|timeout|HTTP 5/.test(fejl ?? '');
export const dstNede = (navn, s) => !s.ok && navn.startsWith('Danmarks Statistik') && serverNede(s.fejl);
// Har kilden fejlet længere, end den må? En ulæselig dato tæller som ja.
export const forLaenge = (navn, s) => !s.ok && !(fejletTimer(s) < (dstNede(navn, s) ? GRAENSE_DST_NEDE : GRAENSE_TIMER));

// Kaldes af fetch-data.mjs, før status gemmes. Skal der meldes, får alle kilder, der har fejlet for længe, samme
// tidspunkt i "meldt", så næste påmindelse kommer samlet. Ellers beholdes det gamle tidspunkt.
export function planlaegAlarm(status, nu) {
  const for_laenge = [...Object.entries(status.kilder), ...Object.entries(status.feeds)].filter(([n, s]) => forLaenge(n, s)).map(([, s]) => s);
  if (for_laenge.some((s) => !(timerSiden(s.meldt) < PAAMINDELSE_TIMER))) for_laenge.forEach((s) => { s.meldt = nu; });
}
// Blev der meldt i denne kørsel? Hentningen ligger få minutter før tjekket.
export const meldesNu = (s) => !(timerSiden(s.meldt) > 20 / 60);
