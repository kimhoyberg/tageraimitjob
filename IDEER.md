# Idéer og åbne punkter

En samlet liste over forbedringer, beslutninger og ting at følge op på. Ret frit i den.

## Idéer, der ikke er lavet endnu

- **Nyheder på jobsiderne.** "Seneste nyheder om lærere" osv. bygget ud fra nyhedsarkivet. Venter på, at der kommer nok fagspecifikke nyheder.
- **Cookiefri statistik (GoatCounter).** Er bygget ind. Kræver kun en gratis konto på goatcounter.com og koden i `config/site.json`. Slås det til, skal "Ingen cookies og ingen sporing" i sidefoden ændres (fx "Ingen cookies. Vi tæller besøg anonymt"), og Om-siden skal forklare, hvad der tælles.
- **RSS-feed med vores egne udvalgte nyheder**, så listen kan følges i en nyhedslæser.
- **Månedens udvikling i ord.** Når Danmarks Statistik udgiver nye tal, skrives en kort, automatisk tekst: "Ledigheden i de udsatte fag steg fra 3,9 til 4,2 %". Kun tal, ingen tolkning. Kan også blive til et RSS-feed, så man kan følge jobtemperaturen.
- **Sammenlign to job.** Vælg to job og se vurdering, opgaver og det, der bliver hos mennesker, side om side. Nyttigt ved jobskifte og studievalg. Gerne med sit eget delingsbillede.
- **Udskriftsvenlige job- og uddannelsessider.** Et enkelt printlayout uden menu og knapper, så studievejledere og jobcentre kan dele siderne på papir.
- **Danmark og EU.** Eurostat-tallene for virksomheders brug af AI hentes allerede. En lille sammenligning med EU-gennemsnittet kan stå på metodesiden eller forsiden.

### Fra researchrapporten (december 2026)

Sorteret efter værdi i forhold til indsats. Tal mærket *tjek først* er kun set i søgeresuméer og må ikke stå på siden, før de er tjekket i originalen.

**Små opgaver**
- **Del-knap og månedligt delingsbillede på forsiden.** Forsiden har sidens mest nyhedsværdige tal, men ingen Del-knap og et fælles billede. Et billede med "Jobtemperaturen i november 2026: …" passer med *Månedens udvikling i ord*.
- **Artikel om Nationalbankens analyse** (16.09.2026): virksomheder, der tog AI i brug, ansatte færre, men fyrede ikke flere. *Tjek først* tallene (ca. 8–11 % lavere beskæftigelsesvækst) i Nationalbankens PDF.
- **Boks: "Hvorfor siger eksperterne forskellige ting?"** Nationalbanken finder lavere vækst i AI-virksomheder, De Økonomiske Råd finder ingen forskel i jobopslag og højere vækst ved systematisk brug. Forklar, at de måler forskellige ting. *Tjek først* DØR, kapitel II.
- **Boks: "Hvorfor vi ikke tæller fyringsannonceringer"** (AI-washing). At en virksomhed nævner AI ved fyringer, betyder ikke, at AI er årsagen.
- **Bedre titler på jobsiderne.** "Tager AI job som advokat?" matcher ikke, hvordan folk søger. Brug fx sidens egne FAQ-spørgsmål ("Kan AI erstatte advokater?"). 25 titler er over ca. 60 tegn. Mål før og efter i Search Console.
- **Toplister over sidens 69 job** (mest og mindst berørte) med en fast forbeholdsboks. Microsofts lister blev læst som lister over job i fare, så formuler det forsigtigt.
- **RSS-feed for ændringslog og nye målinger.**
- **Boks med "nye tal"** ud fra feltet `updated` i Statistikbankens tabelliste (Danmarks Statistik har ikke selv et RSS-feed).
- **Tastaturtjek:** tydeligere fokus i forslagslisten under søgefeltet (i dag kun en meget lys baggrund), `scroll-padding-top` så den faste menu ikke skjuler fokus, og en varsel når nyhedslinks åbner i nyt vindue. Kurven over jobtemperaturen kan få en lille tabel eller et link til CSV-filen for skærmlæsere.
- **Struktureret data:** `Article` med `dateModified` på guides. FAQ som synlig tekst på uddannelsessiderne (de har i dag ca. 240 ord og ingen spørgsmål).
- **Humlum og Vestergaard på metodesiden** står som "2025", men NBER w33777 blev revideret i marts 2026 ("Still Waters, Rapid Currents"). Tjek om 2,8 % tidsbesparelse stadig står i den nye version, og ret årstallet.
- **Sig åbent på metodesiden**, hvis sprogmodeller hjælper med vurderingerne.

**Mellemstore opgaver**
- **Nyuddannedes udfald fra OVGARB10 på uddannelsessiderne:** andel i job, i uddannelse og ledige 21 måneder efter afgang, fordelt på fagområder under erhvervsuddannelserne. Seneste årgang er 2022. Målet er status, ikke a-kasseledighed, og det skal stå på siden.
- **Modul om AI-udbredelse** med tidsserier fra ITAV28 (virksomheder: 15 % i 2023, 59 % i 2026) og BEBRIT09 (befolkningen: 36 % i 2024, 68 % i 2026). Opdateres én gang om året i september. Skriv altid definitionen, fordi DI og Dansk Erhverv måler 70–80 % på en anden måde.
- **Medianløn pr. job fra LONS20** (løn pr. DISCO-08-kode). Kræver, at hvert job kobles til en DISCO-kode. Den kobling gør det også muligt at vise ILO's eksponeringsgrad direkte.
- **Side om "Hvad vi ved, og hvad vi ikke ved"** med Yale Budget Lab som forbillede.
- **Indlejrbart badge** (SVG) med jobtemperaturen til skoler, UU og medier.
- **"Sådan citerer du tallene"** ved CSV-filen og eventuelt en JSON-fil.

**Store opgaver**
- **Ungeindikator:** et ekstra termometer for unge eller nyuddannede i de udsatte fag. Forskningen fra 2026 peger på, at AI først viser sig i færre nyansættelser af unge, så ledigheden reagerer sent. Der er ingen åben dansk tabel med beskæftigelse fordelt på både alder og fag, så OVGARB10 er første skridt.
- **Opgaveliste pr. job:** 5–8 typiske opgaver mærket "AI hjælper", "AI kan overtage" og "bliver hos mennesker". Det er sådan de seriøse værktøjer (IAB Job-Futuromat, ILO) arbejder.
- **To mål pr. job:** hvad AI kan, og hvad AI faktisk bruges til (Anthropics "observed exposure"). Bygger på amerikanske opgaver og én platform, så det skal stå tydeligt.

**Skal afklares først**
- **Jobindsats (API v3 med token)** og **Arbejdsmarkedsbalancen** (ca. 900 stillinger i fem kategorier, fx som mærke for jobmuligheder). Licens og downloadformat skal bekræftes på jobindsats.dk og star.dk. Findes der kun en interaktiv side, er det scraping, og så bruges det ikke.
- **Politisk afsnit** om regeringens sporskiftefond og trepartsdrøftelser om AI, med Norges KI-aftale (2. oktober 2026) som nordisk sammenligning.

## Mangler i data

- **Ledighed for nyuddannede** fra de 10 erhvervsuddannelser og fra International Business. Undervisningsministeriets tal ligger i interaktive rapporter eller bag en API-nøgle. Danmarks Statistiks tabel OVGARB10 kan læses maskinelt og dækker erhvervsuddannelserne fordelt på fagområder (ikke enkelte uddannelser). Den dækker ikke International Business, kun internationale gymnasieuddannelser som International Baccalaureate. Se idéen under *Fra researchrapporten*.

## Følg op senere

- **Tjek tallene fra researchrapporten** i originalerne, før de bruges: Nationalbanken (8–11 %), Humlum og Vestergaard (2,8 % og 41 % → 93 %), Stanford (19 % for 22–25-årige), DØR om jobopslag, Challenger (AI-begrundede fyringer). DI's tal om 12 % højere vækst bruges ikke uden den originale analyse.
- **Search Console om 4–8 uger:** Er de ikke-indekserede sider kommet med? Hvilke sider har mange visninger, men lav CTR på placering 1–5? Dér hjælper en bedre titel eller beskrivelse.
- **Juli hvert år:** Nye søgetal for uddannelser. "Opdater uddannelsestal" giver besked (rød kørsel), hvis listen over de mest søgte ændrer sig. Så skal der skrives tekster til nye uddannelser i `data/uddannelser.json`.
- **Altinget og Politiken:** Tjek mærkerne, når de første artikler fra dem kommer i nyhedslisten. Politikens tegn er sikkert, men ikke prøvet på en rigtig artikel. Altingets tegn bygger på ét gratis debatindlæg ud af 12, så et betalt indlæg kan ved en fejl stå uden mærke.
- **GitHub Actions:** Repoet er offentligt, så planlagte kørsler slås fra efter 60 dage uden aktivitet. Kørslerne gemmer selv nye data jævnligt, så det bør ikke ske. Sker det, slås de til igen under fanen *Actions*.

## Lavet

- **Fire rettelser fra researchrapporten** (december 2026): jobtemperaturen sammenlignes med månederne før ChatGPT ("så høj eller højere i 1 ud af 35 måneder"), jobmærket er forklaret med dato og link, ledighedstallet på jobsiderne siger nu, at det gælder a-kassernes medlemmer, og skabelonerne til delingsbilleder har `noindex`.
- **Søgefeltet på forsiden:** centreret tekst og eksempler, der skifter mellem forskellige job hvert 3,5 sekund.
- **Nyt udseende** (december 2026): varm baggrund, menu som centreret bjælke med måleren som logo, på mobil måleren som menuknap. Forsiden har centreret overskrift og søgefelt med en sort "Find dit job"-knap, og kortene har ingen kant.
- **Guides** i stedet for "Lær AI" i menuen, med jobsamtale-guide og "Hvad sagde eksperterne om AI og job i 2026?".
- **Delingsbillede pr. job- og uddannelsesside.**
- **Del-knap** øverst på job- og uddannelsessider. Åbner telefonens delingsmenu eller kopierer linket.
- **"Er vurderingen forkert? Skriv til os"** nederst på job- og uddannelsessider med en udfyldt mail.
- **Bedre 404-side** med "Find dit job" og links til de vigtigste sider.
- **Fulde navn i licensen** (Kim Høyberg) og kontaktmailen kim@kpeconsult.dk.
- **Betalingsmur tjekkes pr. artikel** hos alle syv medier med betalingsmur: Ingeniøren, Version2, Berlingske, Politiken, Computerworld, Børsen og Altinget. Gratis artikler får intet mærke, og en gratis udgave af samme historie foretrækkes.
- **Privat mail på GitHub** er slået til. Historikken er samlet, og de gamle grene er slettet, så den private mail står ikke længere i nogen commit.
- **Oprydning i koden:** ubrugt CSS fra det første design er fjernet, og der er ingen tankestreger i sidetitler, kommentarer, logbeskeder eller README.
- **Arbejdsgrene og midlertidige kørsler** er slettet. Kun `main` er tilbage.
- **Åbne data:** jobtemperaturen måned for måned som CSV-fil (`/data/jobtemperatur.csv`) på metodesiden. Åbner direkte i dansk Excel.
- **Ændringslog for vurderinger** på metodesiden og på de enkelte job- og uddannelsessider. Udfyldes i `aendringer` i `data/jobs.json` og `data/uddannelser.json` (se README).
- **"Lavet af Kim"** sidst i sidefoden som link til Om-siden.
- **Kommunen.dk** er tilføjet som nyhedskilde med tjek af betalingsmur pr. artikel.
- **Skrivestilstjek:** opdateringen bliver rød, hvis der kommer en tankestreg i sidens tekster.
- **Nyhedsarkiv pr. år** på `/nyheder/<år>/`, linket fra nyhedssiden.
- **Guide til undervisere og vejledere** under Guides, med forslag til forløb og spørgsmål.
- **Ugentligt tjek af tilgængelighed og hastighed** med axe og Lighthouse (workflowet *Tjek tilgængelighed og hastighed*).

## Valgt fra

- **Akademikerbladet, Djøfbladet og HK som nyhedskilder.** De har ikke et offentligt RSS-feed. Akademikerbladet er lagt ind under DM's nyheder.
- **Opdatering hver halve time via en ekstern tjeneste** (fx cron-job.org). GitHub kører i praksis opdateringen 1–3 gange i døgnet, og det er fint. Statistikken er retvisende, og nyhederne kommer lidt senere.
- **Smallere tekstspalte på tekstsider.** Alle sider har samme bredde som navigationen; afsnittene er korte, så det læses fint.
- **Mørke nøgletalskort.** Jobtemperaturen er sidens hovedsvar og har i stedet fået en svag farvetone.
