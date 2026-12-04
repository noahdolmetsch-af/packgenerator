// «Touren-Übersicht am Handy» (Noah 04.12.2026 «1a 2a 3a», impeccable-Gesamttest Punkt 7): one tight row of links, no double «On the way».
export default {
  title: 'Trips: tighter links at the top',
  lead: 'On a phone the links under the title of Trips stand in one tight row, and «On the way» is not said twice.',
  points: [
    { text: '«Races», «Find a route» and «Tour from komoot» stand in one tight row on a phone', go: { href: '#/trips', steps: [{ sel: '[data-to-routen]' }], where: 'Trips › Overview.' } },
    { text: 'While the blue card «On the way» shows, the second link «On the way ›» is gone', go: { href: '#/trips', steps: [{ sel: '[data-to-routen]' }], where: 'Trips › Overview.' } },
  ],
  small: [],
  test: ['Open Trips › Overview on a phone: the links under the title are one row, the list starts earlier.', 'With a trip on the way: only the blue card shows «Open On the way», no second link.'],
  since: [],
  de: {
    'Trips: tighter links at the top': 'Touren: engere Links oben',
    'On a phone the links under the title of Trips stand in one tight row, and «On the way» is not said twice.': 'Am Handy stehen die Links unter dem Titel von Touren in einer engen Zeile, und «Unterwegs» steht nicht doppelt.',
    '«Races», «Find a route» and «Tour from komoot» stand in one tight row on a phone': '«Rennen», «Route finden» und «Tour aus komoot» stehen am Handy in einer engen Zeile',
    'Trips › Overview.': 'Touren › Übersicht.',
    'While the blue card «On the way» shows, the second link «On the way ›» is gone': 'Solange die blaue Karte «Unterwegs» da ist, fällt der zweite Link «Unterwegs ›» weg',
    'Open Trips › Overview on a phone: the links under the title are one row, the list starts earlier.': 'Öffne Touren › Übersicht am Handy: Die Links unter dem Titel sind eine Zeile, die Liste beginnt früher.',
    'With a trip on the way: only the blue card shows «Open On the way», no second link.': 'Mit einer Tour unterwegs: Nur die blaue Karte zeigt «Unterwegs öffnen», kein zweiter Link.',
  },
};
