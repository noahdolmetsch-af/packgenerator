// «Die Abschnitte unter der Einkehr als Zeilen» (Noah «3a» 13.12.2026, Thread «Lange Seiten einklappen und vereinfachen»)
export default {
  title: 'The parts under the stops on the tour page fold',
  lead: 'On a phone «Where to sleep», «Height and ground», «Journey by train» and «New ground» are one line each, with a short hint. One tap opens a part, and the app remembers it.',
  points: [
    { text: 'Each part shows its name and one line of what is inside (for example «94 km · +1 120 m · highest point 640 m»); tap it to open it', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour.' } },
    { text: 'The row «Jump to» (sleep, journey) opens a folded part by itself and scrolls to it', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Jump to.' } },
    { text: '«Plan the tour» still takes the place to sleep and the connection with it, also while the part is folded', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Plan the tour.' } },
  ],
  test: ['Open Tour suggestions on a phone and a tour: under the stops four parts are one line each; tap «Height and ground» and the profile and the steep pieces open.', 'Leave the page and come back: the part you opened is still open.', 'Tap «Jump to» › «Where to sleep» while it is folded: the part opens and the page scrolls to it.'],
  since: [],
  de: {
    'The parts under the stops on the tour page fold': 'Die Abschnitte unter der Einkehr klappen zu',
    'On a phone «Where to sleep», «Height and ground», «Journey by train» and «New ground» are one line each, with a short hint. One tap opens a part, and the app remembers it.': 'Am Handy sind «Wo schlafen», «Höhe und Untergrund», «Anreise mit dem Zug» und «Neuland» je eine Zeile mit einem kurzen Hinweis. Ein Tipp öffnet den Teil, und die App merkt es sich.',
    'Each part shows its name and one line of what is inside (for example «94 km · +1 120 m · highest point 640 m»); tap it to open it': 'Jeder Teil zeigt seinen Namen und eine Zeile von dem, was darin steht (zum Beispiel «94 km · +1 120 m · höchster Punkt 640 m»); tippe darauf, um ihn zu öffnen.',
    'Tour suggestions › a tour.': 'Tourenvorschläge › eine Tour.',
    'The row «Jump to» (sleep, journey) opens a folded part by itself and scrolls to it': 'Die Zeile «Springe zu» (Schlafen, Anreise) öffnet einen zugeklappten Teil von selbst und scrollt dorthin.',
    'Tour suggestions › a tour › Jump to.': 'Tourenvorschläge › eine Tour › Springe zu.',
    '«Plan the tour» still takes the place to sleep and the connection with it, also while the part is folded': '«Tour planen» nimmt den Schlafplatz und die Verbindung weiterhin mit, auch wenn der Teil zugeklappt ist.',
    'Tour suggestions › a tour › Plan the tour.': 'Tourenvorschläge › eine Tour › Tour planen.',
    'Open Tour suggestions on a phone and a tour: under the stops four parts are one line each; tap «Height and ground» and the profile and the steep pieces open.': 'Öffne am Handy die Tourenvorschläge und eine Tour: Unter der Einkehr sind vier Teile je eine Zeile; tippe «Höhe und Untergrund», dann öffnen sich das Profil und die steilen Stücke.',
    'Leave the page and come back: the part you opened is still open.': 'Verlasse die Seite und komm zurück: Der Teil, den du geöffnet hast, ist noch offen.',
    'Tap «Jump to» › «Where to sleep» while it is folded: the part opens and the page scrolls to it.': 'Tippe «Springe zu» › «Wo schlafen», während der Teil zu ist: Er öffnet sich, und die Seite scrollt dorthin.',
  },
};
