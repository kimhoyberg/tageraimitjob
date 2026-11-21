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

<h2>Hjælp til at lære mere</h2>
<p>Spørg din fagforening eller a-kasse. Mange tilbyder gratis kurser i AI. Din arbejdsplads kan også have kurser eller en kollega, der er god til det.</p>
`,
};

// Forklaringer under barometeret ("Hvad betyder det?") pr. niveau.
export const betydning = {
  Rolig: 'Det går lige så godt eller bedre i de fag, hvor AI kan overtage mange opgaver, som i andre fag. Der er ingen tegn på, at AI koster mange job i Danmark lige nu.',
  Lunken: 'Der er ingen tydelig forskel på fag, der er meget og lidt udsat for AI. AI ændrer opgaverne, men vi kan endnu ikke se det tydeligt på ledigheden.',
  Varm: 'Ledigheden udvikler sig dårligere i de fag, hvor AI kan overtage mange opgaver. Det kan skyldes AI, men også andre ting som økonomien. De fleste i fagene har stadig job.',
  Ophedet: 'Ledigheden udvikler sig markant dårligere i de fag, hvor AI kan overtage mange opgaver. Det passer med, at AI påvirker jobmarkedet, men andre ting som økonomien kan også spille ind. De fleste i fagene har stadig job.',
};
