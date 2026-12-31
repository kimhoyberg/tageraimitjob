// Guides og artikler under "Guides". HTML er tilladt i body.
// Citater skal være ordrette og have en kilde, der kan linkes til. Engelske citater står både på dansk og i originalen.

export const guidesOversigt = {
  slug: 'guides',
  title: 'Guides om AI og arbejde: kom i gang, søg job og forstå fremtiden',
  description: 'Praktiske guides til at bruge AI på jobbet og i jobsøgningen, og en opsamling af, hvad eksperterne siger om AI og job.',
  h1: 'Guides',
  lede: 'Praktiske guides til at bruge AI på jobbet og når du søger job, og artikler om, hvad vi ved om AI og arbejde.',
  opdateret: '2026-12-31',
};

// Hvad eksperterne siger om AI og job. Skift gamle citater ud med nye. Adressen beholdes, så links til siden virker.
export const eksperter = {
  slug: 'guides/eksperter-om-ai-og-job-2026',
  title: 'Hvad siger eksperterne om AI og job? Citater og tal',
  description: 'Tech-direktører, forskere og danske stemmer om AI og job. Med kilder, forbehold og de faktiske tal fra Danmark.',
  h1: 'Hvad siger eksperterne om AI og job?',
  opdateret: '2026-12-31',
  kortSvar: 'De er ikke enige. Nogle advarer om massiv arbejdsløshed, andre siger, at AI fjerner opgaver og ikke hele job. I Danmark er der kommet flere i arbejde, siden ChatGPT kom i 2022, men virksomheder, der begynder at bruge AI, ansætter færre nye.',
  forbehold: 'Flere af dem, der citeres her, leder virksomheder, der sælger AI eller tjener på, at andre køber den. De har en interesse i at fremhæve, hvor meget AI kan. Det betyder ikke, at de tager fejl, men det er værd at have i baghovedet. Organisationer som DI og FH taler også på vegne af deres medlemmer.',
  // gruppe: tech | forskning | danmark. original: kun for citater på andre sprog end dansk.
  citater: [
    {
      gruppe: 'tech',
      navn: 'Jensen Huang',
      rolle: 'administrerende direktør, Nvidia',
      dato: '2026-07-28',
      citat: 'Fortællingen om, at AI ødelægger job, er fuldstændig bagvendt. AI automatiserer opgaver væk, men det fjerner ikke nødvendigvis job.',
      original: 'The narrative about AI destroying jobs is exactly backwards. AI automates tasks away, but it doesn’t necessarily eliminate jobs.',
      kilde: 'Fortune, 28. juli 2026',
      url: 'https://fortune.com/2026/07/28/nvidia-jensen-huang-ai-killing-tasks-not-jobs/',
      interesse: 'Nvidia laver de chips, som AI kører på, og tjener på, at virksomheder investerer i AI.',
    },
    {
      gruppe: 'tech',
      navn: 'Sam Altman',
      rolle: 'administrerende direktør, OpenAI',
      dato: '2026-05-26',
      citat: 'Jeg er glad for at tage fejl her. Jeg troede, at flere indgangsjob for funktionærer ville være forsvundet nu, end der faktisk er. […] Jeg tror ikke, vi får den slags jobapokalypse, som nogle af virksomhederne i vores branche taler for eller om.',
      original: 'I’m delighted to be wrong about this, I thought there would have been more impact on entry-level white-collar jobs being eliminated by now than has actually happened. […] I don’t think we’re going to have the kind of jobs apocalypse that some of the companies in our space advocate or talk about.',
      kilde: 'ITPro efter Reuters, juni 2026',
      url: 'https://www.itpro.com/technology/artificial-intelligence/openai-ceo-sam-altman-pours-cold-water-on-ai-jobs-apocalypse-claims',
      interesse: 'OpenAI laver ChatGPT. Altman har tidligere selv advaret om, at AI kan erstatte mange job.',
    },
    {
      gruppe: 'tech',
      navn: 'Dario Amodei',
      rolle: 'administrerende direktør, Anthropic',
      dato: '2026-05-05',
      citat: 'AI udvikler sig hurtigere end alle tidligere teknologier. Og når man belaster et system mere, end det normalt bliver belastet, kan man få mærkelige reaktioner og store forstyrrelser. […] Virksomhederne har et valg. De kan gøre det samme med færre ressourcer, og det fører til ting som fyringer. Eller de kan gøre mere med de samme ressourcer. Men det kræver kreativitet.',
      original: 'AI is moving faster than all these previous technologies. And so when you strain a system more than, you know, than it’s usually strained, it’s possible you get these weird behaviors and this big disruption. […] Companies have a choice. They can do the same thing with less resources — and that leads to things like layoffs — or they can do more with the same amount of resources. But that requires creativity.',
      kilde: 'Fortune, 5. maj 2026',
      url: 'https://fortune.com/2026/05/05/dario-amodei-jevons-paradox-will-ai-wipe-out-white-collar-jobs/',
      interesse: 'Anthropic laver AI-modellen Claude og sælger den til virksomheder. I 2025 advarede Amodei om, at AI kunne fjerne halvdelen af indgangsjobbene for funktionærer; i 2026 har han nuanceret det budskab.',
    },
    {
      gruppe: 'forskning',
      navn: 'Geoffrey Hinton',
      rolle: 'AI-forsker, nobelprisvinder i fysik 2024 og professor emeritus ved University of Toronto',
      dato: '2026-11-18',
      citat: '[Der er også] risikoen for massiv arbejdsløshed. Jeg mener, jeg tror ikke, at AI-lederne har til hensigt at skabe massiv arbejdsløshed. Jeg tror, det er en bivirkning af, at de prøver at tjene mange penge.',
      original: '[…] but also the risk of massive unemployment. I mean, I don’t think the AI leaders intend to cause massive unemployment. I think it’s a side effect of them trying to make lots of money.',
      kilde: 'TED, interview fra TEDAI Wien, offentliggjort 18. november 2026',
      url: 'https://www.ted.com/talks/geoffrey_hinton_the_godfather_of_ai_on_the_risks_that_worry_him_most/transcript',
      interesse: 'Hinton forlod Google i 2023 for frit at kunne advare om risiciene ved AI.',
    },
    {
      gruppe: 'forskning',
      navn: 'Anders Humlum',
      rolle: 'dansk økonom ved University of Chicago, der har undersøgt AI-brugen blandt 25.000 danske lønmodtagere',
      dato: '2026',
      citat: 'Den hurtigste udbredelse af en teknologi i nyere tid har hurtigt ændret, hvordan folk udfører deres arbejde, men to år efter er ændringerne endnu ikke slået igennem i lønsedlerne. Ser man kun på de overordnede tal for beskæftigelse og løn, overser man den omstilling, der allerede er i gang.',
      original: 'The fastest technology adoption in recent history has rapidly reshaped how people do their jobs — but two years in, those changes have not yet surfaced in workers’ paychecks. Looking only at headline employment and wage numbers will miss the transformation already underway.',
      kilde: 'Rockwool Foundation Berlin, 2026',
      url: 'https://www.rfberlin.com/research-insights/still-waters-rapid-currents/',
    },
    {
      gruppe: 'danmark',
      navn: 'Søren Kryhlmand',
      rolle: 'viceadministrerende direktør, Dansk Industri (DI)',
      dato: '2026-09-16',
      citat: 'De virksomheder, der er længst fremme med AI, ser også ud til at skabe flere job.',
      kilde: 'A4 Medier, 16. september 2026',
      url: 'https://www.a4medier.dk/beskaeftigelse/artikel/dikommentarai',
      interesse: 'DI er arbejdsgivernes organisation og taler for virksomheder, der investerer i AI.',
    },
    {
      gruppe: 'danmark',
      navn: 'Morten Skov Christiansen',
      rolle: 'formand, Fagbevægelsens Hovedorganisation (FH)',
      dato: '2026-09-24',
      citat: 'Jeg mener, at det er åbenlyst: Ingen teknologi kan lykkes uden at involvere dem, der faktisk skal bruge den. De kender opgaverne. De kan se, hvor teknologien hjælper, og hvor der er brug for menneskelig dømmekraft.',
      kilde: 'FH, 24. september 2026',
      url: 'https://fho.dk/blog/2026/09/24/morten-skov-ai-lykkes-kun-hvis-loenmodtagerne-er-med/',
      interesse: 'FH er fagbevægelsens hovedorganisation og taler for lønmodtagerne.',
    },
  ],
  tal: `
<p>Eksperterne peger i forskellige retninger. Tallene fra Danmark tegner et mere roligt billede:</p>
<ul>
<li><strong>Beskæftigelsen er steget.</strong> Ifølge Nationalbanken er beskæftigelsen steget med knap 90.000 personer, siden ChatGPT kom i 2022. Virksomheder, der er begyndt at bruge AI, vokser dog langsommere end andre. Læs mere i <a href="/guides/virksomheder-med-ai-ansaetter-faerre/">Virksomheder med AI ansætter færre</a>.</li>
<li><strong>Ingen effekt på løn og arbejdstid endnu.</strong> Humlums undersøgelse af danske lønmodtagere finder ingen målbar effekt på løn og arbejdstimer, men en stor omlægning af opgaverne.</li>
<li><strong>Hvorfor er eksperterne uenige?</strong> Ofte fordi de måler forskellige ting. <a href="/guides/virksomheder-med-ai-ansaetter-faerre/#hvorfor-uenige">Se forklaringen</a>.</li>
<li><strong>Jobtemperaturen</strong> på forsiden følger løbende, om ledigheden udvikler sig anderledes i de fag, hvor AI kan mest.</li>
</ul>
`,
};

// Nationalbankens analyse (16. september 2026). Alle tal er tjekket i analysens PDF.
export const nationalbanken = {
  slug: 'guides/virksomheder-med-ai-ansaetter-faerre',
  title: 'Virksomheder med AI ansætter færre: Nationalbankens analyse kort fortalt',
  description: 'Kort svar: Danske virksomheder, der begyndte at bruge AI, er vokset mindre i antal ansatte. Det skyldes især færre nyansættelser, ikke flere fyringer. Den samlede beskæftigelse er endnu ikke påvirket.',
  h1: 'Virksomheder med AI ansætter færre, men fyrer ikke flere',
  opdateret: '2026-12-28',
  kortSvar: 'Danske virksomheder, der begyndte at bruge AI, er vokset mindre i antal ansatte end før. Det skyldes især færre nyansættelser, ikke flere fyringer. Den samlede beskæftigelse i Danmark er endnu ikke påvirket.',
  kilde: { navn: 'Danmarks Nationalbank: Kunstig intelligens og arbejdsmarkedet: Omstillingen er begyndt (Analyse nr. 16, 16. september 2026)', url: 'https://www.nationalbanken.dk/media/thjera0n/kunstig-intelligens-og-arbejdsmarkedet-omstillingen-er-begyndt.pdf' },
  body: `
<h2>Hvad betyder det for dig?</h2>
<ul>
<li><strong>Er du ung eller nyuddannet,</strong> kan det blive sværere at komme ind i virksomheder, der bruger meget AI. Men indtil nu har andre virksomheder ansat i stedet.</li>
<li><strong>Har du et job,</strong> peger Nationalbankens analyse ikke på flere fyringer. Det, der ændrer sig, er opgaverne, og hvor mange nye der ansættes.</li>
<li><strong>Uanset hvad</strong> er det en god idé at lære at bruge AI i dit fag. Se <a href="/laer-at-bruge-ai/">Lær at bruge AI</a>.</li>
</ul>

<h2>Hvad har Nationalbanken undersøgt?</h2>
<p>Nationalbanken har sammenlignet danske virksomheder, der begyndte at bruge AI i 2023 og 2024, med virksomheder, der ikke brugte AI. Spørgsmålet er, om antallet af ansatte udvikler sig anderledes, efter at en virksomhed tager AI i brug. Ifølge analysen bruger 59 % af virksomhederne nu AI-værktøjer.</p>

<h2>Hvad fandt de?</h2>
<ul>
<li><strong>Lavere vækst i antal ansatte.</strong> En virksomhed, der begyndte at bruge AI, havde efterfølgende en beskæftigelsesvækst, der i gennemsnit var omkring 8 % lavere end virksomhedens egen tidligere trend. Sidst i perioden var forskellen omkring 11 %.</li>
<li><strong>Færre nyansættelser, ikke flere fyringer.</strong> Nationalbanken skriver: “Tilpasningen i beskæftigelsen sker primært gennem færre nyansættelser”. Antallet af medarbejdere, der stopper, følger den hidtidige udvikling.</li>
<li><strong>Især yngre og højtuddannede.</strong> Den lavere vækst er især koncentreret blandt yngre og medarbejdere med længere uddannelse.</li>
<li><strong>Især mindre virksomheder.</strong> Det var primært virksomheder med op til 100 ansatte, der tilpassede beskæftigelsen. Den typiske større virksomhed holdt fast i sin vækst.</li>
</ul>

<h2>Hvad betyder det for hele Danmark?</h2>
<p>Endnu ikke meget. Ifølge Nationalbanken er der ikke tydelige tegn på, at AI samlet set har givet større ledighed eller ændret lønningerne. Det gælder også for de yngre. De, der ellers ville være blevet ansat i virksomheder med AI, har i stedet fået job i andre virksomheder.</p>
<p>Nationalbanken har lavet en grov beregning: Den lavere vækst i virksomhederne, der tog AI i brug i 2023, svarer til omkring 5.700 personer. Det er 0,33 % af alle nyansættelser i Danmark over to år. Nationalbanken understreger, at den faktiske effekt kan være en anden, og at usikkerheden om fremtiden er meget stor.</p>

<h2 id="hvorfor-uenige">Hvorfor siger eksperterne forskellige ting?</h2>
<p>Overskrifterne om AI og job kan virke modstridende. Det skyldes ofte, at undersøgelserne måler forskellige ting:</p>
<ul>
<li><strong>Virksomheder eller hele landet.</strong> Nationalbanken finder lavere vækst i de virksomheder, der bruger AI, men ingen effekt på den samlede beskæftigelse. Begge dele kan være sandt på samme tid, fordi folk finder job andre steder.</li>
<li><strong>Ansættelser eller løn og arbejdstid.</strong> En dansk undersøgelse af Anders Humlum og Emilie Vestergaard finder ingen forskel i løn og arbejdstimer for dem, der bruger AI. Det modsiger ikke, at virksomhederne ansætter færre nye.</li>
<li><strong>Hvad tæller som “AI-brug”?</strong> Nogle undersøgelser tæller alle, der har prøvet en chatbot. Andre tæller kun virksomheder, der bruger AI fast. Derfor kan tallene for, hvor mange der bruger AI, være meget forskellige.</li>
<li><strong>Kort tid.</strong> ChatGPT kom i slutningen af 2022. Effekter på arbejdsmarkedet tager tid, og de første tal bliver ofte rettet senere.</li>
</ul>
<p>Se også <a href="/guides/hvad-ved-vi-om-ai-og-job/">Hvad ved vi, og hvad ved vi ikke?</a>, <a href="/guides/eksperter-om-ai-og-job-2026/">Hvad siger eksperterne?</a> og <a href="/sadan-beregnes-barometeret/">metoden bag jobtemperaturen</a>.</p>
`,
};

// Hvad kan AI nu? Eksemplerne forældes hurtigt: ret tal og `opdateret` et par gange om året.
// `fag` er job-id'er fra data/jobs.json. Et ukendt id stopper bygningen.
export const kanAI = {
  slug: 'guides/hvad-kan-ai',
  title: 'Hvad kan AI nu, og hvad betyder det for dit job?',
  description: 'Kort svar: AI kan løse hele opgaver på en computer, forstå video og hjælpe med at læse røntgenbilleder. Se seks eksempler med tal, og hvilke job de rører ved.',
  h1: 'Hvad kan AI nu, og hvad betyder det for dit job?',
  opdateret: '2026-12-31',
  kortSvar: 'AI kan i dag løse hele opgaver på en computer, forstå video og hjælpe med at læse røntgenbilleder. Men den laver stadig fejl, kan ikke tage ansvar og er langsom til arbejde med hænderne.',
  intro: '<p>Her er seks eksempler fra virkeligheden. At AI kan klare en opgave, er ikke det samme som, at jobbet forsvinder.</p>',
  friskhed: 'Eksemplerne er samlet i december 2026. Det går hurtigt, så nogle af tallene kan være ændret, når du læser dette.',
  eksempler: [
    { id: 'hele-opgaver', titel: '1. Løse en hel opgave fra start til slut',
      tekst: [
        'Før skulle du bede AI om én ting ad gangen. Nu kan den få en hel opgave, arbejde selv og aflevere et færdigt resultat.',
        'Testen Remote Labor Index bruger 240 rigtige opgaver, som freelancere er blevet betalt for, fx grafik, video, tegninger, dataanalyse og hjemmesider. Mennesker vurderer, om resultatet er mindst lige så godt som det, en fagperson har lavet. I oktober 2025 klarede den bedste AI 2,5 % af opgaverne. I december 2026 var det 52,9 %.',
      ],
      mangler: 'Næsten halvdelen af opgaverne blev ikke gode nok. Testen har heller ikke opgaver med fysisk arbejde eller direkte kontakt med kunden, og det er en stor del af mange job.',
      fag: ['grafikere', 'webudvikler', 'dataanalytiker', 'tekstforfatter'],
      kilder: [{ navn: 'Scale Labs: Remote Labor Index, rangliste', url: 'https://labs.scale.com/leaderboard/rli' }, { navn: 'Center for AI Safety om testen', url: 'https://safe.ai/blog/significant-increase-in-digital-labor-automation' }] },
    { id: 'video', titel: '2. Forstå, hvad der sker i en video',
      tekst: [
        'Den nye ChatGPT, som kom i december 2026, kan analysere billede og lyd i en video samlet. DR har testet den sammen med Danmarks Medie- og Journalisthøjskole.',
        'Uden lyd aflæste den 18 ud af 24 ord på en persons læber. Den gav også ti bud på en skjult firecifret kode ud fra håndens bevægelser, og det mest sandsynlige bud var rigtigt. Ifølge eksperten i artiklen kræver det næsten ingen viden at gøre det samme.',
      ],
      mangler: 'Det var kun få forsøg, og den tog fejl af hvert fjerde ord. Den slags kan også misbruges til overvågning, så der vil være mange steder, hvor det ikke må bruges.',
      fag: ['politibetjent', 'journalister'],
      kilder: [{ navn: 'DR Verificerer (december 2026)', url: 'https://www.dr.dk/verificerer/kan-chatgpt-s-nyeste-version-aflure-din-kode-uden-se-skaermen-vi-har-testet-den' }] },
    { id: 'roentgenbilleder', titel: '3. Hjælpe med at læse røntgenbilleder',
      tekst: [
        'I Region Hovedstaden hjælper AI lægerne med at undersøge for brystkræft. Den finder de billeder, der ser mistænkelige ud.',
        'Københavns Universitet har sammenlignet tiden før og efter. Med AI blev der fundet 82 tilfælde af brystkræft for hver 10.000 undersøgelser mod 70 før. Samtidig fik lægerne 33,4 % mindre arbejde med at vurdere billederne.',
      ],
      mangler: 'AI arbejder her sammen med erfarne læger. Den stiller ikke diagnosen alene, og den taler ikke med patienten. Tallene er fra 2024 og gælder kun brystkræft.',
      fag: ['laege', 'tandlaege'],
      kilder: [{ navn: 'Københavns Universitet (juni 2024)', url: 'https://www.ku.dk/nyheder/alle-nyheder/ai-opdager-flere-tilfaelde-af-brystkraeft-i-hovedstaden' }] },
    { id: 'tale', titel: '4. Skrive ned, hvad du siger',
      tekst: [
        'AI kan lave tale om til tekst, og det bliver brugt på hospitaler i alle regioner. Lægen taler, og journalen bliver skrevet.',
        'En forsker fra Københavns Universitet har fulgt et dansk hospital i to år. Skrivearbejdet forsvandt ikke bare. Lægerne brugte tid på at rette fejl og fik også opgaver, som sekretærerne før tog sig af.',
      ],
      mangler: 'Teksten skal læses igennem, for en fejl i en journal kan være farlig. Eksemplet viser også, at arbejde kan flytte fra én person til en anden i stedet for at forsvinde.',
      fag: ['laegesekretaer', 'laege', 'social-og-sundhedsassistent'],
      kilder: [{ navn: 'Kristeligt Dagblad (marts 2026)', url: 'https://www.kristeligt-dagblad.dk/danmark/ai-loesning-tager-tid-fra-patienter-og-oeger-presset-paa-laeger' }] },
    { id: 'sager', titel: '5. Behandle enkle sager',
      tekst: [
        'Følger en sag faste regler, kan AI nogle gange klare den helt selv. Topdanmark fortalte i 2024, at deres AI på få sekunder kan sige ja til at dække en ulykke, fx en brækket arm.',
        'I kommunerne går det langsommere. Ingeniøren spurgte i december 2026 landets 98 kommuner. 89 af dem havde endnu ikke sparet et eneste årsværk med AI.',
      ],
      mangler: 'Hos Topdanmark tager en medarbejder over, når der er tvivl, eller når skaden ikke er dækket. Et nej skal kunne forklares, og nogen skal stå inde for det.',
      fag: ['forsikringsmedarbejder', 'sagsbehandler', 'bankraadgiver'],
      kilder: [{ navn: 'Topdanmark (maj 2024)', url: 'https://via.ritzau.dk/pressemeddelelse/13844656/ai-vaerktoj-skal-give-skadesramte-danskere-lynhurtig-afklaring?publisherId=13559199&lang=da' }, { navn: 'Ingeniøren (december 2026)', url: 'https://ing.dk/artikel/kommuner-bruger-flere-penge-paa-ai-end-de-sparer' }] },
    { id: 'robotter', titel: '6. Fylde varer på hylderne',
      tekst: [
        'I en Føtex ved København øver robotter, der ligner mennesker, sig i at sætte varer på plads. Målet er, at de kan gøre det selv om natten fra begyndelsen af 2027.',
        'Der er meget arbejde i det. Ifølge Føtex bruger de ansatte 40 til 50 % af tiden på at fylde hylder op.',
      ],
      mangler: 'I oktober 2026 blev hver bevægelse stadig styret af et menneske, og robotterne var langsommere end de ansatte. Loven skal også ændres, før de må gå selv rundt mellem kunderne.',
      fag: ['butiksassistent', 'lagermedarbejder', 'produktionsmedarbejder'],
      kilder: [{ navn: 'Africanews/AP (oktober 2026)', url: 'https://www.africanews.com/amp/2026/10/11/denmark-tests-humanoid-robots-in-supermarkets-to-help-to-ease-staff-workload-at-night/' }] },
  ],
  betydning: `
<h2>Hvad betyder det for dit job?</h2>
<ul>
<li><strong>Arbejder du mest ved en computer,</strong> kan AI klare flere af dine opgaver nu end for et år siden. Bliv god til at give den opgaver og til at kontrollere resultatet.</li>
<li><strong>Arbejder du med hænderne eller med mennesker,</strong> kan AI især tage papirarbejdet. Robotter er på vej, men de er langt fra at kunne det samme som dig.</li>
<li><strong>Uanset hvad</strong> bliver det vigtigere at kunne se, når AI tager fejl. Det kræver, at du selv kan dit fag.</li>
</ul>
<p>Risikomærkerne på vores jobsider bygger på en vurdering fra FN's arbejdsorganisation ILO fra 2025. AI er blevet bedre siden, og robotter tæller ikke med. Derfor kan et job godt ændre sig mere, end mærket viser.</p>
<p><a href="/vil-ai-overtage/">Find dit job</a> · <a href="/laer-at-bruge-ai/">Lær at bruge AI</a></p>
`,
};

// Hvad ved vi, og hvad ved vi ikke? Alle tal er læst i originalerne (december 2026). Tjek dem igen, når DØR, Nationalbanken,
// Stanford eller Yale kommer med nyt. Status for jobtemperaturen sættes ind af build.mjs, så den altid passer.
const DOERS = { navn: 'De Økonomiske Råd, efterår 2026', url: 'https://dors.dk/files/media/E26_Disk_Kapitel%20II.pdf' };
const NB = { navn: 'Nationalbanken, september 2026', url: nationalbanken.kilde.url };
export const hvadVed = {
  slug: 'guides/hvad-ved-vi-om-ai-og-job',
  title: 'AI og job: Hvad ved vi, og hvad ved vi ikke?',
  description: 'Kort svar: AI har ændret opgaverne på mange arbejdspladser, men indtil nu er der ikke tegn på, at vi samlet er færre i arbejde i Danmark. Se, hvad vi ved, hvad der er tegn på, og hvad ingen ved.',
  h1: 'Hvad ved vi om AI og job, og hvad ved vi ikke?',
  opdateret: '2026-12-31',
  kortSvar: 'AI har ændret opgaverne på mange arbejdspladser, men indtil nu er der ikke tegn på, at vi samlet er færre i arbejde i Danmark. Der er tegn på, at virksomheder med AI ansætter færre unge. Hvordan det ser ud om fem år, ved ingen.',
  afsnit: [
    { id: 'det-ved-vi', titel: 'Det ved vi', punkter: [
      { titel: 'AI er kommet hurtigt ud på arbejdspladserne.', tekst: '59 % af danske virksomheder bruger nu AI-værktøjer.', kilder: [NB] },
      { titel: 'Der er blevet flere ansatte i de mest udsatte stillinger, ikke færre.', tekst: 'Fra november 2022 til november 2025 steg antallet med ca. 5 %. I hele landet steg det med 7,5 %, så de udsatte stillinger vokser langsommere end resten.', kilder: [DOERS] },
      { titel: 'Opgaverne ændrer sig før lønnen.', tekst: 'En undersøgelse af 25.000 danskere i 11 udsatte fag fandt ingen målbar forskel i løn og arbejdstid for dem, der bruger AI. Men nogle havde fået helt nye opgaver. Tallene går til og med 2024.', kilder: [{ navn: 'Humlum og Vestergaard, 2026', url: 'https://www.rfberlin.com/research-insights/still-waters-rapid-currents/' }] },
    ] },
    { id: 'det-er-der-tegn-paa', titel: 'Det er der tegn på', punkter: [
      { titel: 'Virksomheder med AI ansætter færre unge.', tekst: 'Danske virksomheder, der begyndte at bruge AI i 2023 og 2024, er siden vokset langsommere. Det handler næsten kun om de 18 til 30-årige. Ser man på hele landet, er der ikke færre unge i arbejde. En analyse fra Dansk Industri peger den anden vej: Virksomheder, der bruger AI systematisk, er vokset mere end andre.', kilder: [NB, DOERS] },
      { titel: 'Unge i USA har sværere ved at komme ind i udsatte job.', tekst: 'Der er ca. 19 % færre 22 til 25-årige i de mest udsatte job, end der ville have været, hvis de havde fulgt andre unge. Forskerne siger selv, at de ikke kan vide, hvor meget der skyldes AI. Andre undersøgelser har ikke entydigt fundet det samme.', kilder: [{ navn: 'Stanford, august 2026', url: 'https://digitaleconomy.stanford.edu/news/canariesaug26/' }, DOERS] },
    ] },
    { id: 'det-ved-vi-ikke', titel: 'Det ved vi ikke', punkter: [
      { titel: 'Om det er AI, der er grunden.', tekst: 'Job, hvor AI kan meget, var også anderledes før ChatGPT. De kræver fx oftere en lang uddannelse og bliver ramt mindre, når økonomien går dårligt. Derfor er det svært at vide, hvad der skyldes AI, og hvad der skyldes noget andet.', kilder: [{ navn: 'Yale Budget Lab, maj 2026', url: 'https://budgetlab.yale.edu/research/what-we-do-and-dont-know-about-how-ai-affecting-labor-market' }] },
      { titel: 'Hvordan det ser ud om fem år.', tekst: 'Undersøgelserne dækker kun de første år, og AI er blevet meget bedre undervejs. Nationalbanken kan ikke afvise, at der samlet bliver færre i arbejde. Der kan også blive flere.', kilder: [DOERS, NB] },
      { titel: 'Hvor mange nye job der kommer.', tekst: 'AI kan både fjerne opgaver og skabe nye, fx at kontrollere det, AI laver. Vi har ikke fundet et sikkert tal for, hvad der fylder mest.', kilder: [DOERS] },
      { titel: 'Hvad der sker med netop dit job.', tekst: 'Vores risikomærker viser, hvor meget AI kan udføre af opgaverne. De viser ikke, om din arbejdsplads bruger AI, eller om jobbet forsvinder.', link: 'job' },
    ] },
  ],
  tegn: `
<h2 id="hvad-kan-aendre-svaret">Hvad kan ændre svaret?</h2>
<p>Tre ting ville gøre os mere bekymrede:</p>
<ul>
<li>Ledigheden bliver ved med at stige mere i de fag, hvor AI kan mest.</li>
<li>Færre unge kommer i arbejde i hele landet, ikke kun i virksomheder med AI.</li>
<li>Lønnen begynder at falde i de fag, hvor AI kan mest.</li>
</ul>`,
};
