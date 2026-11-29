// «Gemeinden abhaken» (Noah 27.11.2026 «1a 2b 3a 4a 5a»): das Ziel «alle Gemeinden», Touren und Runden dafür, der Fahrplan auf Tipp
export default {
  title: 'Tick off all municipalities',
  lead: 'Neuland starts with your goal, and a new page plans tours and rounds that bring new municipalities.',
  points: [
    { text: 'On Neuland the goal card «All municipalities» is on top; on Today one quiet line shows the count', go: { href: '#/neuland', steps: [{ sel: '[data-gemeinden-ziel]' }] } },
    { text: 'Trips › Dreams › New municipalities: the tours with the most new municipalities first, for half a day, a whole day or a weekend; «Show the timetable» asks the real next trains on your tap', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-list]' }] } },
    { text: '«Plan a round» picks open municipalities around home for your sport and asks the bike router once for the real way', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-round]' }] } },
  ],
  small: [{ box: 'new', text: 'The router and the timetable are asked only when you tap, never in the background' }],
  test: [
    'Open Neuland: the card «Goal: all municipalities» is on top; the line «Municipalities: … of …» is on Today once you opened Neuland.',
    'Tap «Tours for new municipalities»: the tours are listed, the first brings the most new municipalities; tap «Show the timetable» on a tour.',
    'Tap «Plan a round»: a round with the number of new municipalities appears; «Another round» gives a different one.',
  ],
  since: ['f.gemeindenziel', 'f.gemeindentouren'],
  de: {
    'Tick off all municipalities': 'Alle Gemeinden abhaken',
    'Neuland starts with your goal, and a new page plans tours and rounds that bring new municipalities.': 'Neuland beginnt mit deinem Ziel, und eine neue Seite plant Touren und Runden, die neue Gemeinden bringen.',
    'On Neuland the goal card «All municipalities» is on top; on Today one quiet line shows the count': 'Auf Neuland steht oben die Ziel-Karte «Alle Gemeinden»; auf Heute zeigt eine ruhige Zeile die Zahl',
    'Trips › Dreams › New municipalities: the tours with the most new municipalities first, for half a day, a whole day or a weekend; «Show the timetable» asks the real next trains on your tap': 'Touren › Träume › Neue Gemeinden: die Touren mit den meisten neuen Gemeinden zuerst, für einen halben Tag, einen ganzen Tag oder ein Wochenende; «Fahrplan zeigen» fragt auf deinen Tipp die echten nächsten Züge',
    '«Plan a round» picks open municipalities around home for your sport and asks the bike router once for the real way': '«Runde planen» wählt offene Gemeinden rund um dein Zuhause für deine Sportart und fragt den Velo-Router einmal nach dem echten Weg',
    'The router and the timetable are asked only when you tap, never in the background': 'Router und Fahrplan werden nur auf deinen Tipp gefragt, nie im Hintergrund',
    'Open Neuland: the card «Goal: all municipalities» is on top; the line «Municipalities: … of …» is on Today once you opened Neuland.': 'Neuland öffnen: oben steht die Karte «Ziel: alle Gemeinden»; auf Heute steht die Zeile «Gemeinden: … von …», sobald du Neuland einmal geöffnet hast.',
    'Tap «Tours for new municipalities»: the tours are listed, the first brings the most new municipalities; tap «Show the timetable» on a tour.': '«Touren für neue Gemeinden» antippen: die Touren stehen in einer Liste, die erste bringt die meisten neuen Gemeinden; bei einer Tour «Fahrplan zeigen» antippen.',
    'Tap «Plan a round»: a round with the number of new municipalities appears; «Another round» gives a different one.': '«Runde planen» antippen: eine Runde mit der Zahl der neuen Gemeinden erscheint; «Andere Runde» gibt eine andere.',
  },
};
