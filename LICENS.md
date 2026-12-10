# Licens

Projektet har to slags indhold med hver sin licens.

## Koden er fri (MIT)

Al kildekode må frit bruges, kopieres, ændres og deles, også kommercielt, så længe ophavs- og licensteksten i [LICENSE](LICENSE) følger med. Det gælder:

- `scripts/` (hentning, beregning, byg og tjek)
- `.github/workflows/`
- `src/style.css`
- `package.json` og konfigurationsfilerne i `config/` (undtagen tekster, se nedenfor)

## Teksterne er forbeholdt

Alle tekster og redaktionelt indhold er © Kim / OffMode. Alle rettigheder forbeholdes. Det må ikke kopieres eller genbruges uden tilladelse. Korte citater med kildeangivelse og link til tageraimitjob.dk er i orden. Det gælder:

- `content/` (sidetekster, guides og forklaringer)
- teksterne i `data/jobs.json`, `data/uddannelser.json` og `data/skift.json`, herunder vurderinger, kendetegn og råd
- metodebeskrivelsen og de øvrige tekster, som `scripts/build.mjs` sætter ind på siden
- navnet *Tager AI mit job* og logoet

Spørgsmål om brug af teksterne: hey@kimhoyberg.com

## Andres indhold

Noget i repoet er ikke vores og følger sin egen licens:

- **Tal fra Danmarks Statistik** (`data/`): [CC BY 4.0](https://www.dst.dk/da/presse/kildeangivelse).
- **ILO's indeks for udsathed** (`config/udsathed.json`): Gmyrek m.fl. (2025), ILO Working Paper 140, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Tal fra Uddannelses- og Forskningsstyrelsen** (`data/uddannelser.json`): offentlige data, gengivet med kildeangivelse.
- **Nyhedsoverskrifter og links** (`data/news-archive.json`): tilhører de enkelte medier.
- **Skrifttyperne Inter og Newsreader** (`src/fonts/`): [SIL Open Font License](src/fonts/OFL.txt).
