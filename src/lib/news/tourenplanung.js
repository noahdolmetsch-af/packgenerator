// Tourenplanung: die Tour in fünf Fragen (Noah 30.11.2026 «1a 2a 3a 4a 5a»; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Planning a tour in five questions',
  lead: 'A route comes first, then time and weather, packing, food and light, and «Ready?». Every step answers one question.',
  points: [
    { text: '«Find a route» in Tours and in «New trip»: your own routes, suggestions of the app or a new one, each with the short reason why it fits you', go: { href: '#/trips' } },
    { text: 'The tour page follows five questions, with one row of chips at the top: route, time and weather, packing, food and light, ready', go: { href: '#/trips' } },
    { text: 'New card «Enough for the tour?» with the answer first, and the best day of the week with one tap to take it as your start day', go: { href: '#/trips' } },
  ],
  test: ['Open Tours and tap «Find a route ›»: pick «My routes» or «Suggestions of the app» and read the line «Why this fits» of a row; «Plan as a trip» asks name, day and bike and opens the new tour.', 'In «New trip» (bike tour) the first row asks «Start with a route?»; «Find a route» opens the same window, going on below works as before.', 'Open a planned tour: the chips at the top lead to route, time and weather, packing, food and light, and «Ready?»; the card «Enough for the tour?» says «Yes», «Tight» or «Not enough» first, and «Best day» offers «Take as the start day».'],
  de: {
    'Planning a tour in five questions': 'Eine Tour in fünf Fragen planen',
    'A route comes first, then time and weather, packing, food and light, and «Ready?». Every step answers one question.': 'Zuerst die Route, dann Zeit und Wetter, Packen, Essen und Licht und «Bereit?». Jeder Schritt beantwortet eine Frage.',
    '«Find a route» in Tours and in «New trip»: your own routes, suggestions of the app or a new one, each with the short reason why it fits you': '«Route finden» bei Touren und in «Neue Tour»: deine eigenen Routen, Vorschläge der App oder eine neue, jede mit dem kurzen Grund, warum sie zu dir passt',
    'The tour page follows five questions, with one row of chips at the top: route, time and weather, packing, food and light, ready': 'Die Tour-Seite folgt fünf Fragen, mit einer Reihe Chips oben: Route, Zeit und Wetter, Packen, Essen und Licht, Bereit',
    'New card «Enough for the tour?» with the answer first, and the best day of the week with one tap to take it as your start day': 'Neue Karte «Reicht, was du dabeihast?» mit der Antwort zuerst, und der beste Tag der Woche mit einem Tipp als Starttag übernehmen',
    'Open Tours and tap «Find a route ›»: pick «My routes» or «Suggestions of the app» and read the line «Why this fits» of a row; «Plan as a trip» asks name, day and bike and opens the new tour.': 'Öffne Touren und tippe auf «Route finden ›»: wähle «Meine Routen» oder «Vorschläge der App» und lies die Zeile «Warum das passt» einer Reihe; «Als Tour planen» fragt Name, Tag und Velo und öffnet die neue Tour.',
    'In «New trip» (bike tour) the first row asks «Start with a route?»; «Find a route» opens the same window, going on below works as before.': 'In «Neue Tour» (Velotour) fragt die erste Zeile «Mit einer Route beginnen?»; «Route finden» öffnet dasselbe Fenster, unten weitermachen geht wie bisher.',
    'Open a planned tour: the chips at the top lead to route, time and weather, packing, food and light, and «Ready?»; the card «Enough for the tour?» says «Yes», «Tight» or «Not enough» first, and «Best day» offers «Take as the start day».': 'Öffne eine geplante Tour: die Chips oben führen zu Route, Zeit und Wetter, Packen, Essen und Licht und «Bereit?»; die Karte «Reicht, was du dabeihast?» sagt zuerst «Ja», «Knapp» oder «Reicht nicht», und «Bester Tag» bietet «Als Starttag übernehmen» an.',
  },
};
