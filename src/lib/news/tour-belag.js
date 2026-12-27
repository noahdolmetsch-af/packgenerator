// Belag und Aufstiegsstufe aus OpenStreetMap bei der Technik einer Tour (Noah 22.12.2026 «1a und b … Quellen», Karte «a Ja, als Zeile bei Technik»)
export default {
  title: 'Surface and climb level of a tour',
  lead: 'Under «Technique along the tour» one line now says what surface the ways have in OpenStreetMap, and how hard the climbs are.',
  points: [
    { text: 'On a tour page, «Technique along the tour» names the surface (gravel, asphalt, earth, rock, cobbles) with shares, where OpenStreetMap has it, and the hardest climb level', go: { href: '#/trips/vorschlaege', where: 'Open a tour: the line stands under the strip «Technique along the tour».' } },
  ],
  small: [],
  test: ['Open Trips › Tour suggestions and tap a tour.', 'Look at the box «Technique along the tour»: under the strip stands a line «Surface in OpenStreetMap …» with shares.', 'Where nobody entered a surface, the line is missing; nothing is guessed.'],
  since: [],
  de: {
    'Surface and climb level of a tour': 'Belag und Aufstiegsstufe einer Tour',
    'Under «Technique along the tour» one line now says what surface the ways have in OpenStreetMap, and how hard the climbs are.': 'Unter «Technik entlang der Tour» steht jetzt eine Zeile, welchen Belag die Wege in OpenStreetMap haben und wie schwer die Aufstiege sind.',
    'On a tour page, «Technique along the tour» names the surface (gravel, asphalt, earth, rock, cobbles) with shares, where OpenStreetMap has it, and the hardest climb level': 'Auf einer Tourseite nennt «Technik entlang der Tour» den Belag (Schotter, Asphalt, Erde, Fels, Pflaster) mit Anteilen, wo OpenStreetMap ihn kennt, und die schwerste Aufstiegsstufe',
    'Open a tour: the line stands under the strip «Technique along the tour».': 'Öffne eine Tour: die Zeile steht unter dem Streifen «Technik entlang der Tour».',
    'Open Trips › Tour suggestions and tap a tour.': 'Öffne Touren › Tourenvorschläge und tippe eine Tour an.',
    'Look at the box «Technique along the tour»: under the strip stands a line «Surface in OpenStreetMap …» with shares.': 'Schau den Kasten «Technik entlang der Tour» an: unter dem Streifen steht eine Zeile «Belag laut OpenStreetMap …» mit Anteilen.',
    'Where nobody entered a surface, the line is missing; nothing is guessed.': 'Wo niemand einen Belag eingetragen hat, fehlt die Zeile; es wird nichts geraten.',
  },
};
