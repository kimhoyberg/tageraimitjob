# Idéer og åbne punkter

En samlet liste over forbedringer, beslutninger og ting at følge op på. Ret frit i den.

## Idéer, der ikke er lavet endnu

- **Nyheder på jobsiderne.** "Seneste nyheder om lærere" osv. bygget ud fra nyhedsarkivet. Venter på, at der kommer nok fagspecifikke nyheder.
- **Cookiefri statistik (GoatCounter).** Er bygget ind. Kræver kun en gratis konto på goatcounter.com og koden i `config/site.json`.
- **RSS-feed med vores egne udvalgte nyheder**, så listen kan følges i en nyhedslæser.
- **Automatisk tjek af skrivestilen.** Et lille script i opdateringen, der fejler, hvis der kommer en tankestreg i sidens tekster. Så holder reglen af sig selv, også når andre retter teksterne.
- **Nyhedsarkiv pr. år.** Arkivet gemmes nu for altid, men siden viser kun det seneste år. En side som "Nyheder om AI og job i 2026" gør det ældre tilgængeligt og giver et godt grundlag for en årlig opsamling.
- **Månedens udvikling i ord.** Når Danmarks Statistik udgiver nye tal, skrives en kort, automatisk tekst: "Ledigheden i de udsatte fag steg fra 3,9 til 4,2 %". Kun tal, ingen tolkning. Kan også blive til et RSS-feed, så man kan følge jobtemperaturen.
- **Sammenlign to job.** Vælg to job og se vurdering, opgaver og det, der bliver hos mennesker, side om side. Nyttigt ved jobskifte og studievalg.
- **Udskriftsvenlige job- og uddannelsessider.** Et enkelt printlayout uden menu og knapper, så studievejledere og jobcentre kan dele siderne på papir.
- **Side til undervisere og vejledere.** Kort vejledning i at bruge siden i undervisning eller vejledning, med forslag til spørgsmål og links til de vigtigste sider.
- **Danmark og EU.** Eurostat-tallene for virksomheders brug af AI hentes allerede. En lille sammenligning med EU-gennemsnittet kan stå på metodesiden eller forsiden.
- **Tilgængeligheds- og hastighedstjek** i opdateringen (fx axe og Lighthouse), så fejl i kontrast, overskrifter eller indlæsningstid opdages automatisk.

## Mangler i data

- **Ledighed for nyuddannede** fra de 10 erhvervsuddannelser og fra International Business. Der findes ingen kilde, vi kan læse maskinelt (Undervisningsministeriets tal ligger i interaktive rapporter eller bag en API-nøgle).

## Følg op senere

- **Search Console om 4–8 uger:** Er de ikke-indekserede sider kommet med? Hvilke sider har mange visninger, men lav CTR på placering 1–5? Dér hjælper en bedre titel eller beskrivelse.
- **Juli hvert år:** Nye søgetal for uddannelser. "Opdater uddannelsestal" giver besked (rød kørsel), hvis listen over de mest søgte ændrer sig. Så skal der skrives tekster til nye uddannelser i `data/uddannelser.json`.
- **Altinget og Politiken:** Tjek mærkerne, når de første artikler fra dem kommer i nyhedslisten. Politikens tegn er sikkert, men ikke prøvet på en rigtig artikel. Altingets tegn bygger på ét gratis debatindlæg ud af 12, så et betalt indlæg kan ved en fejl stå uden mærke.
- **GitHub Actions:** Repoet er offentligt, så planlagte kørsler slås fra efter 60 dage uden aktivitet. Kørslerne gemmer selv nye data jævnligt, så det bør ikke ske. Sker det, slås de til igen under fanen *Actions*.

## Lavet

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

## Valgt fra

- **Akademikerbladet, Djøfbladet og HK som nyhedskilder.** De har ikke et offentligt RSS-feed. Akademikerbladet er lagt ind under DM's nyheder.
- **Opdatering hver halve time via en ekstern tjeneste** (fx cron-job.org). GitHub kører i praksis opdateringen 1–3 gange i døgnet, og det er fint. Statistikken er retvisende, og nyhederne kommer lidt senere.
- **Smallere tekstspalte på tekstsider.** Alle sider har samme bredde som navigationen; afsnittene er korte, så det læses fint.
- **Mørke nøgletalskort.** Jobtemperaturen er sidens hovedsvar og har i stedet fået en svag farvetone.
