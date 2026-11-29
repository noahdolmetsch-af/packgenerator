// «MTB-Paket» (Noah 29.11.2026 «1-5a»): Technik laut OpenStreetMap, «Als Tour planen», echter Fahrplan mit Heimbahnhof, Touren aus OpenStreetMap.
export default {
  title: 'Tour suggestions: technique, plan as a trip, timetable',
  lead: 'A tour now shows where it is technical and where you must carry, plans itself as a trip with one tap and shows the real trains.',
  points: [
    { text: 'Under the height profile a new strip shows the technical level from OpenStreetMap (S0 to S3) and the places where you have to carry, only where someone entered it', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-tour]' }], where: 'Trips › Dreams › Tour suggestions › a tour › Height and ground.' } },
    { text: '«Plan as a trip» makes a trip with the route, suggests the best weather day and opens the packing list', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-tour]' }], where: 'Trips › Dreams › Tour suggestions › a tour › «Plan as a trip».' } },
    { text: 'Choose your home station once and every tour shows the real trains there and back; only the names of the stops are sent', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-tour]' }], where: 'Trips › Dreams › Tour suggestions › a tour › Journey by train.' } },
  ],
  small: [{ box: 'new', text: 'Tours from OpenStreetMap join the official ones; their fitness level is estimated and says so' }],
  test: ['Open a tour in Tour suggestions: under the ground strip is the strip «Technique along the tour».', 'Tap «Plan as a trip», choose a bike and tap «Create the trip»: the packing list opens.'],
  since: [],
  de: {
    'Tour suggestions: technique, plan as a trip, timetable': 'Tourenvorschläge: Technik, Als Tour planen, Fahrplan',
    'A tour now shows where it is technical and where you must carry, plans itself as a trip with one tap and shows the real trains.': 'Eine Tour zeigt jetzt, wo es technisch wird und wo du tragen musst, wird mit einem Tipp als Tour geplant und zeigt die echten Züge.',
    'Under the height profile a new strip shows the technical level from OpenStreetMap (S0 to S3) and the places where you have to carry, only where someone entered it': 'Unter dem Höhenprofil zeigt ein neuer Streifen die Technik laut OpenStreetMap (S0 bis S3) und die Stellen, an denen du tragen musst, nur dort, wo es jemand eingetragen hat',
    'Trips › Dreams › Tour suggestions › a tour › Height and ground.': 'Touren › Träume › Tourenvorschläge › eine Tour › Höhe und Untergrund.',
    '«Plan as a trip» makes a trip with the route, suggests the best weather day and opens the packing list': '«Als Tour planen» legt eine Tour mit der Strecke an, schlägt den besten Wettertag vor und öffnet die Packliste',
    'Trips › Dreams › Tour suggestions › a tour › «Plan as a trip».': 'Touren › Träume › Tourenvorschläge › eine Tour › «Als Tour planen».',
    'Choose your home station once and every tour shows the real trains there and back; only the names of the stops are sent': 'Wähle einmal deinen Heimbahnhof, dann zeigt jede Tour die echten Züge hin und zurück; verschickt werden nur die Namen der Haltestellen',
    'Trips › Dreams › Tour suggestions › a tour › Journey by train.': 'Touren › Träume › Tourenvorschläge › eine Tour › Anreise mit dem Zug.',
    'Tours from OpenStreetMap join the official ones; their fitness level is estimated and says so': 'Touren aus OpenStreetMap kommen zu den amtlichen dazu; ihre Kondition ist geschätzt und sagt das',
    'Open a tour in Tour suggestions: under the ground strip is the strip «Technique along the tour».': 'Öffne eine Tour in den Tourenvorschlägen: unter dem Untergrund-Streifen steht der Streifen «Technik entlang der Tour».',
    'Tap «Plan as a trip», choose a bike and tap «Create the trip»: the packing list opens.': 'Tippe auf «Als Tour planen», wähle ein Velo und tippe auf «Tour anlegen»: Die Packliste öffnet sich.',
  },
};
