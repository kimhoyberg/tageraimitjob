# Idéer og åbne punkter

En samlet liste over forbedringer, beslutninger og ting at følge op på. Ret frit i den.

## Retning

Siden skal give et roligt og enkelt svar. Derfor:

- **Forsiden får ikke flere dele.** Kommer der noget nyt på, skal noget andet ud.
- **Ingen nye hovedtal.** Jobtemperaturen og "Hvor meget arbejde laver AI?" er nok. Hvert nyt tal skal forklares, have forbehold og være sandt, uanset hvilken vej det går.
- **Gør det eksisterende dybere.** Nye ting skal helst gøre job- og uddannelsessiderne bedre, for det er dem, folk søger efter.
- **Siden er selvstændig.** Ingen løsninger, der kræver en konto hos en anden tjeneste eller et abonnement.
- **Mål før vi bygger mere.** Se i Search Console, hvilke sider der bruges, før større ting sættes i gang.
- **Tænk på vedligehold.** Én person holder siden ved lige. Alt nyt skal kunne køre af sig selv eller kræve meget lidt.

## Næste skridt

- **Bed folk fra fagene læse med.** Risikomærket og opgavelisterne kommer nu fra ILO, men koblingen af job til ILO's fag og teksterne er lavet med AI. Send fx en mail til nogle fagforeninger med links til deres jobsider.
- **Mål brugen.** Se Search Console om 4–8 uger (se *Følg op senere*).
- **De Økonomiske Råd i boksen "Hvorfor er eksperterne uenige?"** i Nationalbank-artiklen. Bruges først, når tallene er tjekket i DØR, kapitel II.

## Måske senere

Kun hvis målingerne viser, at der er brug for det.

- **Nyheder på jobsiderne.** "Seneste nyheder om lærere" osv. bygget ud fra nyhedsarkivet. Venter på, at der kommer nok fagspecifikke nyheder.
- **Sammenlign to job.** Vælg to job og se dem side om side. Kun hvis tallene viser, at folk ser på flere job efter hinanden.
- **AI-udbredelse og Danmark og EU** på metodesiden, ikke forsiden: tidsserier fra ITAV28 (virksomheder: 15 % i 2023, 59 % i 2026) og BEBRIT09 (befolkningen: 36 % i 2024, 68 % i 2026), og Eurostat-tallene, der allerede hentes. Opdateres én gang om året i september. Skriv altid definitionen, fordi DI og Dansk Erhverv måler 70–80 % på en anden måde.
- **RSS-feed med vores egne udvalgte nyheder.**

**Skal afklares først**
- **Jobindsats (API v3 med token)** og **Arbejdsmarkedsbalancen** (ca. 900 stillinger i fem kategorier, fx som mærke for jobmuligheder). Licens og downloadformat skal bekræftes på jobindsats.dk og star.dk. Findes der kun en interaktiv side, er det scraping, og så bruges det ikke.

## Mangler i data

- **Ledighed for nyuddannede pr. uddannelse** for de 10 erhvervsuddannelser og International Business. Siderne viser nu status 21 måneder efter afgang fra OVGARB10, men for hele fagområdet (fx "Teknologi, byggeri og transport") og for International Business for hele gruppen "Samfundsfaglig, Økonomisk-Merkantil, MVU". Tal for den enkelte uddannelse ligger hos Undervisningsministeriet i interaktive rapporter eller bag en API-nøgle.

## Følg op senere

- **Siden "Hvad ved vi om AI og job?"** (når De Økonomiske Råd, Nationalbanken, Stanford eller Yale kommer med nyt, og mindst hvert halve år): ret `hvadVed` i `content/guides.mjs` og datoen `opdateret`.
- **Guiden "Hvad kan AI nu?"** (juni 2027, derefter hvert halve år): tjek tallene igen, især Remote Labor Index (52,9 % i december 2026) og robotterne i Føtex, som efter planen skal arbejde selv fra begyndelsen af 2027. Ret `kanAI` i `content/guides.mjs` og datoen `opdateret`.
- **Tjek tallene fra researchrapporten** i originalerne, før de bruges (Nationalbanken, De Økonomiske Råd og Stanford er tjekket og brugt): Humlum og Vestergaard (2,8 % og 41 % → 93 %), Challenger (AI-begrundede fyringer). DI's tal om 12 % højere vækst bruges ikke uden den originale analyse.
- **Search Console om 4–8 uger:** Er de ikke-indekserede sider kommet med? Hvilke sider har mange visninger, men lav CTR på placering 1–5? Dér hjælper en bedre titel eller beskrivelse.
- **Juli hvert år:** ufsn.dk afviser GitHubs servere, så søgetal og ledighed for nyuddannede hentes i hånden: bed Claude køre `NODE_USE_ENV_PROXY=1 node scripts/hent-uddannelser.mjs` i en session. Kørslen "Opdater uddannelsestal" bliver rød fra juli, indtil det er gjort. Nye søgetal for uddannelser. "Opdater uddannelsestal" giver besked (rød kørsel), hvis listen over de mest søgte ændrer sig. Så skal der skrives tekster til nye uddannelser i `data/uddannelser.json`.
- **Altinget og Politiken:** Tjek mærkerne, når de første artikler fra dem kommer i nyhedslisten. Politikens tegn er sikkert, men ikke prøvet på en rigtig artikel. Altingets tegn bygger på ét gratis debatindlæg ud af 12, så et betalt indlæg kan ved en fejl stå uden mærke.
- **GitHub Actions:** Repoet er offentligt, så planlagte kørsler slås fra efter 60 dage uden aktivitet. Kørslerne gemmer selv nye data jævnligt, så det bør ikke ske. Sker det, slås de til igen under fanen *Actions*.

## Lavet

- **Reserve til tal fra Danmarks Statistik** (januar 2027): et lille program på en Linux-computer henter tallene, når Danmarks Statistik ikke svarer GitHub. Se README.
- **Siden "Hvad ved vi om AI og job, og hvad ved vi ikke?"** (december 2026): forskningen delt op i det, vi ved, det, der er tegn på, og det, ingen ved, med kilde ved hvert svar.
- **Guiden "Hvad kan AI nu, og hvad betyder det for dit job?"** (december 2026): seks eksempler med tal, forbehold, kilder og links til jobsiderne. Nyhedslisten holder sig fortsat til AI og arbejde; artikler om, hvad AI kan, hører til i guiden.
- **Egen tekst på de sidste 40 jobsider** (december 2026): nu har alle 77 job kort svar, egen tekst og spørgsmål og svar. Nyheder i teksten har måned og årstal og skal rettes i hånden, hvis de bliver forældede. Fem fag har intet tal for ansatte i teksten, fordi gruppen i statistikken er for lille: maskinmester, frisør, social- og sundhedsassistent, tekstforfatter og landmand.
- **Egen tekst på 10 jobsider mere** (december 2026): forsikringsmedarbejder, lægesekretær, økonom, HR-medarbejder, webudvikler, elektriker, leder, tømrer, ejendomsservicetekniker og lagermedarbejder. Valgt efter samme regel som de første 10.
- **Egen tekst på 10 store jobsider** (december 2026): kontorassistent, butiksassistent, bankrådgiver, projektleder, it-supporter, social- og sundhedshjælper, rengøringsassistent, pædagogisk assistent, læge og socialrådgiver har nu kort svar, tekst, spørgsmål og svar og links til kilder (nyt felt `kilder`). Valgt som de fem største fag med høj eller middel risiko og de fem største med lav risiko. Antal ansatte (LONS20) hentes og skrives automatisk ind i teksten, også når der kommer et nyt år. Nyheder i teksten, fx om banker og robotter, har årstal og skal rettes i hånden, hvis de bliver forældede.
- **En side pr. måling af jobtemperaturen** (december 2026): `/jobtemperaturen/` og fx `/jobtemperaturen/oktober-2026/` med tal, kurve, delingsbillede og en tekst, der er klar til at citere. Bygges automatisk, når der kommer nye tal. Forsiden har kun fået et link i en linje, der var der i forvejen.
- **Samme artikel vises ikke to gange, når mediet skifter overskrift** (december 2026): nyhedsfilteret sammenligner nu også artiklens nummer i adressen.
- **Lettere at citere for søgemaskiner og AI-assistenter** (december 2026): spørgsmål og svar med ILO-tal og løn på alle jobsider, åbne data for alle job (`/data/job.json` og `/data/job.csv`, markeret som datasæt) og `/llms.txt`.
- **Løn pr. job** (december 2026): gennemsnitlig månedsløn fra Danmarks Statistik (LONS20) på jobsiderne, hentet hver mandag. Vises kun med mindst 1.000 fuldtidsansatte bag tallet.
- **8 nye job** (december 2026): advokatsekretær, lønbogholder, bibliotekar, tekstforfatter, politibetjent, tjener, farmaceut og sundhedsplejerske.
- **Risikomærket følger ILO** (december 2026): grad 3 og 4 er høj, grad 1 og 2 middel, resten lav. 25 af 69 job skiftede mærke; hvert skift står i ændringsloggen.
- **Printlayout og "Sådan citerer du tallene"** (december 2026): siderne printes uden menu og knapper, med svarene foldet ud og adressen nederst. Afsnittet om at citere står på metodesiden.
- **Opgaveliste på alle 69 job fra ILO** (december 2026): hvert job er koblet til en ISCO-08-kode, og jobsiden viser alle fagets opgaver med ILO's score (Gmyrek m.fl. 2025, CC BY 4.0), oversat og forkortet til dansk. Data i `data/ilo-opgaver.json`. Erstatter de opgavelister, AI selv havde skønnet.
- **Oprydning og ensartet design** (december 2026): færre gentagne links og spørgsmål, kortere tekster på job-, uddannelses- og Om-siden, store tabeller på metodesiden i fold-ud-bokse, strammere nyhedsfilter, ét kortudtryk med skygge, ens søgefelter, joblister i to spalter og kompakte nøgletal på mobil.
- **Fra researchrapporten (december 2026):** nyuddannedes status 21 måneder efter afgang fra OVGARB10 på alle uddannelsessider, Del-knap og delingsbillede med måned på forsiden, artikel om Nationalbankens analyse, boks om AI-washing på nyhedssiden, kortere titler ud fra FAQ-spørgsmålene, liste over de mest berørte job på Dit fag, RSS-feed med nye målinger og ændrede vurderinger (`opdateringer.xml`), kolonnen "Nye tal hos kilden" på metodesiden, tastatur- og skærmlæserrettelser, `Article` på guides, synlige spørgsmål og svar på uddannelsessiderne, præcis henvisning til Humlum og Vestergaard, afsnittet "AI bag siden" på metodesiden om brugen af Claude Code.

- **Fire rettelser fra researchrapporten** (december 2026): jobtemperaturen sammenlignes med månederne før ChatGPT ("så høj eller højere i 1 ud af 35 måneder"), jobmærket er forklaret med dato og link, ledighedstallet på jobsiderne siger nu, at det gælder a-kassernes medlemmer, og skabelonerne til delingsbilleder har `noindex`.
- **Søgefeltet på forsiden:** centreret tekst og eksempler, der skifter mellem forskellige job hvert 3,5 sekund.
- **Nyt udseende** (december 2026): varm baggrund, menu som centreret bjælke med måleren som logo, på mobil måleren som menuknap. Forsiden har centreret overskrift og søgefelt med en sort "Find dit job"-knap, og kortene har ingen kant.
- **Guides** i stedet for "Lær AI" i menuen, med jobsamtale-guide og "Hvad sagde eksperterne om AI og job i 2026?".
- **Delingsbillede pr. job- og uddannelsesside.**
- **Del-knap** øverst på job- og uddannelsessider. Åbner telefonens delingsmenu eller kopierer linket.
- **"Er vurderingen forkert? Skriv til os"** nederst på job- og uddannelsessider med en udfyldt mail.
- **Bedre 404-side** med "Find dit job" og links til de vigtigste sider.
- **Fulde navn i licensen** (Kim Høyberg) og kontaktmailen hey@kimhoyberg.com.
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

- **Mail med besked, når et fag ændrer sig, og besøgstal fra GoatCounter** (december 2026). Begge dele kræver en konto hos en anden tjeneste, og siden skal være selvstændig.
- **Ungeindikator som et ekstra termometer** (december 2026). Et tredje hovedtal gør forsiden sværere at læse, og der er ingen åben dansk tabel med beskæftigelse fordelt på både alder og fag. Nyuddannedes tal fra OVGARB10 står i stedet på uddannelsessiderne.
- **To mål pr. job** (hvad AI kan, og hvad AI faktisk bruges til, efter Anthropics "observed exposure"). Bygger på amerikanske opgaver og én platform og er svært at forklare kort.
- **Indlejrbart badge med jobtemperaturen.** Mere at holde ved lige, og tallet står uden de forbehold, der hører til.
- **Politisk afsnit** om sporskiftefonden, trepartsdrøftelser og Norges KI-aftale. Kan få siden til at virke mindre neutral.
- **Akademikerbladet, Djøfbladet og HK som nyhedskilder.** De har ikke et offentligt RSS-feed. Akademikerbladet er lagt ind under DM's nyheder.
- **Opdatering hver halve time via en ekstern tjeneste** (fx cron-job.org). GitHub kører i praksis opdateringen 1–3 gange i døgnet, og det er fint. Statistikken er retvisende, og nyhederne kommer lidt senere.
- **Smallere tekstspalte på tekstsider.** Alle sider har samme bredde som navigationen; afsnittene er korte, så det læses fint.
- **Mørke nøgletalskort.** Jobtemperaturen er sidens hovedsvar og har i stedet fået en svag farvetone.
