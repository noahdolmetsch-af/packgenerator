// «Rast» liest die gespeicherten Orte (Noah 17.12.2026 «Ja, nur lesen», Thread «Karte speichern in der Live-Karte reparieren»)
export default {
  title: 'Rest stop uses the kept places',
  lead: 'The places that «Keep the map» kept along the route now show in «Rest stop» and the stops of the live page, also without signal.',
  points: [
    { text: '«Rest stop» and the list of stops ahead also use the places kept with «Keep the map», so they work in the mountains without internet', go: { href: '#/live', where: 'Shows on the live page of a tour with a route.' } },
  ],
  test: ['Open the live page of a tour with a route, tap «Keep the map» and wait until it says «Kept».', 'Switch the internet off, start the ride and tap «Find a rest»: places along the route show.'],
  since: [],
  de: {
    'Rest stop uses the kept places': 'Rast nutzt die gespeicherten Orte',
    'The places that «Keep the map» kept along the route now show in «Rest stop» and the stops of the live page, also without signal.': 'Die Orte, die «Karte speichern» entlang der Strecke gespeichert hat, erscheinen jetzt in «Rast» und in den Stopps der Live-Seite, auch ohne Empfang.',
    '«Rest stop» and the list of stops ahead also use the places kept with «Keep the map», so they work in the mountains without internet': '«Rast» und die Liste der Stopps vor dir nutzen auch die mit «Karte speichern» gespeicherten Orte, so gehen sie in den Bergen ohne Internet',
    'Shows on the live page of a tour with a route.': 'Zeigt sich auf der Live-Seite einer Tour mit Route.',
    'Open the live page of a tour with a route, tap «Keep the map» and wait until it says «Kept».': 'Öffne die Live-Seite einer Tour mit Route, tippe «Karte speichern» und warte, bis «Gespeichert» steht.',
    'Switch the internet off, start the ride and tap «Find a rest»: places along the route show.': 'Schalte das Internet aus, starte die Fahrt und tippe «Rast suchen»: Orte entlang der Strecke erscheinen.',
  },
};
