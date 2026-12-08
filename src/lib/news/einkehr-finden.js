// «Einkehr schneller finden» (Noah 07.12.2026 «Ich sehe die Einkehr-Funktion nicht»): die Karte steht weiter oben, dazu eine Sprungzeile.
export default {
  title: 'Find the stop on the way faster',
  lead: 'On the page of a suggested tour, «A stop on the way» moves up, right under «Does the tour fit me?», and a row under the facts jumps to it.',
  points: [
    { text: '«A stop on the way» and «Where to sleep» now stand right under «Does the tour fit me?», before the heavy card with height and ground', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'A row «Jump to» under the length, climb and time leads to «Stop», «Where to sleep» and «Journey by train» with one tap', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Jump to.' } },
  ],
  test: ['Open Touren › Dreams › Tour suggestions and tap a tour: under the map and the facts «A stop on the way» follows «Does the tour fit me?».', 'Under the four facts tap «Where to sleep» in the row «Jump to»: the page scrolls to that card.'],
  since: [],
  de: {
    'Find the stop on the way faster': 'Die Einkehr schneller finden',
    'On the page of a suggested tour, «A stop on the way» moves up, right under «Does the tour fit me?», and a row under the facts jumps to it.': 'Auf der Seite einer vorgeschlagenen Tour rückt «Eine Einkehr unterwegs» nach oben, direkt unter «Passt die Tour zu mir?», und eine Zeile unter den Zahlen springt dorthin.',
    '«A stop on the way» and «Where to sleep» now stand right under «Does the tour fit me?», before the heavy card with height and ground': '«Eine Einkehr unterwegs» und «Wo schlafen» stehen jetzt direkt unter «Passt die Tour zu mir?», vor der schweren Karte mit Höhe und Untergrund.',
    'Tour suggestions › a tour › A stop on the way.': 'Tourenvorschläge › eine Tour › Eine Einkehr unterwegs.',
    'A row «Jump to» under the length, climb and time leads to «Stop», «Where to sleep» and «Journey by train» with one tap': 'Eine Zeile «Springen zu» unter Länge, Anstieg und Zeit führt mit einem Tipp zu «Einkehr», «Wo schlafen» und «Anreise mit dem Zug».',
    'Tour suggestions › a tour › Jump to.': 'Tourenvorschläge › eine Tour › Springen zu.',
    'Open Touren › Dreams › Tour suggestions and tap a tour: under the map and the facts «A stop on the way» follows «Does the tour fit me?».': 'Öffne Touren › Träume › Tourenvorschläge und tippe eine Tour: Unter der Karte und den Zahlen folgt «Eine Einkehr unterwegs» auf «Passt die Tour zu mir?».',
    'Under the four facts tap «Where to sleep» in the row «Jump to»: the page scrolls to that card.': 'Tippe unter den vier Zahlen in der Zeile «Springen zu» auf «Wo schlafen»: Die Seite scrollt zu dieser Karte.',
  },
};
