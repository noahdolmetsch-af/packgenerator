// «Gipfel-Karte: Orte auf einem Punkt, Namen ohne Platz» (Noah 17.12.2026 «einverstanden», Fund F-11 der täglichen Prüfung)
export default {
  title: 'Summit map: clearer dots and names',
  lead: 'Places that lie on top of each other are one dot with a number, and the map says when a name has no room.',
  points: [
    { text: 'Two places on top of each other are one dot with a small number and one name («Staffelegg +1»); a tap opens both places above the list', go: { href: '#/flow/gipfelbuch/karte', where: 'Shows after you set your home place: tap «Map» in the summit book.' } },
    { text: 'When a name finds no room on the map, a line under the map says how many; tap their dots to see them', go: { href: '#/flow/gipfelbuch/karte', where: 'Gipfelbuch › Karte, under the map.' } },
  ],
  small: [{ box: 'new', text: 'The names have a lighter edge and the map ground is a little calmer, so they stand out from the map' }],
  test: [
    'Open the summit book and tap «Map» (with a home place): places that lay on top of each other show one dot with a number.',
    'Tap such a dot: a card with both places stands above the list.',
  ],
  ohneBild: 'The map needs a home place and the online map service; see the pictures of the pull request (390, 1440×800 and 1440×900).',
  since: [],
  de: {
    'Summit map: clearer dots and names': 'Gipfel-Karte: klarere Punkte und Namen',
    'Places that lie on top of each other are one dot with a number, and the map says when a name has no room.': 'Orte, die aufeinander liegen, sind ein Punkt mit Zahl, und die Karte sagt, wenn ein Name keinen Platz hat.',
    'Two places on top of each other are one dot with a small number and one name («Staffelegg +1»); a tap opens both places above the list': 'Zwei Orte übereinander sind ein Punkt mit kleiner Zahl und einem Namen («Staffelegg +1»); ein Tipp öffnet beide Orte über der Liste',
    'Gipfelbuch › Karte, under the map.': 'Gipfelbuch › Karte, unter der Karte.',
    'When a name finds no room on the map, a line under the map says how many; tap their dots to see them': 'Findet ein Name auf der Karte keinen Platz, sagt eine Zeile unter der Karte, wie viele; tippe ihre Punkte an, um sie zu sehen',
    'The names have a lighter edge and the map ground is a little calmer, so they stand out from the map': 'Die Namen haben einen helleren Rand und der Kartengrund ist etwas ruhiger, so heben sich die Namen von der Karte ab',
    'Open the summit book and tap «Map» (with a home place): places that lay on top of each other show one dot with a number.': 'Öffne das Gipfelbuch und tippe auf «Karte» (mit Wohnort): Orte, die aufeinander lagen, zeigen einen Punkt mit Zahl.',
    'Tap such a dot: a card with both places stands above the list.': 'Tippe so einen Punkt an: eine Karte mit beiden Orten steht über der Liste.',
  },
};
