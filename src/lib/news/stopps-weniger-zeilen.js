// «Stopps in der Nähe: die nächsten zuerst» (Noah «1-5a» 29.12.2026, Impeccable-Test der wenig geprüften Bereiche, Fund 3)
export default {
  title: 'Stops nearby: the nearest first',
  lead: 'The list shows the nearest stops, at most two of each kind; «All stops» shows the rest.',
  points: [
    { text: 'Stops nearby: at most two stops of each kind, ten in all, and the button «All stops» for the rest', go: { href: '#/stopps', steps: [{ sel: '[data-stops-list]' }], where: 'Shows when more than ten stops are found.' } },
    { text: 'Each stop has one button for the map; OsmAnd is a quiet link, and «closed then» is no longer red', go: { href: '#/stopps', steps: [{ sel: '[data-stops-row]' }] } },
  ],
  small: [{ box: 'new', text: 'The opening hours of a stop that is closed on arrival are bold and grey, not red' }],
  test: [
    'Open Touren › Stops nearby: you see at most ten stops, two of each kind.',
    'Tap «All stops»: the whole list shows.',
  ],
  since: [],
  de: {
    'Stops nearby: the nearest first': 'Stopps in der Nähe: die nächsten zuerst',
    'The list shows the nearest stops, at most two of each kind; «All stops» shows the rest.': 'Die Liste zeigt die nächsten Stopps, höchstens zwei je Art; «Alle Stopps» zeigt den Rest.',
    'Stops nearby: at most two stops of each kind, ten in all, and the button «All stops» for the rest': 'Stopps in der Nähe: höchstens zwei Stopps je Art, zehn insgesamt, und der Knopf «Alle Stopps» für den Rest',
    'Each stop has one button for the map; OsmAnd is a quiet link, and «closed then» is no longer red': 'Jeder Stopp hat einen Knopf für die Karte; OsmAnd ist ein leiser Link, und «Dann zu» ist nicht mehr rot',
    'The opening hours of a stop that is closed on arrival are bold and grey, not red': 'Die Öffnungszeiten eines Stopps, der bei Ankunft zu ist, stehen fett und grau, nicht rot',
    'Open Touren › Stops nearby: you see at most ten stops, two of each kind.': 'Öffne Touren › Stopps in der Nähe: Du siehst höchstens zehn Stopps, zwei je Art.',
    'Tap «All stops»: the whole list shows.': 'Tippe auf «Alle Stopps»: Die ganze Liste erscheint.',
    'Shows when more than ten stops are found.': 'Steht da, wenn mehr als zehn Stopps gefunden werden.',
  },
};
