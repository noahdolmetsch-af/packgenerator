// «Karte speichern» und «Rast» auf der Live-Seite (Noah 16.12.2026, Thread «Karte speichern in der Live-Karte reparieren»)
export default {
  title: 'Keep the map: now you see it work',
  lead: 'On the live page, «Keep the map» opens its window right under its row, and «Rest stop» loads the stops itself or offers the button.',
  points: [
    { text: 'Tap «Keep the map» in the card «Ready for the ride?»: the window with the size and «Keep for offline» opens right there and moves into view', go: { href: '#/live', where: 'Shows on the live page before the start.' } },
    { text: 'The stops along the route load by themselves as soon as the live page is open, not only after the start', go: { href: '#/live', where: 'Shows on the live page of a tour with a route.' } },
    { text: 'Rest stop with no place: the button «Load stops along the route» and the reason stand right in the card', go: { href: '#/live', where: 'Shows on the live page during the ride.' } },
  ],
  test: ['Open the live page of a tour with a route and tap «Keep the map»: the window opens right under that row.', 'Start the ride and open «Rest stop» with «Find a rest»: places show, or the button «Load stops along the route» stands there.'],
  since: [],
  de: {
    'Keep the map: now you see it work': 'Karte speichern: jetzt siehst du, dass es geht',
    'On the live page, «Keep the map» opens its window right under its row, and «Rest stop» loads the stops itself or offers the button.': 'Auf der Live-Seite öffnet «Karte speichern» sein Fenster gleich unter der Zeile, und «Rast» lädt die Stopps selbst oder bietet den Knopf an.',
    'Tap «Keep the map» in the card «Ready for the ride?»: the window with the size and «Keep for offline» opens right there and moves into view': 'Tipp in der Karte «Bereit für unterwegs?» auf «Karte speichern»: das Fenster mit der Grösse und «Für offline speichern» öffnet sich gleich dort und rutscht ins Bild',
    'The stops along the route load by themselves as soon as the live page is open, not only after the start': 'Die Stopps entlang der Strecke laden von selbst, sobald die Live-Seite offen ist, nicht erst nach dem Start',
    'Rest stop with no place: the button «Load stops along the route» and the reason stand right in the card': 'Rast ohne Ort: der Knopf «Stopps entlang der Strecke laden» und der Grund stehen gleich in der Karte',
    'Shows on the live page before the start.': 'Zeigt sich auf der Live-Seite vor dem Start.',
    'Shows on the live page of a tour with a route.': 'Zeigt sich auf der Live-Seite einer Tour mit Route.',
    'Shows on the live page during the ride.': 'Zeigt sich auf der Live-Seite während der Fahrt.',
    'Open the live page of a tour with a route and tap «Keep the map»: the window opens right under that row.': 'Öffne die Live-Seite einer Tour mit Route und tippe «Karte speichern»: das Fenster öffnet sich gleich unter der Zeile.',
    'Start the ride and open «Rest stop» with «Find a rest»: places show, or the button «Load stops along the route» stands there.': 'Starte die Fahrt und öffne «Rast» mit «Rast suchen»: Orte erscheinen, oder der Knopf «Stopps entlang der Strecke laden» steht da.',
  },
};
