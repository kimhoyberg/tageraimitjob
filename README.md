# Tager AI mit job?

Kildekoden til [tageraimitjob.dk](https://tageraimitjob.dk): en rolig og ærlig oversigt over AI og jobmarkedet i Danmark, med den automatiske **jobtemperatur** på forsiden ("Status lige nu").

Siden er helt statisk (ren HTML og CSS, ingen JavaScript-biblioteker). En GitHub Action henter data, regner barometeret ud, gemmer resultatet i `data/` og publicerer siden på GitHub Pages.

## Mapper

| Mappe | Indhold |
|---|---|
| `config/barometer.json` | Jobtemperaturen: grundlag før ChatGPT, vægte, niveauer, brancher og tal for AI's tidsbesparelse |
| `config/udsathed.json` | Kobling mellem a-kasser og ILO's indeks for, hvor udsatte fag er for AI |
| `config/nyheder.json` | RSS-kilder og nøgleord til nyhedslisten. Alle fundne artikler gemmes for altid i `data/news-archive.json`. Nyhedssiden viser det seneste år, forsiden de 5 nyeste, og `/nyheder/<år>/` viser alle artikler fra hvert år. `"abonnement": true` på en kilde giver mærket "Kræver abonnement" og `"abonnement": "måske"` mærket "Kan kræve abonnement". Med `"betalingsmurTegn"` (fx `"paywall-form"` for Ingeniøren og Version2 `"paywall-container"` for Berlingske, `"\"isPremium\":true"` for Politiken, `"\"isAccessibleForFree\":false"` for Computerworld og Kommunen.dk, `"id=\"paywall\""` for Børsen og `"PaywallLogin"` for Altinget) tjekkes hver ny artikel én gang, så mærket kun sættes på artikler, der faktisk er bag betalingsmur. Findes samme artikel flere steder, vises den mest frie udgave, også selvom den gratis udgaves egen overskrift og manchet ikke ville have klaret filteret. Næsten ens overskrifter vises kun én gang, og det samme gælder artikler med samme artikelnummer i adressen (fx Computerworld), også når mediet har skrevet en ny overskrift. En artikel kommer med, hvis overskriften har et AI-ord og overskrift eller manchet et job-ord, eller hvis overskriften har et job-ord og manchetten et AI-ord. Ord i `jobOrdIndeni` (fx "branche") tæller også inde i sammensatte ord som "modelbranchen". |
| `config/site.json` | Domæne og evt. GoatCounter-kode (cookiefri statistik) |
| `data/jobs.json` | Alle job på "Dit fag", én post pr. job, som bliver til siden `/fag/<id>/` (rettes i hånden) |
| `data/uddannelser.json` | Uddannelserne på "Dit fag", én post pr. uddannelse, som bliver til siden `/uddannelse/<id>/` (rettes i hånden) |
| `IDEER.md` | Idéer, åbne beslutninger og ting at følge op på |
| `content/guides.mjs` | Guides og artikler under "Guides" (oversigt, "Hvad kan AI nu?", "Hvad ved vi om AI og job?", eksperternes citater og Nationalbankens analyse). Guiden "Søg job med AI" ligger i `content/sider.mjs` |
| `content/sider.mjs` | Tekster til "Job AI ikke kan overtage", "Lær at bruge AI" og "Hvad betyder det?" |
| `data/` | Hentede data og beregnet barometer (skrives automatisk, ret ikke i hånden). Undtagelse: `jobs.json` og `uddannelser.json` |
| `scripts/` | Hentning (`fetch-data.mjs` hver halve time, `hent-uddannelser.mjs` hver mandag, `hent-dst.mjs` og `reserve/` på din egen computer), byg (`build.mjs`) og tjek (`check-status.mjs`) |
| `src/` | CSS og skrifttyperne Inter og Newsreader (`fonts/`, SIL Open Font License). Logo og favicon tegnes af `build.mjs` (måleren). `og-image.png` er kun en reserve, se nedenfor. |

## Sådan kører dataopdateringen

- Workflowet `.github/workflows/update.yml` forsøger at køre **hver halve time** (GitHub springer ofte planlagte kørsler over, når deres servere har travlt), ved hvert push og manuelt via *Actions → Opdater data og publicér → Run workflow*.
- Er der ingen nye data, og er siden allerede udgivet i dag med samme indhold, stopper kørslen efter hentningen (ca. 1 minut). Ellers bygges og udgives siden. Manuelle kørsler og push bygger altid.
- Det henter fra Danmarks Statistik (AUF01, AUP01, AUP03, LSK14, ITAV28, KV2AI2) og Eurostat, og RSS fra DR, TV 2, Version2, Computerworld, Berlingske, Politiken, Altinget (arbejdsmarked), Ingeniøren, Børsen, Folkeskolen, Fagbladet 3F, Avisen.dk og Kommunen.dk. Kun mediernes egne, offentlige RSS-feeds.
- Resultatet gemmes i `data/` og committes automatisk. Derefter bygges og publiceres siden.
- Fejler en kilde, bruges de senest gemte data for den kilde. Siden går ikke i stykker.

## Sådan ser du, om den fejler

- Fanen **Actions** på GitHub: en rød kørsel betyder, at mindst én kilde har fejlet i over et døgn (tre døgn, når Danmarks Statistiks server er nede). Trinnet *Tjek datakilder* viser hvilken og hvorfor. Siden bliver stadig udgivet med de senest hentede tal. Det samme nedbrud gør kun én kørsel rød og derefter højst en om ugen (`scripts/lib/alarm.mjs`); kørslerne imellem er grønne med en advarsel. Er Danmarks Statistiks server nede, står det øverst på kørslens side; så skal du ikke gøre noget. Hvert kald til Danmarks Statistik prøves op til tre gange.
- **Hver halve time:** `.github/workflows/halvtimes.yml` starter opdateringen hver halve time, fordi GitHub springer de fleste planlagte kørsler over. Det kræver, at *Wait timer* er sat til 30 minutter for miljøet *halvtime* under **Settings**, **Environments**. Er den ikke sat, stopper kørslen sig selv, og kun den almindelige tidsplan bruges.
- GitHub sender som standard en mail, når et planlagt workflow fejler.
- `data/status.json` viser for hver kilde, hvornår den sidst virkede, og den seneste fejl.
- Undersiden "Sådan beregnes barometeret" viser også status for hver kilde.

## Reserven: tal fra Danmarks Statistik via din egen computer

Danmarks Statistiks server svarer ikke altid GitHub, men den svarer en almindelig dansk internetforbindelse. Derfor kan en Linux-computer (fx Fedora) hente tallene i stedet. Den lægger dem på GitHub, og resten sker som normalt: GitHub regner jobtemperaturen ud og udgiver siden inden for cirka en halv time.

**Sæt op (én gang).** Kør i en terminal, som dig selv:

```
sudo dnf install git nodejs openssh-clients curl
git clone --depth 1 https://github.com/kimhoyberg/tageraimitjob.git /tmp/tageraimitjob
bash /tmp/tageraimitjob/scripts/reserve/installer.sh
```

Undervejs viser programmet en linje, som du sætter ind på GitHub som en *deploy key* med skriveadgang. Den gælder kun dette repo. Den hemmelige del bliver på computeren.

- **Hvornår:** klokken 8.20, 12.20 og 18.20. Var computeren slukket, henter den, næste gang du logger ind.
- **Se, om den virker:** `journalctl --user -u tageraimitjob-reserve -n 20`. `data/sources/reserve.json` viser, hvornår den sidst meldte sig (fornys hver uge).
- **Hent nu:** `systemctl --user start tageraimitjob-reserve`
- **Fjern:** kør `bash ~/.local/share/tageraimitjob-reserve/repo/scripts/reserve/installer.sh --fjern`, og slet nøglen på GitHub under **Settings**, **Deploy keys**.
- **Alarmen:** har reserven meldt sig inden for to uger, tæller Danmarks Statistik som i orden, selvom serveren ikke svarer GitHub. Går den i stå, bliver kørslerne røde igen.
- **Sikkerhed:** koden fra repoet må kun læse repoets mappe og skrive i dens `data/`. Den kan ikke læse nøglen eller andre filer og ikke starte programmer. `hent.sh` ændres kun på computeren, når du selv kører `installer.sh` igen.

## Sådan skriver du ugens overblik

Ret filen `content/ugens-overblik.md`. Det kan gøres direkte på GitHub (blyantikonet):

```
---
dato: 2026-11-23
---

Et par linjer om ugens vigtigste nyheder. **Fed tekst** og [links](https://eksempel.dk) virker.

Tom linje giver nyt afsnit.
```

Teksten vises øverst på nyhedssiden og over nyhederne på forsiden. Er teksten tom, vises feltet ikke. Siden opdateres automatisk ved næste kørsel (højst en time), eller med det samme når du gemmer.

## Nyheder: egne noter og samme historie

Begge dele står i `config/nyheder.json`. Skriv adresserne uden `?utm…`.

- `noter`: en kort linje under en artikel, når overskriften ikke fortæller, hvad den har med job at gøre. Skriv kun det, der står i artiklen.
- `sammeHistorie`: artikler om det samme fra flere medier. Den første i listen vises, de andre får et link under "Også hos". Det sker af sig selv, når to medier inden for halvandet døgn har mindst tre betydende ord til fælles i overskriften, så listen er kun til dem, der ikke bliver fanget.
- `mellemrubrikker: true` på en kilde: handler overskriften om AI, men ikke om job, ser scriptet også på artiklens mellemoverskrifter. Det er slået til for DR.

## Sådan tilføjer du et job

Alle job står i `data/jobs.json` under `job`. Tilføj en ny post, fx:

```json
{
  "id": "bager",
  "titel": "bager",
  "gruppe": "Handel og service",
  "vurdering": "lav",
  "bygger_paa": ["haender"],
  "opgaver_ai_kan_tage": ["…", "…", "…"],
  "bliver_hos_mennesker": ["…", "…", "…"],
  "det_kan_du_goere_nu": ["…", "…"],
  "opdateret": "2026-11-25",
  "andre_navne": ["konditor"]
}
```

- `id` bruges i adressen (`/fag/bager/`): kun små bogstaver, tal og bindestreg. Skriv `ae`, `oe` og `aa` for æ, ø og å.
- `titel` skrives med lille forbogstav, som den står i "Tager AI job som bager?".
- `gruppe` skal være én af grupperne øverst i afsnittet "Dit fag" i `scripts/build.mjs` (`JOB_GRUPPER`), fx "Sundhed og omsorg".
- `vurdering` er `lav`, `middel` eller `høj`: hvor stor en del af jobbets daglige opgaver AI kan udføre i dag. Lav = en lille del (arbejdet kræver hænder, nærvær eller dømmekraft på stedet). Middel = en del, men kernen kræver mennesker. Høj = mange af opgaverne.
- `bygger_paa` er en liste med en eller flere af `haender`, `naervaer` og `ansvar`: det, der gør jobbet svært for AI. Vælg ud fra jobbets indhold, ikke ud fra vurderingen. `haender`: fysisk arbejde i den virkelige verden, hvor intet sted er ens. `naervaer`: tryghed, omsorg og relationer til mennesker. `ansvar`: nogen skal stå på mål for svære beslutninger. Vises som mærker på jobsiden og på "Sikre job".
- Skriv 3–4 punkter i `opgaver_ai_kan_tage` og `bliver_hos_mennesker` og 2–3 i `det_kan_du_goere_nu`.
- `andre_navne` er valgfri og gør jobbet lettere at finde i søgefeltet.

### Når du ændrer en vurdering

Skriv ændringen i `aendringer` på jobbet (eller uddannelsen i `data/uddannelser.json`), så den kommer i ændringsloggen:

```json
"aendringer": [{ "dato": "2027-03-01", "tekst": "Ændret fra middel til høj risiko, fordi AI nu kan klare de fleste rutinesager." }]
```

Ændringen vises nederst på jobbets side og samlet under "Ændringslog for vurderingerne" på metodesiden. Den nyeste står øverst. Er mindst fire vurderinger ændret samme dag med samme begrundelse, samles de i ét punkt, og jobbene kan foldes ud.

Alle jobsider har egen tekst: felterne `fag`, `description`, `kortSvar`, `tekst`, `faq` og evt. `seOgsaa`, `kilder`, `akasse` eller `stillinger`. `kilder` er en liste af `{ "navn", "url" }`, som vises under teksten. Brug den altid, når teksten nævner et tal eller en undersøgelse, og skriv årstallet i teksten.

Jobsiden er bygget op, så det vigtigste står først: mærke og `kortSvar`, `det_kan_du_goere_nu`, opgaverne (de tre mest udsatte og den mindst udsatte, resten kan foldes ud), tal for faget, `tekst` med kilder, uddannelser, `faq` og højst fem andre job. Forbehold og metode ligger under "Om vurderingen" og "Om tallene". Spørgsmålet "Vil AI erstatte ...?" i `faq` bruges til sidens titel, men vises ikke på siden, fordi det korte svar allerede svarer på det.

Antal ansatte skrives ikke i hånden. Skriv fx `{ansatte: fuldtidsansatte med salgsarbejde i butik}` i `tekst`, så indsætter siden selv antallet nu og i 2022, forskellen i procent og tallet for hele arbejdsmarkedet. Tallene ligger i `data/loen.json` og hentes hver mandag, så teksten skifter af sig selv, når Danmarks Statistik udgiver et nyt år (normalt i september). Skriv ikke andre steder i teksten, at faget vokser eller bliver mindre, for det kan ændre sig. Med `akasse.kode` (tabel AUF01 i Statistikbanken) eller `stillinger.kode` (branche i LSK14) viser siden ledighedstal for faget. Nye job behøver ikke disse felter.

Tidligere lå fagsiderne på `/vil-ai-overtage/<id>/`. De adresser sender nu automatisk videre til `/fag/<id>/`.

## Sådan tilføjer du en uddannelse

Uddannelsessiden viser det vigtigste først: retning og `godt_raad`, jobbene i `fører_til`, hvad AI ændrer, og hvad der bliver hos mennesker, og til sidst tallene. Kilder og forbehold ligger under "Om tallene".

Alle uddannelser står i `data/uddannelser.json` under `uddannelser`. Hver post har:

- `id`, `navn` og `type` (`videregående` eller `erhvervsuddannelse`).
- `fører_til`: 2–4 `id`'er fra `data/jobs.json`. Findes jobbet ikke, så tilføj det først (se ovenfor). Byggeriet stopper med en fejl, hvis et id ikke findes.
- `ai_vil_aendre` og `bliver_hos_mennesker` (2–3 punkter hver) og `godt_raad` (én sætning).
- `kilder`: fortæller scriptet, hvor uddannelsens tal står (se nedenfor). Tallene i `dimittendledighed` og `soegning_udvikling` skrives af scriptet, ret dem ikke i hånden.

Uddannelsens prik sættes ikke i hånden. Den beregnes af `build.mjs` som gennemsnittet af vurderingerne for de job, uddannelsen fører til (lav = 1, middel = 2, høj = 3). Under 1,5 er lav, under 2,5 er middel, ellers høj.

### Uddannelsestallene opdateres automatisk

`scripts/hent-uddannelser.mjs` henter tallene fra de officielle kilder. GitHub Action "Opdater uddannelsestal" kører det hver mandag og gemmer nye tal i `data/uddannelser.json`. Siden bygges med dem ved næste timelige kørsel.

| Tal | Kilde | Feltet i `kilder` |
|---|---|---|
| Søgning (videregående) | Tabel 2.1 i Uddannelses- og Forskningsstyrelsens [notat om søgningen pr. 5. juli](https://ufsn.dk/statistik/soegning-og-optag-paa-videregaaende-uddannelser/). Scriptet finder selv det nyeste notat. | `soegning`: navnet præcis som i tabellen, fx `"Pædagog, prof. bach."` |
| Ledighed for nyuddannede | Datafilen bag [Uddannelseszoom](https://ufsn.dk/statistik/uddannelseszoom/), rækken "Uddannelsen på landsplan" | `ledighed`: `{ "titel": "Pædagog", "type": "Professionsbacheloruddannelse" }` eller `{ "undergruppe": "Civilingeniør, kandidat" }`. Valgfri `note` vises under tallet. `null` = intet tal ("Tal kommer snart"). |
| Tilgang (erhvervsuddannelser) | Danmarks Statistik, tabel [UDDAKT35](https://www.statistikbanken.dk/UDDAKT35) | `tilgang_dst`: koden, fx `"H304025"` (elektriker) |

Scriptet skriver aldrig et tal, det ikke har fundet i kilden. Fejler en kilde, beholdes de gamle tal, og kørslen bliver rød, så GitHub sender en mail. Det samme sker, hvis listen over de 25 mest søgte videregående uddannelser eller de 10 største erhvervsuddannelser har ændret sig. Så står det under `kontrol` i filen og i loggen, hvilke uddannelser der er kommet til eller faldet ud. Nye uddannelser kræver tekster, og dem skriver du selv.

Kør det selv (kræver `pdftotext` fra poppler-utils):

```bash
node scripts/hent-uddannelser.mjs --tjek   # vis ændringer uden at gemme
node scripts/hent-uddannelser.mjs          # opdater data/uddannelser.json
```

## Månedens måling af jobtemperaturen

`/jobtemperaturen/` og en side pr. måned, fx `/jobtemperaturen/oktober-2026/`, bygges automatisk. Du skal ikke gøre noget. Når Danmarks Statistik udgiver tal for en ny måned, kommer den nye side med ved næste kørsel, og forsiden og RSS-feedet linker til den.

- Der laves en side for de måneder, siden selv har målt (perioderne i `data/history.json`). Slet derfor ikke gamle linjer i den fil, for så forsvinder månedens side.
- Tallene regnes ud på ny ved hver bygning med de samme regler som forsiden. Retter Danmarks Statistik sine tal, eller ændrer du metoden, følger de gamle sider med. Det står nederst på hver side.
- Teksten "Klar til at citere" er til journalister og skrives ud fra tallene.
- Hver måned har sit eget delingsbillede med måleren og niveauet.

## Siden "Sikre job"

`/job-ai-ikke-kan-overtage/` bygges automatisk. Listen viser alle job med `"vurdering": "lav"` i `data/jobs.json`, grupperet efter `gruppe` og med mærker fra `bygger_paa`. Teksterne (intro, de tre kendetegn og "Sikkert betyder ikke uændret") står i `content/sider.mjs` under `jobIkkeAI`.

Afsnittet "Vil du over i et sikrere fag?" kommer fra `data/skift.json`. Hvert skift har:

- `fra`: id på et job med høj eller middel risiko, og `til`: id på et job med lav risiko. Begge skal findes i `data/jobs.json`, ellers stopper byggeriet med en fejl.
- `vej`: én sætning om, hvordan man kommer over, fx en erhvervsuddannelse for voksne (euv) eller en videregående uddannelse.
- `uddannelse`: id fra `data/uddannelser.json` eller `null`. Giver et link til uddannelsessiden.
- `kilde`: link til en officiel side, fx på ug.dk, eller `null`.

Skriv aldrig varighed, løn eller andre tal i `vej`, medmindre du har en officiel kilde og linker til den.

## Sådan bygger du siden efter en ændring

```bash
npm run build
```

Siderne kommer i `dist/`, og nye job og uddannelser kommer automatisk med i `sitemap.xml`. Se dem med `npm run serve`. Commit og push, så publiceres siden af GitHub Action.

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

Hver jobside og uddannelsesside har sit eget billede ("Tager AI job som sygeplejerske?" med prik og kendetegn, eller uddannelsens navn med retning og type). `build.mjs` skriver `dist/og/<id>.html` og `dist/og/udd-<id>.html`, og `og-image.mjs` tager skærmbilledet. Billederne gemmes i `.og-cache/` efter indhold, så de kun tegnes igen, når et job ændrer sig. GitHub Action gemmer mappen mellem kørslerne.

## Automatiske tjek

- `scripts/tjek-links.mjs` tjekker efter hver bygning, at alle interne links peger på en side, der findes. Finder den døde links, bliver kørslen rød, men siden publiceres stadig.
- Nyhedsarkivet tjekkes løbende: ved hver kørsel tjekkes de 5 artikler, der længst har ventet (højst én gang om ugen pr. artikel). Kun artikler fra det seneste år tjekkes. Svarer et link "findes ikke" (404 eller 410) to gange i træk, fjernes artiklen. Betalingsmure og midlertidige fejl tæller ikke.
- `scripts/tjek-tekst.mjs` tjekker efter hver bygning, at der ikke er tankestreger (– eller —) i sidens egne tekster (se Skrivestil). Bindestreg mellem tal, mediernes overskrifter og engelske originalcitater er undtaget. Finder den en tankestreg, bliver kørslen rød, men siden publiceres stadig.
- `scripts/tjek-kvalitet.mjs` kører hver onsdag i workflowet *Tjek tilgængelighed og hastighed* (`.github/workflows/kvalitet.yml`) og kan også startes manuelt under *Actions*. Det tjekker 13 sider med axe på mobil og computer og måler forsiden og en jobside med Lighthouse. Kørslen bliver rød ved alvorlige tilgængelighedsfejl, eller hvis en Lighthouse-score er under grænsen (hastighed 80, tilgængelighed 95, god praksis 90, SEO 95). Siden påvirkes ikke.

## Cookiefri statistik (valgfrit)

Opret en gratis konto på [goatcounter.com](https://www.goatcounter.com), og skriv din kode i `config/site.json` under `goatcounter`. GoatCounter bruger ingen cookies, så der kræves ikke en cookiebanner.

## Lokalt

Kræver Node 20 eller nyere. Ingen afhængigheder.

```bash
npm run data    # hent data og beregn barometeret
npm run build   # byg siden til dist/
npm run serve   # vis siden lokalt
```

## Skrivestil

Almindeligt, roligt dansk uden fagudtryk. Brug aldrig tankestreg (– eller —) i teksterne; brug komma eller punktum i stedet. Bindestreg i tal som 25–29 er fint. Citater gengives ordret, også deres tegnsætning.

## Licens

Koden er fri under MIT-licensen ([LICENSE](LICENSE)). Teksterne er forbeholdt (© Kim Høyberg). Data og skrifttyper fra andre følger deres egne licenser. Se [LICENS.md](LICENS.md) for detaljer.
