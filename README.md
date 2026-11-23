# Tager AI mit job?

Kildekoden til [tageraimitjob.dk](https://tageraimitjob.dk) – en rolig og ærlig oversigt over AI og jobmarkedet i Danmark, med den automatiske **jobtemperatur** på forsiden ("Status lige nu").

Siden er helt statisk (ren HTML og CSS, ingen JavaScript-biblioteker). En GitHub Action henter data, regner barometeret ud, gemmer resultatet i `data/` og publicerer siden på GitHub Pages.

## Mapper

| Mappe | Indhold |
|---|---|
| `config/barometer.json` | A-kasser, brancher, vægte og skala for barometeret |
| `config/nyheder.json` | RSS-kilder og nøgleord til nyhedslisten |
| `config/site.json` | Domæne og evt. GoatCounter-kode (cookiefri statistik) |
| `content/fag/*.json` | Én fil pr. fag ("Vil AI erstatte …?") |
| `content/sider.mjs` | Tekster til "Job AI ikke kan overtage", "Lær at bruge AI" og "Hvad betyder det?" |
| `data/` | Hentede data og beregnet barometer (skrives automatisk – ret ikke i hånden) |
| `scripts/` | Hentning (`fetch-data.mjs`), byg (`build.mjs`) og tjek (`check-status.mjs`) |
| `src/` | CSS og skrifttyperne Inter og Newsreader (`fonts/`, SIL Open Font License). Logo og favicon tegnes af `build.mjs` (måleren). `og-image.png` er kun en reserve – se nedenfor. |

## Sådan kører dataopdateringen

- Workflowet `.github/workflows/update.yml` kører **hver time**, ved hvert push og manuelt via *Actions → Opdater data og publicér → Run workflow*.
- Det henter fra Danmarks Statistik (AUF01, AUP01, LSK11) og RSS fra DR, Version2, Computerworld, Berlingske, Politiken, TV 2, Altinget (arbejdsmarked), Ingeniøren og Børsen – kun mediernes egne, offentlige RSS-feeds.
- Resultatet gemmes i `data/` og committes automatisk. Derefter bygges og publiceres siden.
- Fejler en kilde, bruges de senest gemte data for den kilde. Siden går ikke i stykker.

## Sådan ser du, om den fejler

- Fanen **Actions** på GitHub: en rød kørsel betyder, at mindst én kilde fejlede. Trinnet *Tjek datakilder* viser hvilken.
- GitHub sender som standard en mail, når et planlagt workflow fejler.
- `data/status.json` viser for hver kilde, hvornår den sidst virkede, og den seneste fejl.
- Undersiden "Sådan beregnes barometeret" viser også status for hver kilde.

## Sådan skriver du ugens overblik

Ret filen `content/ugens-overblik.md` – det kan gøres direkte på GitHub (blyantikonet):

```
---
dato: 2026-11-23
---

Et par linjer om ugens vigtigste nyheder. **Fed tekst** og [links](https://eksempel.dk) virker.

Tom linje giver nyt afsnit.
```

Teksten vises øverst på nyhedssiden og over nyhederne på forsiden. Er teksten tom, vises feltet ikke. Siden opdateres automatisk ved næste kørsel (højst en time), eller med det samme når du gemmer.

## Sådan tilføjer du et nyt fag

Sæt `gruppe` til `delvist` eller `nej` (styrer overskriften på oversigten "Hvilke job kan AI erstatte?"), og brug evt. `seOgsaa` med andre fags slugs for et "Se også"-link. FAQ-spørgsmålet "Kan AI erstatte [fag]?" tilføjes automatisk. Deler faget a-kasse eller branche med et andet fag, forklarer siden selv, hvorfor tallene er ens.


1. Kopiér en fil i `content/fag/`, fx `revisorer.json`, til `content/fag/sygeplejersker.json`.
2. Ret `slug` (bruges i URL'en – kun små bogstaver, tal og bindestreg; skriv `oe` for ø osv.), `fag`, `title`, `description`, `kortSvar`, `tekst` og `faq`.
3. Sæt `akasse.kode` til den a-kasse, der passer bedst (koderne står i tabel AUF01 i Statistikbanken, fx `06` = Din Sundhedsfaglige A-kasse). Fjern `akasse`, hvis ingen passer.
4. Commit og push. Siden, sitemap og links bygges automatisk.

## Sådan publicerer du siden


Én gang:

1. Flet koden ind i `main`.
2. På GitHub: *Settings → Pages → Build and deployment → Source:* vælg **GitHub Actions**.
3. Under *Settings → Pages → Custom domain* skriv `tageraimitjob.dk` og slå *Enforce HTTPS* til, når det bliver muligt.
4. Hos din DNS-udbyder: opret A-poster for `tageraimitjob.dk` til `185.199.108.153`, `185.199.109.153`, `185.199.110.153` og `185.199.111.153`, og en CNAME-post for `www` til `<dit-brugernavn>.github.io`.
5. Kør workflowet manuelt én gang (*Actions → Run workflow*).

Derefter publiceres siden automatisk ved hver opdatering.

## Delingsbilledet

Billedet, der vises, når siden deles på fx LinkedIn og Facebook, laves automatisk ved hver opdatering: `build.mjs` skriver `dist/og.html` i sidens design med barometerets aktuelle værdi, og `scripts/og-image.mjs` tager et skærmbillede af den med Chrome. Ændrer du designet, følger billedet med. Fejler det, bruges reservebilledet `src/og-image.png`.

## Cookiefri statistik (valgfrit)

Opret en gratis konto på [goatcounter.com](https://www.goatcounter.com), og skriv din kode i `config/site.json` under `goatcounter`. GoatCounter bruger ingen cookies, så der kræves ikke en cookiebanner.

## Lokalt

Kræver Node 20 eller nyere. Ingen afhængigheder.

```bash
npm run data    # hent data og beregn barometeret
npm run build   # byg siden til dist/
npm run serve   # vis siden lokalt
```
