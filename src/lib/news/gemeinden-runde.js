// «Gemeinden abhaken» Paket 3 (Noah 27.11.2026 «2b 3a»): eine Runde für dich auf Neue Gemeinden, mit Sportart
export default {
  title: 'A round planned for you',
  lead: 'New municipalities now plans a whole round for you, not only tours from the list.',
  points: [
    { text: 'Trips › Dreams › New municipalities: «Plan a round» picks open municipalities around home and asks the bike router once for the real way', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-round]' }] } },
    { text: 'Choose your sport: mountain bike, gravel or road bike; the round follows the time window (half a day or a whole day)', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-sports]' }] } },
    { text: 'The round says how many municipalities are really new on the way the router found; «Plan as a trip», «GPX for the Garmin» and «Another round» follow', go: { href: '#/trips/gemeinden', steps: [{ sel: '[data-ng-round]' }] } },
  ],
  small: [{ box: 'new', text: 'The router is asked only when you tap, never in the background' }],
  test: ['Open Trips › Dreams › New municipalities and tap «Plan a round»: a round with the number of new municipalities appears.', 'Tap «Road bike»: the list of tours goes, the round stays; tap «Another round» for a different one.'],
  de: {
    'A round planned for you': 'Eine Runde für dich',
    'New municipalities now plans a whole round for you, not only tours from the list.': 'Neue Gemeinden plant jetzt eine ganze Runde für dich, nicht nur Touren aus der Liste.',
    'Trips › Dreams › New municipalities: «Plan a round» picks open municipalities around home and asks the bike router once for the real way': 'Touren › Träume › Neue Gemeinden: «Runde planen» wählt offene Gemeinden rund um dein Zuhause und fragt den Velo-Router einmal nach dem echten Weg',
    'Choose your sport: mountain bike, gravel or road bike; the round follows the time window (half a day or a whole day)': 'Sportart wählen: Mountainbike, Gravel oder Rennvelo; die Runde folgt dem Zeitfenster (halber oder ganzer Tag)',
    'The round says how many municipalities are really new on the way the router found; «Plan as a trip», «GPX for the Garmin» and «Another round» follow': 'Die Runde sagt, wie viele Gemeinden auf dem Weg des Routers wirklich neu sind; danach «Als Tour planen», «GPX für den Garmin» und «Andere Runde»',
    'The router is asked only when you tap, never in the background': 'Der Router wird nur auf deinen Tipp gefragt, nie im Hintergrund',
    'Open Trips › Dreams › New municipalities and tap «Plan a round»: a round with the number of new municipalities appears.': 'Touren › Träume › Neue Gemeinden öffnen und «Runde planen» antippen: eine Runde mit der Zahl der neuen Gemeinden erscheint.',
    'Tap «Road bike»: the list of tours goes, the round stays; tap «Another round» for a different one.': '«Rennvelo» antippen: die Liste der Touren verschwindet, die Runde bleibt; «Andere Runde» antippen für eine andere.',
  },
};
