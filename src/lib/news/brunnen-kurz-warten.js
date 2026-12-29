// «Höhenprofil und Karte», Noah 29.12.2026 «Jetzt prüfen»: Live-Test La Gloria, die Kartendienste sagten «warte 10 Sekunden».
export default {
  title: 'Fountain search waits when a map service asks for it',
  lead: 'When a map service says «wait 10 seconds», the app now waits that long before the next part of the route, instead of asking again at once. That is what got addresses blocked for hours.',
  points: [
    { text: 'A short wait the map service asks for is kept, the search goes on afterwards', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
    { text: 'When a tour already has a list and searches again, the counter «part 3 of 19» shows above the list too', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a long tour with a GPX route that has a list of fountains, Plan › Route.', 'Tap the round arrow next to «Water and bike workshops on the way»: above the list the app counts the parts of the route.'],
  since: [],
  de: {
    'Fountain search waits when a map service asks for it': 'Brunnen-Suche wartet, wenn ein Kartendienst darum bittet',
    'When a map service says «wait 10 seconds», the app now waits that long before the next part of the route, instead of asking again at once. That is what got addresses blocked for hours.': 'Sagt ein Kartendienst «warte 10 Sekunden», wartet die App jetzt so lange, bevor sie das nächste Stück der Strecke fragt. Vorher fragte sie sofort wieder, und genau dafür sperren die Dienste eine Adresse für Stunden.',
    'A short wait the map service asks for is kept, the search goes on afterwards': 'Eine kurze Wartezeit, um die der Kartendienst bittet, wird eingehalten. Danach geht die Suche weiter.',
    'When a tour already has a list and searches again, the counter «part 3 of 19» shows above the list too': 'Hat eine Tour schon eine Liste und sucht nochmals, steht der Zähler «Stück 3 von 19» jetzt auch über der Liste.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a long tour with a GPX route that has a list of fountains, Plan › Route.': 'Öffne eine lange Tour mit GPX-Route, die schon eine Brunnen-Liste hat, Planen › Strecke.',
    'Tap the round arrow next to «Water and bike workshops on the way»: above the list the app counts the parts of the route.': 'Tippe auf den runden Pfeil neben «Brunnen und Velo-Werkstätten an der Strecke»: Über der Liste zählt die App die Stücke der Strecke.',
  },
};
