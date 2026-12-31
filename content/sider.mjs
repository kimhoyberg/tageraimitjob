// Tekster til de faste undersider. Ret frit i teksten. HTML er tilladt.

export const jobIkkeAI = {
  slug: 'job-ai-ikke-kan-overtage',
  title: 'Job AI ikke kan overtage: de sikreste fag i Danmark',
  description: 'Hvilke job kan AI ikke overtage? Se de fag, hvor hænder, omsorg og nærvær gør mennesker svære at erstatte, fx tømrer, elektriker, sygeplejerske og pædagog.',
  h1: 'Job AI ikke kan overtage',
  opdateret: '2026-12-28',
  // Selve listen over sikre job og skiftene bygges automatisk ud fra data/jobs.json og data/skift.json.
  lede: 'AI er god til tekst, tal og skærmarbejde. Den er dårlig til arbejde, der kræver hænder, nærvær og ansvar i den virkelige verden. Her er de job, hvor mennesker er sværest at erstatte.',
  kendetegn: {
    haender: { navn: 'Hænder', tekst: 'Arbejdet foregår i den virkelige verden, hvor intet sted er helt ens. Robotter er stadig langt fra at kunne klare det.' },
    naervaer: { navn: 'Nærvær', tekst: 'Arbejdet handler om tryghed, omsorg og relationer. Det kræver et menneske at trøste, motivere og skabe tillid.' },
    ansvar: { navn: 'Ansvar', tekst: 'Nogen skal stå på mål for svære beslutninger. AI kan hjælpe med at forberede dem, men ikke tage ansvaret.' },
  },
  sikkert: 'Også i de sikre job kommer AI ind i hverdagen. Sygeplejersken får hjælp til at skrive journal, elektrikeren til tilbud og fejlfinding, og læreren til at forberede undervisningen. Arbejdet med hænder, mennesker og ansvar bliver, men værktøjerne ændrer sig. Derfor er det en god idé at lære dem at kende.',
  skiftIntro: 'Du kan skifte fag, også når du er voksen. Her er nogle eksempler.',
};

export const laerAI = {
  slug: 'laer-at-bruge-ai',
  title: 'Hvordan lærer jeg at bruge AI på arbejdet? Kom godt i gang',
  description: 'Sådan kommer du i gang med AI på jobbet: fem enkle trin, gode første opgaver og det, du skal passe på.',
  h1: 'Hvordan lærer jeg at bruge AI på arbejdet?',
  opdateret: '2026-11-21',
  body: `
<p class="lede">Den bedste måde at lære AI på er at bruge det til små opgaver i dit eget job. Du behøver ikke kunne noget teknisk.</p>

<h2>Fem trin til at komme i gang</h2>
<ol class="steps">
<li><strong>Spørg om reglerne.</strong> Hør din arbejdsplads, hvilke AI-værktøjer du må bruge. Mange har allerede et godkendt værktøj.</li>
<li><strong>Vælg ét værktøj.</strong> Fx ChatGPT, Microsoft Copilot, Google Gemini eller Claude. De ligner hinanden. Det vigtige er at komme i gang.</li>
<li><strong>Start småt.</strong> Bed om hjælp til en mail, et referat eller en opsummering af en lang tekst.</li>
<li><strong>Tjek altid svaret.</strong> AI kan tage fejl og lyder sikker, selv når den tager fejl. Du har stadig ansvaret.</li>
<li><strong>Del det, der virker.</strong> Fortæl kollegerne, hvad der sparer tid. Så lærer I hurtigere sammen.</li>
</ol>

<h2>Gode første opgaver</h2>
<ul>
<li>Skriv et udkast til en mail eller et brev.</li>
<li>Lav et kort resumé af en lang rapport.</li>
<li>Forklar et svært begreb med enkle ord.</li>
<li>Kom med idéer til et møde eller en plan.</li>
<li>Ret sprog og stavefejl.</li>
</ul>

<h2>Pas på</h2>
<ul>
<li>Del ikke fortrolige oplysninger, persondata eller forretningshemmeligheder i værktøjer, din arbejdsplads ikke har godkendt.</li>
<li>Brug ikke svaret direkte, før du har læst det igennem.</li>
</ul>

<h2>Brug AI, når du søger job</h2>
<p>AI kan skrive et udkast til din ansøgning og hjælpe dig med at øve jobsamtalen. Se hvordan i guiden <a href="/laer-at-bruge-ai/ansoegning/">Søg job med AI</a>.</p>

<h2>Hjælp til at lære mere</h2>
<p>Spørg din fagforening eller a-kasse. Mange tilbyder gratis kurser i AI. Din arbejdsplads kan også have kurser eller en kollega, der er god til det.</p>
`,
};

// Guide: søg job med AI, både ansøgning og jobsamtale (/laer-at-bruge-ai/ansoegning/).
export const soegJob = {
  slug: 'laer-at-bruge-ai/ansoegning',
  title: 'Kan AI skrive en ansøgning? Sådan søger du job med AI',
  description: 'Kort svar: Ja, AI kan skrive et udkast til din ansøgning og hjælpe dig med at øve jobsamtalen. Se trinene og to prompter, du kan kopiere.',
  h1: 'Søg job med AI: ansøgning og jobsamtale',
  opdateret: '2026-12-31',
  kortSvar: 'AI kan skrive et godt første udkast til din ansøgning og stille dig spørgsmål, du kan øve dig på før jobsamtalen. Men ansøgningen skal lyde som dig, og samtalen tager du selv.',
  body: `
<ul class="hop">
<li><a href="#ansoegning">Skriv ansøgningen</a></li>
<li><a href="#jobsamtale">Øv dig til jobsamtalen</a></li>
</ul>
<div class="notice"><strong>Før du går i gang:</strong> Fjern CPR-nummer, adresse og helbredsoplysninger fra dit CV. Del ikke fortrolige oplysninger fra dit job, og brug dit eget AI-værktøj, ikke din arbejdsplads' systemer.</div>

<h2 id="ansoegning">Skriv ansøgningen</h2>
<ol class="steps">
<li><strong>Læs stillingsopslaget grundigt.</strong> Find de tre ting, arbejdsgiveren lægger mest vægt på.</li>
<li><strong>Bed om et kort udkast.</strong> Giv AI'en stillingsopslaget og dit CV, og brug fx prompten nedenfor. Den kan også foreslå bedre formuleringer i dit CV.</li>
<li><strong>Skriv det om med dine egne ord.</strong> Tilføj et eller to konkrete eksempler fra dit arbejdsliv, som kun du kender.</li>
<li><strong>Tjek det hele, før du sender.</strong> Er alt sandt? AI kan finde på erfaring, du ikke har. Passer navne og titler? Og er den højst én side?</li>
</ol>
<h3>Prompt til ansøgningen</h3>
<p>Kopiér teksten, og udskift det i kantede parenteser:</p>
<pre class="prompt">Her er et stillingsopslag og mit CV. Skriv et udkast til en ansøgning på dansk på højst én side.
Brug et enkelt og venligt sprog uden store ord.
Fremhæv tre ting fra mit CV, der passer til jobbet, og forklar kort, hvorfor jeg gerne vil have netop dette job.
Opfind ikke noget, der ikke står i mit CV.

Stillingsopslag:
[indsæt stillingsopslaget]

Mit CV:
[indsæt dit CV uden CPR-nummer og adresse]</pre>

<h2 id="jobsamtale">Øv dig til jobsamtalen</h2>
<ol class="steps">
<li><strong>Bed om de spørgsmål, du sandsynligvis får.</strong> Både om faget og om dig som person, fx samarbejde, fejl du har lært af, og hvorfor du søger jobbet.</li>
<li><strong>Øv dig højt.</strong> Svar med dine egne ord, gerne med et konkret eksempel: hvad var situationen, hvad gjorde du, og hvordan gik det? Lær ikke svarene udenad.</li>
<li><strong>Bed om ærlig feedback.</strong> Er svaret klart? Er det for langt? Mangler der et eksempel?</li>
<li><strong>Forbered dine egne spørgsmål.</strong> Læs virksomhedens hjemmeside, og bed AI om forslag. Vælg dem, der betyder noget for dig.</li>
</ol>
<h3>Prompt til jobsamtalen</h3>
<p>Kopiér teksten, og udskift det i kantede parenteser:</p>
<pre class="prompt">Jeg skal til jobsamtale. Her er stillingsopslaget og mit CV.
Stil mig ét spørgsmål ad gangen, som en arbejdsgiver typisk vil stille til netop dette job.
Vent på mit svar, og giv mig derefter kort og ærlig feedback: Hvad var godt, og hvad kan jeg gøre bedre?
Brug et enkelt og venligt sprog.

Stillingsopslag:
[indsæt stillingsopslaget]

Mit CV:
[indsæt dit CV uden CPR-nummer og adresse]</pre>
`,
  faq: [
    { q: 'Må man bruge AI til at skrive en ansøgning?', a: 'Ja. Det er dit ansvar, at indholdet er sandt, og at ansøgningen viser, hvem du er.' },
    { q: 'Kan en arbejdsgiver se, at ansøgningen er skrevet med AI?', a: 'Ikke altid, men tekster uden personlige eksempler virker ofte ens og upersonlige. Derfor er det vigtigt, at du selv skriver udkastet om.' },
    { q: 'Må jeg bruge AI under en jobsamtale?', a: 'Nej. Samtalen handler om at lære dig at kende, så svarene skal være dine egne. Det gælder også, når samtalen foregår på video.' },
    { q: 'Kan AI hjælpe med lønforhandling?', a: 'AI kan hjælpe dig med at øve, hvad du vil sige. Spørg din fagforening om lønniveauet i dit fag, så du har tal, du kan stole på.' },
  ],
};

// "Om". Afsnittene "Hvem står bag?" og "Kontakt" bygges ud fra afsender. HTML er tilladt i tekst.
export const om = {
  slug: 'om',
  title: 'Om Tager AI mit job: hvem står bag, og hvordan arbejder vi?',
  description: 'Hvorfor Tager AI mit job findes, hvem der står bag, hvor tallene kommer fra, og hvad siden ikke er.',
  h1: 'Om Tager AI mit job',
  opdateret: '2026-12-19',
  lede: 'Mange kan mærke, at AI ændrer arbejdslivet, men det er svært at få overblikket. Tager AI mit job giver et roligt og ærligt billede af, hvordan det står til i Danmark.',
  afsender: {
    navn: 'Kim',
    tekst: 'Jeg hedder Kim, og ved siden af mit fuldtidsjob laver jeg projekter inden for AI, automatisering og webudvikling. <em>Tager AI mit job</em> er et af dem. Første udgave blev bygget på en weekend med hjælp fra AI. Uden AI vil jeg tro, at design, beregninger, automatisk datahentning og tekster til over 100 sider ville have taget to til tre måneder.',
    kontakt: 'hey@kimhoyberg.com',
  },
  body: `

<h2>Hvad siden gør</h2>
<p><strong>Jobtemperaturen</strong> viser, om ledigheden udvikler sig dårligere i fag, hvor AI kan klare mange opgaver. <strong>Jobsiderne</strong> giver et kort svar for dit fag, og <strong>nyhederne</strong> samler danske artikler om AI og arbejde.</p>

<h2>Sådan arbejder vi</h2>
<ul>
<li>Ingen sætter jobtemperaturen med hånden. Den beregnes efter faste regler, som du kan læse på <a href="/sadan-beregnes-barometeret/">Sådan beregner vi jobtemperaturen</a>.</li>
<li>Vi bruger kun åbne tal, som alle kan tjekke.</li>
<li>Vi viser kun overskrift og link til nyhederne. Hele artiklen læser du hos mediet.</li>
<li>Vi forsøger at undgå både skræmmekampagner og hype.</li>
<li>Siden er lavet med AI-værktøjet Claude Code. Det gælder koden, datahentningen og teksterne. Kim har gennemgået og redigeret siden, men er ikke ekspert i de enkelte fag, og teksterne er endnu ikke tjekket af folk fra fagene. Risikomærket og opgavelisterne på jobsiderne kommer fra ILO. Tallene finder AI ikke på. <a href="/sadan-beregnes-barometeret/#ai-bag-siden">Læs mere</a>.</li>
</ul>

<h2>Godt at vide</h2>
<p>Siden er ikke personlig rådgivning. Er du bekymret for dit job, så tal med din a-kasse, fagforening eller leder. Siden bruger ingen cookies, sporer ikke de besøgende og har ingen reklamer.</p>
`,
};

// Forklaringer under jobtemperaturen pr. niveau. build.mjs vælger "stiger" eller "falder" ud fra,
// om ledigheden i de udsatte fag faktisk er steget eller faldet det seneste år, så teksten altid er sand.
// "generel" bruges i oversigten på metodesiden.
export const betydning = {
  'Køligere end normalt': {
    stiger: 'Ledigheden stiger mindre end normalt i de fag, hvor AI kan mest.',
    falder: 'Ledigheden falder mere end normalt i de fag, hvor AI kan mest.',
    generel: 'Ledigheden stiger mindre eller falder mere end normalt i de fag, hvor AI kan mest.',
  },
  Normal: {
    stiger: 'Ledigheden udvikler sig som normalt i de fag, hvor AI kan mest.',
    falder: 'Ledigheden udvikler sig som normalt i de fag, hvor AI kan mest.',
    generel: 'Ledigheden udvikler sig som normalt i de fag, hvor AI kan mest.',
  },
  'Varmere end normalt': {
    stiger: 'Ledigheden stiger mere end normalt i de fag, hvor AI kan mest.',
    falder: 'Ledigheden falder mindre end normalt i de fag, hvor AI kan mest.',
    generel: 'Ledigheden stiger mere eller falder mindre end normalt i de fag, hvor AI kan mest.',
  },
  'Meget varmere end normalt': {
    stiger: 'Ledigheden stiger tydeligt mere end normalt i de fag, hvor AI kan mest.',
    falder: 'Ledigheden falder tydeligt mindre end normalt i de fag, hvor AI kan mest.',
    generel: 'Ledigheden stiger tydeligt mere eller falder tydeligt mindre end normalt i de fag, hvor AI kan mest.',
  },
};
