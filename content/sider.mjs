// Tekster til de faste undersider. Ret frit i teksten. HTML er tilladt.

export const jobIkkeAI = {
  slug: 'job-ai-ikke-kan-overtage',
  title: 'Job AI ikke kan overtage: de sikreste fag i Danmark',
  description: 'Hvilke job kan AI ikke overtage? Se de fag, hvor hænder, omsorg og nærvær gør mennesker svære at erstatte.',
  h1: 'Job AI ikke kan overtage',
  opdateret: '2026-11-25',
  // Selve listen over sikre job og skiftene bygges automatisk ud fra data/jobs.json og data/skift.json.
  lede: 'AI er god til tekst, tal og skærmarbejde. Den er dårlig til arbejde, der kræver hænder, nærvær og ansvar i den virkelige verden. Her er de job, hvor mennesker er sværest at erstatte.',
  kendetegn: {
    haender: { navn: 'Hænder', tekst: 'Arbejdet foregår i den virkelige verden, hvor intet sted er helt ens. Robotter er stadig langt fra at kunne klare det.' },
    naervaer: { navn: 'Nærvær', tekst: 'Arbejdet handler om tryghed, omsorg og relationer. Det kræver et menneske at trøste, motivere og skabe tillid.' },
    ansvar: { navn: 'Ansvar', tekst: 'Nogen skal stå på mål for svære beslutninger. AI kan hjælpe med at forberede dem, men ikke tage ansvaret.' },
  },
  sikkert: 'Også i de sikre job kommer AI ind i hverdagen. Sygeplejersken får hjælp til at skrive journal, elektrikeren til tilbud og fejlfinding, og læreren til at forberede undervisningen. Arbejdet med hænder, mennesker og ansvar bliver, men værktøjerne ændrer sig. Derfor er det en god idé at lære dem at kende.',
  skiftIntro: 'Det er aldrig for sent. Her er nogle veje, andre har taget.',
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

<h2>Brug AI til din jobansøgning</h2>
<p>AI kan hjælpe dig med at komme i gang med en ansøgning. Se trin for trin, hvordan du gør, i guiden <a href="/laer-at-bruge-ai/ansoegning/">Kan AI skrive en ansøgning?</a></p>

<h2>Hjælp til at lære mere</h2>
<p>Spørg din fagforening eller a-kasse. Mange tilbyder gratis kurser i AI. Din arbejdsplads kan også have kurser eller en kollega, der er god til det.</p>
`,
};

// Guide: AI til jobansøgning (/laer-at-bruge-ai/ansoegning/).
export const ansoegning = {
  slug: 'laer-at-bruge-ai/ansoegning',
  title: 'Kan AI skrive en ansøgning? Sådan gør du',
  description: 'Kort svar: Ja, AI kan skrive et udkast til din ansøgning, men du skal selv gøre den personlig og tjekke den. Se fem enkle trin og en prompt, du kan bruge.',
  h1: 'Kan AI skrive en ansøgning? Sådan gør du',
  opdateret: '2026-11-23',
  kortSvar: 'Ja, AI kan skrive et godt første udkast til en ansøgning. Men du skal selv gøre den personlig og tjekke, at alt passer.',
  body: `
<h2>Sådan gør du i fem trin</h2>
<ol class="steps">
<li><strong>Læs stillingsopslaget grundigt.</strong> Find de tre ting, arbejdsgiveren lægger mest vægt på.</li>
<li><strong>Fjern personlige oplysninger fra dit CV.</strong> Del ikke CPR-nummer, adresse eller helbredsoplysninger med en chatbot.</li>
<li><strong>Bed om et kort udkast.</strong> Giv AI'en stillingsopslaget og dit CV, og brug fx prompten nedenfor.</li>
<li><strong>Skriv det om med dine egne ord.</strong> Tilføj et eller to konkrete eksempler fra dit arbejdsliv, som kun du kender.</li>
<li><strong>Tjek det hele selv.</strong> Brug tjeklisten nedenfor, før du sender.</li>
</ol>

<h2>Eksempel på en prompt</h2>
<p>Kopiér teksten, og udskift det i kantede parenteser:</p>
<pre class="prompt">Her er et stillingsopslag og mit CV. Skriv et udkast til en ansøgning på dansk på højst én side.
Brug et enkelt og venligt sprog uden store ord.
Fremhæv tre ting fra mit CV, der passer til jobbet, og forklar kort, hvorfor jeg gerne vil have netop dette job.
Opfind ikke noget, der ikke står i mit CV.

Stillingsopslag:
[indsæt stillingsopslaget]

Mit CV:
[indsæt dit CV uden CPR-nummer og adresse]</pre>

<h2>Det skal du selv tjekke</h2>
<ul>
<li><strong>Er alt sandt?</strong> AI kan finde på erfaring eller kompetencer, du ikke har. Slet det.</li>
<li><strong>Lyder det som dig?</strong> Generiske AI-tekster er lette at genkende. Brug dine egne ord og eksempler.</li>
<li><strong>Er navne og fakta rigtige?</strong> Tjek virksomhedens navn, stillingens titel og kontaktpersonen.</li>
<li><strong>Er den kort og konkret?</strong> Én side er nok. Skær ud i alt, der ikke handler om jobbet.</li>
<li><strong>Har du delt for meget?</strong> Del kun det, der er nødvendigt. Brug dit eget AI-værktøj og ikke din nuværende arbejdsplads' systemer, når du søger nyt job.</li>
</ul>

`,
  faq: [
    { q: 'Kan AI skrive en ansøgning?', a: 'Ja, AI kan skrive et godt første udkast. Men du skal selv gøre den personlig og tjekke, at alt passer.' },
    { q: 'Må man bruge AI til at skrive en ansøgning?', a: 'Ja. Det er dit ansvar, at indholdet er sandt, og at ansøgningen viser, hvem du er.' },
    { q: 'Kan en arbejdsgiver se, at ansøgningen er skrevet med AI?', a: 'Ikke altid, men tekster uden personlige eksempler virker ofte ens og upersonlige. Derfor er det vigtigt, at du selv skriver udkastet om.' },
    { q: 'Kan AI også hjælpe med CV og jobsamtale?', a: 'Ja. AI kan foreslå bedre formuleringer i dit CV og stille dig typiske spørgsmål, så du kan øve dig til en jobsamtale.' },
  ],
};

// "Om". Afsnittene "Hvem står bag?" og "Kontakt" bygges ud fra afsender. HTML er tilladt i tekst.
export const om = {
  slug: 'om',
  title: 'Om Tager AI mit job: hvem står bag, og hvordan arbejder vi?',
  description: 'Hvorfor Tager AI mit job findes, hvem der står bag, hvor tallene kommer fra, og hvad siden ikke er.',
  h1: 'Om Tager AI mit job',
  opdateret: '2026-12-18',
  lede: 'Mange kan mærke, at AI ændrer arbejdslivet, men det er svært at få overblikket. Tager AI mit job giver et roligt og ærligt billede af, hvordan det står til i Danmark.',
  afsender: {
    navn: 'Kim',
    tekst: 'Jeg hedder Kim, og ved siden af mit fuldtidsjob laver jeg projekter inden for AI, automatisering og webudvikling. <em>Tager AI mit job</em> er et af dem. Første udgave blev bygget på en weekend med hjælp fra AI. Uden AI vil jeg tro, at design, beregninger, automatisk datahentning og tekster til over 100 sider ville have taget to til tre måneder.',
    kontakt: 'kim@kpeconsult.dk',
  },
  body: `

<h2>Hvad siden gør</h2>
<ul>
<li><strong>Jobtemperaturen</strong> sammenligner ledighed og ledige stillinger i fag, hvor AI kan klare mange af opgaverne, med fag, hvor AI kun kan klare få. Det beregnes automatisk ud fra tal fra Danmarks Statistik.</li>
<li><strong>Nyhederne</strong> samler danske artikler om AI og arbejde, så du kan følge med ét sted.</li>
<li><strong>Fagsiderne</strong> giver et kort svar på, hvad AI betyder for netop dit fag.</li>
</ul>

<h2>Sådan arbejder vi</h2>
<ul>
<li>Ingen sætter jobtemperaturen med hånden. Den beregnes efter faste regler, som du kan læse på <a href="/sadan-beregnes-barometeret/">Sådan beregner vi jobtemperaturen</a>.</li>
<li>Vi bruger kun åbne tal, som alle kan tjekke.</li>
<li>Vi viser kun overskrift og link til nyhederne. Hele artiklen læser du hos mediet.</li>
<li>Vi forsøger at undgå både skræmmekampagner og hype.</li>
<li>Siden er lavet med AI-værktøjet Claude Code. Det gælder koden, datahentningen, vurderingerne og teksterne. Kim har gennemgået og redigeret indholdet og står inde for det. Tallene finder AI ikke på. <a href="/sadan-beregnes-barometeret/#ai-bag-siden">Læs mere</a>.</li>
</ul>

<h2>Hvad siden ikke er</h2>
<p>Siden er ikke personlig rådgivning. Er du bekymret for dit job, så tal med din a-kasse, fagforening eller leder.</p>

<h2>Privatliv</h2>
<p>Siden bruger ingen cookies og sporer ikke de besøgende. Der er ingen reklamer.</p>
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
