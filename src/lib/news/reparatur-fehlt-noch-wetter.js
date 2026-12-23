// Reparatur nach PR 2618: «Fehlt noch» nennt das Wetter weiter, solange es nur die Monatsschätzung ist (22.12.2026)
export default {
  title: 'Still missing names the weather until it is real',
  lead: 'The weather of the month is a guess. «Still missing» keeps naming the weather until a forecast or your own choice is there.',
  points: [
    { text: 'On Plan, «Still missing: Weather and route» stays until the weather is a forecast or your choice, not only the month\'s guess', go: { href: '#/pack', where: 'A bike tour › Plan, line «Still missing».' } },
  ],
  small: [],
  test: [
    'Create a bike tour without choosing weather: the line «Still missing» still names the weather.',
    'Choose a weather by hand: the line no longer names the weather.',
  ],
  since: [],
  ohneBild: 'A repair without a new picture; the page looks the same.',
  de: {
    'Still missing names the weather until it is real': '«Fehlt noch» nennt das Wetter, bis es echt ist',
    'The weather of the month is a guess. «Still missing» keeps naming the weather until a forecast or your own choice is there.': 'Das Wetter des Monats ist eine Schätzung. «Fehlt noch» nennt das Wetter weiter, bis eine Vorhersage oder deine eigene Wahl da ist.',
    'On Plan, «Still missing: Weather and route» stays until the weather is a forecast or your choice, not only the month\'s guess': 'Auf Planen bleibt «Fehlt noch: Wetter und Strecke», bis das Wetter eine Vorhersage oder deine Wahl ist, nicht nur die Schätzung des Monats',
    'A bike tour › Plan, line «Still missing».': 'Eine Velotour › Planen, Zeile «Fehlt noch».',
    'Create a bike tour without choosing weather: the line «Still missing» still names the weather.': 'Lege eine Velotour ohne Wetterwahl an: Die Zeile «Fehlt noch» nennt weiter das Wetter.',
    'Choose a weather by hand: the line no longer names the weather.': 'Wähle ein Wetter von Hand: Die Zeile nennt das Wetter nicht mehr.',
  },
};
