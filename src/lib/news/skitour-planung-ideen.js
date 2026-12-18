// «Skitouren: Planung mit Karte, Zug und Bulletin» (Noah 17.12.2026 «1, 2, 3 4 und 6 alle», hier 1 bis 4): the plan of a ski tour with a route gets four helpers.
export default {
  title: 'Ski tours: bulletin against the route, train, offline map, weather',
  lead: 'In «Plan the tour» the bulletin, the train and the map of the route come together.',
  points: [
    { text: 'Type the height and the aspects the bulletin names: the app counts the metres of your route over 30° there (a count, no rating)', go: { href: '#/ski/plan', where: 'Ski tours › Plan the tour › «Bulletin and your route».' } },
    { text: 'The timetable to the start and the last connection back; a tap puts a time into «Leave» or «Last train back»', go: { href: '#/ski/plan', where: 'Ski tours › Plan the tour › «Train to the start and back».' } },
    { text: 'The map of the route can be kept offline, the size shows first', go: { href: '#/ski/plan', where: 'Ski tours › Plan the tour › «Keep the map of the route offline».' } },
    { text: 'A route page shows the last three days one by one: fresh snow, wind and freezing level', go: { href: '#/trips/vorschlaege/ski', where: 'Trips › Tour suggestions › Ski touring › open a route: «The weather numbers».' } },
  ],
  small: [],
  test: [
    'Open Ski tours › Plan the tour of a tour with a route: tap «N» and «NE» under «Bulletin and your route», type 2400: a line counts the metres.',
    'Tap «Look up the timetable» under «Train to the start and back» (needs your home station from Tour suggestions): trains appear, «Use as «Leave»» fills the time.',
    'Open a route under Trips › Tour suggestions › Ski touring: «The last three days» stands above the days ahead.',
  ],
  since: [],
  de: {
    'Ski tours: bulletin against the route, train, offline map, weather': 'Skitouren: Bulletin gegen die Route, Zug, Karte offline, Wetter',
    'In «Plan the tour» the bulletin, the train and the map of the route come together.': 'In «Tour planen» kommen Bulletin, Zug und Karte der Route zusammen.',
    'Type the height and the aspects the bulletin names: the app counts the metres of your route over 30° there (a count, no rating)': 'Trage die Höhe und die Expositionen ein, die das Bulletin nennt: die App zählt die Meter deiner Route über 30° dort (eine Zählung, keine Wertung)',
    'Ski tours › Plan the tour › «Bulletin and your route».': 'Skitouren › Tour planen › «Bulletin und deine Route».',
    'The timetable to the start and the last connection back; a tap puts a time into «Leave» or «Last train back»': 'Der Fahrplan zum Start und die letzte Verbindung zurück; ein Tipp trägt eine Zeit bei «Abfahrt» oder «Letzter Zug zurück» ein',
    'Ski tours › Plan the tour › «Train to the start and back».': 'Skitouren › Tour planen › «Zug zum Start und zurück».',
    'The map of the route can be kept offline, the size shows first': 'Die Karte der Route lässt sich offline behalten, die Grösse siehst du vorher',
    'Ski tours › Plan the tour › «Keep the map of the route offline».': 'Skitouren › Tour planen › «Karte der Route offline behalten».',
    'A route page shows the last three days one by one: fresh snow, wind and freezing level': 'Eine Routenseite zeigt die letzten drei Tage einzeln: Neuschnee, Wind und Nullgradgrenze',
    'Trips › Tour suggestions › Ski touring › open a route: «The weather numbers».': 'Touren › Tourenvorschläge › Skitouren › eine Route öffnen: «Die Wetterzahlen».',
    'Open Ski tours › Plan the tour of a tour with a route: tap «N» and «NE» under «Bulletin and your route», type 2400: a line counts the metres.': 'Öffne Skitouren › Tour planen einer Tour mit Route: tippe unter «Bulletin und deine Route» «N» und «NO» an und tippe 2400 ein: eine Zeile zählt die Meter.',
    'Tap «Look up the timetable» under «Train to the start and back» (needs your home station from Tour suggestions): trains appear, «Use as «Leave»» fills the time.': 'Tippe unter «Zug zum Start und zurück» «Fahrplan nachschlagen» (braucht deinen Heimbahnhof aus den Tourenvorschlägen): Züge erscheinen, «Als «Abfahrt» übernehmen» trägt die Zeit ein.',
    'Open a route under Trips › Tour suggestions › Ski touring: «The last three days» stands above the days ahead.': 'Öffne unter Touren › Tourenvorschläge › Skitouren eine Route: «Die letzten drei Tage» steht über den kommenden Tagen.',
  },
};
