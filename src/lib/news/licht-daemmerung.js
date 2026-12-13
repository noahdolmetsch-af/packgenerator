// «Licht und Dämmerung» (Noah 12.12.2026, Ausbau der Tourenvorschläge «5a»): eine Zeile, wenn die Tour in die Dämmerung führt.
export default {
  title: 'Tour suggestions say when you ride into the dark',
  lead: 'If the best start of a tour ends after sunset, the weather lines of the tour say when you are back, when the sun sets and to take a light.',
  points: [
    { text: 'A long tour in winter shows «Back about … the sun sets at …: take a light» under the best start times', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a long tour › Weather for this tour.' } },
    { text: 'A tour that is back before sunset shows no line', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a short tour.' } },
  ],
  test: ['Open Tour suggestions and a long tour (9 hours or more): under the best start times a line says when you are back and when the sun sets.', 'Open a short tour: no such line.'],
  since: [],
  de: {
    'Tour suggestions say when you ride into the dark': 'Tourenvorschläge sagen, wann du ins Dunkle fährst',
    'If the best start of a tour ends after sunset, the weather lines of the tour say when you are back, when the sun sets and to take a light.': 'Endet der beste Start einer Tour nach Sonnenuntergang, sagen die Wetterzeilen, wann du zurück bist, wann die Sonne untergeht und dass du Licht mitnehmen sollst.',
    'A long tour in winter shows «Back about … the sun sets at …: take a light» under the best start times': 'Eine lange Tour im Winter zeigt unter den besten Startzeiten «Zurück gegen …, die Sonne geht um … unter: Nimm Licht mit».',
    'Tour suggestions › a long tour › Weather for this tour.': 'Tourenvorschläge › eine lange Tour › Wetter für diese Tour.',
    'A tour that is back before sunset shows no line': 'Eine Tour, die vor Sonnenuntergang zurück ist, zeigt keine Zeile.',
    'Tour suggestions › a short tour.': 'Tourenvorschläge › eine kurze Tour.',
    'Open Tour suggestions and a long tour (9 hours or more): under the best start times a line says when you are back and when the sun sets.': 'Öffne die Tourenvorschläge und eine lange Tour (9 Stunden oder mehr): Unter den besten Startzeiten sagt eine Zeile, wann du zurück bist und wann die Sonne untergeht.',
    'Open a short tour: no such line.': 'Öffne eine kurze Tour: keine solche Zeile.',
  },
};
