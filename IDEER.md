# Idéer og åbne punkter

En samlet liste over forbedringer, beslutninger og ting at følge op på. Ret frit i den.

## Idéer, der ikke er lavet endnu

- **Nyheder på jobsiderne.** "Seneste nyheder om lærere" osv. bygget ud fra nyhedsarkivet. Venter på, at der kommer nok fagspecifikke nyheder.
- **Cookiefri statistik (GoatCounter).** Er bygget ind. Kræver kun en gratis konto på goatcounter.com og koden i `config/site.json`.
- **RSS-feed med vores egne udvalgte nyheder**, så listen kan følges i en nyhedslæser.
- **Åbne data til download.** Jobtemperaturens historik som CSV-fil på metodesiden, så alle kan tjekke og genbruge tallene.
- **Ændringslog for vurderinger.** En kort liste over, hvornår et jobs prik eller tekst er ændret og hvorfor. Giver tillid, når vurderingerne justeres.

## Åbne beslutninger

- **Sidefoden:** fx "Lavet af Kim" med link til "Om", nu hvor OffMode er fjernet.

## Mangler i data

- **Ledighed for nyuddannede** fra de 10 erhvervsuddannelser og fra International Business. Der findes ingen kilde, vi kan læse maskinelt (Undervisningsministeriets tal ligger i interaktive rapporter eller bag en API-nøgle).
- **Nye nyhedsfeeds, der ikke er testet:** Akademikerbladet, Djøfbladet, HK og Kommunen.dk.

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

## Valgt fra

- **Opdatering hver halve time via en ekstern tjeneste** (fx cron-job.org). GitHub kører i praksis opdateringen 1–3 gange i døgnet, og det er fint. Statistikken er retvisende, og nyhederne kommer lidt senere.
- **Smallere tekstspalte på tekstsider.** Alle sider har samme bredde som navigationen; afsnittene er korte, så det læses fint.
- **Mørke nøgletalskort.** Jobtemperaturen er sidens hovedsvar og har i stedet fået en svag farvetone.
