// «Höhenprofil und Karte», Noah 29.12.2026 «Jetzt prüfen»: Live-Test La Gloria, 8 von 19 Stücken ohne Antwort, obwohl ein Dienst nach 10 Sekunden wieder frei war.
export default {
  title: 'Fountain search gives up fewer parts of the route',
  lead: 'When every map service says «wait 10 seconds», the app now waits for the first one that is free again, up to three times, instead of giving that part of the route up.',
  points: [
    { text: 'Fewer gaps in the list of fountains and bike workshops on long tours when the map services are busy', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a tour of more than 100 km with a GPX route, Plan › Route.', 'Tap «Search fountains and workshops»: the search may pause a few seconds between parts, and the line «did not answer for … km» shows less often.'],
  since: [],
  de: {
    'Fountain search gives up fewer parts of the route': 'Brunnen-Suche gibt weniger Stücke der Strecke auf',
    'When every map service says «wait 10 seconds», the app now waits for the first one that is free again, up to three times, instead of giving that part of the route up.': 'Sagen alle Kartendienste «warte 10 Sekunden», wartet die App jetzt auf den ersten, der wieder frei ist, höchstens dreimal. Vorher gab sie dieses Stück der Strecke auf.',
    'Fewer gaps in the list of fountains and bike workshops on long tours when the map services are busy': 'Weniger Lücken in der Liste der Brunnen und Velo-Werkstätten auf langen Touren, wenn die Kartendienste ausgelastet sind.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a tour of more than 100 km with a GPX route, Plan › Route.': 'Öffne eine Tour über 100 km mit GPX-Route, Planen › Strecke.',
    'Tap «Search fountains and workshops»: the search may pause a few seconds between parts, and the line «did not answer for … km» shows less often.': 'Tippe auf «Brunnen und Werkstätten suchen»: Die Suche hält zwischen Stücken manchmal ein paar Sekunden an, und die Zeile «hat für … km nicht geantwortet» erscheint seltener.',
  },
};
