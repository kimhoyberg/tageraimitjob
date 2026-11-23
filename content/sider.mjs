// Tekster til de faste undersider. Ret frit i teksten – HTML er tilladt.

export const jobIkkeAI = {
  slug: 'job-ai-ikke-kan-overtage',
  title: 'Job AI ikke kan overtage – de sikreste fag i Danmark',
  description: 'Hvilke job kan AI ikke overtage? Se de fag, hvor hænder, omsorg og nærvær gør mennesker svære at erstatte.',
  h1: 'Job AI ikke kan overtage',
  opdateret: '2026-11-21',
  body: `
<p class="lede">AI er god til tekst, tal og skærmarbejde. Den er dårlig til arbejde, der kræver hænder, nærvær og dømmekraft i den virkelige verden.</p>

<h2>Håndværk</h2>
<p>Elektrikere, tømrere, VVS’ere og mekanikere arbejder med fysiske ting på steder, der aldrig er ens. Robotter er langt fra at kunne det samme.</p>

<h2>Pleje og sundhed</h2>
<p>Sygeplejersker, social- og sundhedsassistenter og fysioterapeuter arbejder tæt med mennesker. AI kan hjælpe med papirarbejdet, men ikke med omsorgen.</p>

<h2>Børn og unge</h2>
<p>Pædagoger og lærere skaber tryghed og relationer. Det kræver et menneske.</p>

<h2>Service på stedet</h2>
<p>Frisører, kokke, tjenere og chauffører i komplicerede situationer udfører arbejde, hvor man skal være fysisk til stede.</p>

<h2>Ledelse og ansvar</h2>
<p>Når nogen skal træffe svære beslutninger og stå til ansvar for dem, er det stadig et menneske.</p>

<h2>Husk</h2>
<p>Næsten alle job ændrer sig med AI. Også i de sikre fag kommer der nye værktøjer. Men det er her, mennesker er sværest at erstatte.</p>
`,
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
  description: 'Kort svar: Ja, AI kan skrive et udkast til din ansøgning – men du skal selv gøre den personlig og tjekke den. Se fem enkle trin og en prompt, du kan bruge.',
  h1: 'Kan AI skrive en ansøgning? Sådan gør du',
  opdateret: '2026-11-23',
  kortSvar: 'Ja, AI kan skrive et godt første udkast til en ansøgning. Men du skal selv gøre den personlig og tjekke, at alt passer.',
  body: `
<h2>Sådan gør du – fem trin</h2>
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
<li><strong>Har du delt for meget?</strong> Del kun det, der er nødvendigt, og brug gerne din arbejdsplads' godkendte værktøj.</li>
</ul>

<h2>Spørgsmål og svar</h2>
<h3>Må man bruge AI til at skrive en ansøgning?</h3>
<p>Ja. Det er dit ansvar, at indholdet er sandt, og at ansøgningen viser, hvem du er.</p>
<h3>Kan en arbejdsgiver se, at ansøgningen er skrevet med AI?</h3>
<p>Ikke altid, men tekster uden personlige eksempler virker ofte ens og upersonlige. Derfor er det vigtigt, at du selv skriver udkastet om.</p>
<h3>Kan AI også hjælpe med CV og jobsamtale?</h3>
<p>Ja. AI kan foreslå bedre formuleringer i dit CV og stille dig typiske spørgsmål, så du kan øve dig til en jobsamtale.</p>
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
  title: 'Om Tager AI mit job – hvem står bag, og hvordan arbejder vi?',
  description: 'Hvorfor Tager AI mit job findes, hvem der står bag, hvor tallene kommer fra, og hvad siden ikke er.',
  h1: 'Om Tager AI mit job',
  opdateret: '2026-11-23',
  lede: 'Mange kan mærke, at AI ændrer arbejdslivet, men det er svært at få overblikket. Tager AI mit job giver et roligt og ærligt billede af, hvordan det står til i Danmark.',
  afsender: {
    navn: 'Kim',
    tekst: 'Jeg hedder Kim. Ved siden af mit fuldtidsjob laver jeg projekter inden for AI, automatisering og webudvikling. I dag bygger jeg mest med hjælp fra AI (vibe coding). Før ville jeg have lavet en hjemmeside som denne manuelt i et grafisk værktøj som Framer. Tager AI mit job er et af mine egne projekter.',
    kontakt: 'kim@offmode.co',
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
<li>Teksterne er skrevet med hjælp fra AI og gennemgået og redigeret af Kim, der står inde for indholdet.</li>
</ul>

<h2>Hvad siden ikke er</h2>
<p>Siden er ikke personlig rådgivning. Er du bekymret for dit job, så tal med din a-kasse, fagforening eller leder.</p>

<h2>Privatliv</h2>
<p>Siden bruger ingen cookies og sporer ikke de besøgende. Der er ingen reklamer.</p>
`,
};

// Forklaringer under barometeret ("Hvad betyder det?") pr. niveau.
export const betydning = {
  Rolig: 'Det går lige så godt eller bedre i de fag, hvor AI kan klare mange af opgaverne, som i andre fag. Der er ingen tegn på, at AI koster mange job lige nu.',
  Lunken: 'Der er ingen tydelig forskel på de fag, hvor AI kan klare mange af opgaverne, og andre fag. AI ændrer arbejdet, men det kan endnu ikke ses på ledigheden.',
  Varm: 'Flere bliver ledige i de fag, hvor AI kan klare mange af opgaverne, end i andre fag. Det kan være et tidligt tegn på, at AI koster job. Vi kan ikke udelukke, at økonomien også spiller ind.',
  Ophedet: 'Langt flere bliver ledige i de fag, hvor AI kan klare mange af opgaverne, end i andre fag. Det er et tydeligt tegn på, at AI påvirker jobmarkedet – men økonomien kan også spille ind.',
};
