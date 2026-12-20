// Reparatur: die Seite einer Tour bricht nicht mehr ab, wenn der Fahrplan zwei Verbindungen zur gleichen Zeit nennt (Noah 20.12.2026)
export default {
  title: 'A tour page no longer stops on equal departure times',
  lead: 'The tour page with the real timetable works again when two trains leave at the same time.',
  points: [
    { text: 'A tour page that said «Something went wrong» because the timetable named two connections at the same time now shows both', go: { href: '#/trips/vorschlaege/sm-332', where: 'Open a tour with your home station set: the timetable lists every connection.' } },
  ],
  small: [],
  test: ['Open Trips › Tour suggestions › Davos Platz, Route 332.', 'The page loads, also with your home station set.', 'Under «Journey by train» every connection is listed, also two at the same time.'],
  since: [],
  de: {
    'A tour page no longer stops on equal departure times': 'Eine Tourseite bricht bei gleichen Abfahrtszeiten nicht mehr ab',
    'The tour page with the real timetable works again when two trains leave at the same time.': 'Die Tourseite mit dem echten Fahrplan funktioniert wieder, wenn zwei Züge zur gleichen Zeit fahren.',
    'A tour page that said «Something went wrong» because the timetable named two connections at the same time now shows both': 'Eine Tourseite, die «Hier ist etwas schiefgelaufen» sagte, weil der Fahrplan zwei Verbindungen zur gleichen Zeit nannte, zeigt jetzt beide',
    'Open a tour with your home station set: the timetable lists every connection.': 'Öffne eine Tour mit gesetztem Heimbahnhof: der Fahrplan listet jede Verbindung.',
    'Open Trips › Tour suggestions › Davos Platz, Route 332.': 'Öffne Touren › Tourenvorschläge › Davos Platz, Route 332.',
    'The page loads, also with your home station set.': 'Die Seite lädt, auch mit gesetztem Heimbahnhof.',
    'Under «Journey by train» every connection is listed, also two at the same time.': 'Unter «Anreise mit dem Zug» steht jede Verbindung, auch zwei zur gleichen Zeit.',
  },
};
