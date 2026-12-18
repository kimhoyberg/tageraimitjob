// Guides og artikler under "Guides". HTML er tilladt i body.
// Citater skal være ordrette og have en kilde, der kan linkes til. Engelske citater står både på dansk og i originalen.

export const guidesOversigt = {
  slug: 'guides',
  title: 'Guides om AI og arbejde: kom i gang, søg job og forstå fremtiden',
  description: 'Praktiske guides til at bruge AI på jobbet og i jobsøgningen, og en opsamling af, hvad eksperterne siger om AI og job.',
  h1: 'Guides',
  lede: 'Praktiske guides til at bruge AI på jobbet og når du søger job, og artikler om, hvad vi ved om AI og arbejde.',
  opdateret: '2026-12-17',
};

export const jobsamtale = {
  slug: 'guides/jobsamtale-med-ai',
  title: 'Brug AI til at forberede en jobsamtale: sådan gør du',
  description: 'Kort svar: AI kan stille dig typiske spørgsmål og give feedback på dine svar, så du står roligere til samtalen. Se fem trin og en prompt, du kan bruge.',
  h1: 'Brug AI til at forberede en jobsamtale',
  opdateret: '2026-12-14',
  kortSvar: 'AI er god til at stille dig spørgsmål, du kan øve dig på, og til at give feedback på dine svar. Men samtalen tager du selv, og eksemplerne skal være dine egne.',
  body: `
<h2>Sådan gør du i fem trin</h2>
<ol class="steps">
<li><strong>Saml stillingsopslaget og dit CV.</strong> Fjern CPR-nummer, adresse og andre personlige oplysninger, før du deler noget med en chatbot.</li>
<li><strong>Bed om de spørgsmål, du sandsynligvis får.</strong> Både om faget og om dig som person, fx samarbejde, fejl du har lært af, og hvorfor du søger jobbet.</li>
<li><strong>Øv dig højt.</strong> Svar med dine egne ord, gerne med et konkret eksempel: hvad var situationen, hvad gjorde du, og hvordan gik det?</li>
<li><strong>Bed om ærlig feedback.</strong> Er svaret klart? Er det for langt? Mangler der et eksempel?</li>
<li><strong>Forbered dine egne spørgsmål.</strong> Bed AI om forslag til gode spørgsmål til arbejdsgiveren, og vælg dem, der betyder noget for dig.</li>
</ol>

<h2>Eksempel på en prompt</h2>
<p>Kopiér teksten, og udskift det i kantede parenteser:</p>
<pre class="prompt">Jeg skal til jobsamtale. Her er stillingsopslaget og mit CV.
Stil mig ét spørgsmål ad gangen, som en arbejdsgiver typisk vil stille til netop dette job.
Vent på mit svar, og giv mig derefter kort og ærlig feedback: Hvad var godt, og hvad kan jeg gøre bedre?
Brug et enkelt og venligt sprog.

Stillingsopslag:
[indsæt stillingsopslaget]

Mit CV:
[indsæt dit CV uden CPR-nummer og adresse]</pre>

<h2>Pas på</h2>
<ul>
<li><strong>AI kender ikke virksomheden indefra.</strong> Læs selv virksomhedens hjemmeside, og tjek de fakta, AI nævner.</li>
<li><strong>Lær ikke svarene udenad.</strong> Indøvede AI-svar lyder hurtigt ens. Brug feedbacken til at gøre dine egne svar bedre.</li>
<li><strong>Del ikke fortrolige oplysninger</strong> fra dit nuværende eller tidligere job.</li>
<li><strong>Brug AI før samtalen, ikke under den.</strong> Også ved en videosamtale skal svarene være dine egne.</li>
</ul>
`,
  faq: [
    { q: 'Kan AI hjælpe mig med at forberede en jobsamtale?', a: 'Ja. AI kan stille dig typiske spørgsmål og give feedback på dine svar, så du er bedre forberedt og føler dig mere rolig.' },
    { q: 'Må jeg bruge AI under en jobsamtale?', a: 'Nej. Samtalen handler om at lære dig at kende, så svarene skal være dine egne. Det gælder også, når samtalen foregår på video.' },
    { q: 'Kan AI hjælpe med lønforhandling?', a: 'AI kan hjælpe dig med at øve, hvad du vil sige. Spørg din fagforening om lønniveauet i dit fag, så du har tal, du kan stole på.' },
  ],
};

export const vejledning = {
  slug: 'guides/undervisning-og-vejledning',
  title: 'Brug Tager AI mit job? i undervisning og vejledning',
  description: 'Kort svar: Siden er et godt sted at starte, når man vil tale om AI og fremtidens job i udskolingen, på ungdomsuddannelser og i vejledning. Se forslag til forløb og spørgsmål.',
  h1: 'Brug siden i undervisning og vejledning',
  opdateret: '2026-12-17',
  kortSvar: 'Siden er et godt sted at starte, når man vil tale om AI og job. Men vurderingerne er skøn, ikke facit.',
  body: `
<h2>Hvem er siden til?</h2>
<p>Siden er skrevet til alle, der er nysgerrige på AI og job. Den kan også bruges af lærere i udskolingen og på ungdomsuddannelser, af studie- og erhvervsvejledere og af jobkonsulenter. Teksterne er korte og skrevet i almindeligt sprog.</p>

<h2>Et forslag til et forløb</h2>
<ol class="steps">
<li><strong>Start med jobtemperaturen på <a href="/">forsiden</a>.</strong> Den viser, om ledigheden i de fag, hvor AI kan mest, udvikler sig anderledes end før ChatGPT. Snak om, hvad tallene kan, og hvad de ikke kan: De viser en udvikling, ikke en årsag.</li>
<li><strong>Find et job på <a href="/vil-ai-overtage/">Dit fag</a>.</strong> Lad eleverne vælge et job, de kender eller drømmer om. Hvilke opgaver kan AI tage, og hvad bliver hos mennesker?</li>
<li><strong>Se på uddannelserne.</strong> Uddannelsessiderne viser ledigheden blandt nyuddannede og søgningen til uddannelsen, med links til kilderne.</li>
<li><strong>Kig på de sikreste fag.</strong> <a href="/job-ai-ikke-kan-overtage/">Job AI ikke kan overtage</a> viser, hvad der gør et job svært for AI: hænder, nærvær og ansvar.</li>
<li><strong>Øv kildekritik med <a href="/nyheder/">nyhederne</a>.</strong> Sammenlign overskrifter om samme emne fra forskellige medier. Hvem udtaler sig, og hvad bygger påstandene på?</li>
</ol>

<h2>Spørgsmål til samtalen</h2>
<ul>
<li>Hvilke opgaver i dit drømmejob kunne AI hjælpe med? Hvilke ville du helst selv lave?</li>
<li>Hvorfor er et job, der er udsat for AI, ikke det samme som et job, der forsvinder?</li>
<li>Hvorfor kan vi ikke se ud fra ledighedstallene alene, om det er AI, der er årsagen?</li>
<li>Hvad har job, som AI har svært ved, til fælles?</li>
<li>Eksperterne er uenige om, hvad AI vil betyde for job. Hvordan kan man forholde sig til det? Se <a href="/guides/eksperter-om-ai-og-job-2026/">Hvad siger eksperterne?</a></li>
</ul>

<h2>Til vejledning</h2>
<ul>
<li><strong>Brug siden som samtalestarter, ikke som facit.</strong> Vurderingerne af job og uddannelser er skøn, der bygger på, hvad AI kan i dag.</li>
<li><strong>Kombinér med andre kilder.</strong> <a href="https://www.ug.dk">UddannelsesGuiden</a> har adgangskrav og jobmuligheder, og a-kasser og fagforeninger kender arbejdsmarkedet i deres fag.</li>
<li><strong>Fokusér på det, man selv kan gøre.</strong> Hver jobside har et afsnit med konkrete råd, og <a href="/laer-at-bruge-ai/">Lær at bruge AI</a> giver gode første skridt.</li>
</ul>

<h2>Godt at vide</h2>
<ul>
<li>Siden er gratis og kræver intet login. Du må gerne linke til den og vise den i undervisningen.</li>
<li>Til matematik og samfundsfag kan jobtemperaturen hentes måned for måned som en CSV-fil, der kan åbnes i Excel. Linket står på <a href="/sadan-beregnes-barometeret/">metodesiden</a>, som også forklarer beregningen.</li>
</ul>
`,
  faq: [
    { q: 'Hvilke klassetrin passer siden til?', a: 'Teksterne er skrevet i almindeligt sprog og kan bruges fra udskolingen og op. Metodesiden og tallene passer bedst til ungdomsuddannelser og voksne.' },
    { q: 'Kan eleverne stole på vurderingerne?', a: 'Vurderingerne er skøn, der bygger på forskning og på, hvad AI kan i dag. Brug dem til at sætte en samtale i gang, ikke som et endeligt svar.' },
  ],
};

// Opsamling af, hvad eksperterne har sagt om AI og job i året. Opdateres hvert år.
export const eksperter2026 = {
  slug: 'guides/eksperter-om-ai-og-job-2026',
  title: 'Hvad sagde eksperterne om AI og job i 2026? Citater og tal',
  description: 'Tech-direktører, forskere og danske stemmer om AI og job i 2026. Med kilder, forbehold og de faktiske tal fra Danmark.',
  h1: 'Hvad sagde eksperterne om AI og job i 2026?',
  opdateret: '2026-12-14',
  lede: 'Der bliver sagt meget om, hvad AI gør ved vores job. Her har vi samlet nogle af de vigtigste udtalelser fra 2026 og sat dem op mod, hvad tallene faktisk viser i Danmark.',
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
      gruppe: 'tech',
      navn: 'Satya Nadella',
      rolle: 'administrerende direktør, Microsoft',
      dato: '2026-01-22',
      citat: 'Jeg tror, vi hurtigt vil miste samfundets accept af at bruge en knap ressource som energi til at generere [AI-svar], hvis det ikke forbedrer sundhed, uddannelse, effektiviteten i den offentlige sektor og konkurrenceevnen i den private sektor på tværs af alle brancher, små som store.',
      original: 'I think we will quickly lose the social permission to take something like energy, which is a scarce resource, and use it to generate these tokens, if these tokens are not improving health outcomes, education outcomes, public sector efficiency, private sector competitiveness across all sectors, small and large.',
      kilde: 'The Register, 22. januar 2026 (World Economic Forum i Davos)',
      url: 'https://www.theregister.com/2026/01/22/future_ai_jobs_tech_bigshots/',
      interesse: 'Microsoft sælger AI-værktøjer som Copilot og er storaktionær i OpenAI.',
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
      navn: 'Kristalina Georgieva',
      rolle: 'administrerende direktør, Den Internationale Valutafond (IMF)',
      dato: '2026-01-24',
      citat: 'Vågn op. […] AI er virkelig, og den forandrer vores verden hurtigere, end vi kan nå at få styr på det.',
      original: 'Wake up. […] AI is for real and it is transforming our world faster than we are getting a handle.',
      kilde: 'Fortune, 24. januar 2026 (World Economic Forum i Davos)',
      url: 'https://fortune.com/2026/01/24/ai-productivity-economic-spillover-low-wage-workers-imf-chief-kristalina-georgieva/',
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
      navn: 'Danmarks Nationalbank',
      rolle: 'analyse af AI og det danske arbejdsmarked',
      dato: '2026-09-16',
      citat: 'På baggrund af unikke danske data findes der klare indikationer på, at virksomheder, som implementerer AI, efterfølgende har en lavere beskæftigelsesvækst end øvrige sammenlignelige virksomheder. Omvendt er der dog ikke sket større ændringer i den samlede beskæftigelse.',
      kilde: 'Danmarks Nationalbank, 16. september 2026',
      url: 'https://www.nationalbanken.dk/da/viden-og-nyheder/publikationer-og-taler/analyse/2026/kunstig-intelligens-og-arbejdsmarkedet-omstillingen-er-begyndt',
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
<p>Udtalelserne peger i forskellige retninger. Tallene fra Danmark tegner et mere roligt billede:</p>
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
  opdateret: '2026-12-18',
  kortSvar: 'Danske virksomheder, der begyndte at bruge AI, er vokset mindre i antal ansatte end før. Det skyldes især færre nyansættelser, ikke flere fyringer. Den samlede beskæftigelse i Danmark er endnu ikke påvirket.',
  kilde: { navn: 'Danmarks Nationalbank: Kunstig intelligens og arbejdsmarkedet: Omstillingen er begyndt (Analyse nr. 16, 16. september 2026)', url: 'https://www.nationalbanken.dk/media/thjera0n/kunstig-intelligens-og-arbejdsmarkedet-omstillingen-er-begyndt.pdf' },
  body: `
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

<h2>Hvad betyder det for dig?</h2>
<ul>
<li><strong>Er du ung eller nyuddannet,</strong> kan det blive sværere at komme ind i virksomheder, der bruger meget AI. Men indtil nu har andre virksomheder ansat i stedet.</li>
<li><strong>Har du et job,</strong> peger analysen ikke på flere fyringer. Det, der ændrer sig, er opgaverne, og hvor mange nye der ansættes.</li>
<li><strong>Uanset hvad</strong> er det en god idé at lære at bruge AI i dit fag. Se <a href="/laer-at-bruge-ai/">Lær at bruge AI</a>.</li>
</ul>

<h2 id="hvorfor-uenige">Hvorfor siger eksperterne forskellige ting?</h2>
<p>Overskrifterne om AI og job kan virke modstridende. Det skyldes ofte, at undersøgelserne måler forskellige ting:</p>
<ul>
<li><strong>Virksomheder eller hele landet.</strong> Nationalbanken finder lavere vækst i de virksomheder, der bruger AI, men ingen effekt på den samlede beskæftigelse. Begge dele kan være sandt på samme tid, fordi folk finder job andre steder.</li>
<li><strong>Ansættelser eller løn og arbejdstid.</strong> En dansk undersøgelse af Anders Humlum og Emilie Vestergaard finder ingen forskel i løn og arbejdstimer for dem, der bruger AI. Det modsiger ikke, at virksomhederne ansætter færre nye.</li>
<li><strong>Hvad tæller som “AI-brug”?</strong> Nogle undersøgelser tæller alle, der har prøvet en chatbot. Andre tæller kun virksomheder, der bruger AI fast. Derfor kan tallene for, hvor mange der bruger AI, være meget forskellige.</li>
<li><strong>Kort tid.</strong> ChatGPT kom i slutningen af 2022. Effekter på arbejdsmarkedet tager tid, og de første tal bliver ofte rettet senere.</li>
</ul>
<p>Se også <a href="/guides/eksperter-om-ai-og-job-2026/">Hvad siger eksperterne?</a> og <a href="/sadan-beregnes-barometeret/">metoden bag jobtemperaturen</a>.</p>
`,
  faq: [
    { q: 'Fyrer virksomheder folk på grund af AI?', a: 'Ifølge Nationalbankens analyse fra september 2026 sker tilpasningen i danske virksomheder primært gennem færre nyansættelser. Antallet af medarbejdere, der stopper, følger den hidtidige udvikling.' },
    { q: 'Er ledigheden steget i Danmark på grund af AI?', a: 'Nationalbanken finder ikke tydelige tegn på, at AI samlet set har givet større ledighed eller ændret lønningerne. De, der ellers ville være blevet ansat i virksomheder med AI, har fået job andre steder.' },
  ],
};
