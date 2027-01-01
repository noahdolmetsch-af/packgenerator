// «Velo-Mappe ruhiger» (Noah 01.01.2027 «F1-f5 lösen», Impeccable-Test der Velo-Mappe, Thread «Velo-Seite Canyon mit impeccable testen»)
export default {
  title: 'The bike folder is calmer',
  lead: 'The folder opens with the list of its sheets; one tap opens one sheet. The sheets read better too.',
  points: [
    { text: 'The folder of a bike starts with the list of its eight sheets, one tap opens one sheet; «Share PDF» still prints them all', go: { href: '#/bikes?bike=canyon-world-cup&sheet=all' } },
    { text: 'On the bike pass and the theft sheet the two columns have no gaps; the tyre pressure has one line «Suggestion front / rear» and tyre width and wheel size say inch', go: { href: '#/bikes?bike=canyon-world-cup&sheet=pass' } },
    { text: 'Warranty: the parts replaced in one workshop visit are one row with their names, and «the one before rode 1 km» is left out', go: { href: '#/bikes?bike=canyon-world-cup&sheet=warranty' } },
  ],
  small: [{ box: 'new', text: 'The greyed «Take over» says why: tick something first' }],
  test: [
    'Open the folder of a bike: the eight sheets stand as a list, the page is one screen long.',
    'Tap «Bike pass»: the two columns start at the same height and have no gap.',
    'Open «Warranty & receipts»: many replaced parts are one row with their names.',
    'Tap «Share PDF»: all sheets are printed as before.',
  ],
  de: {
    'The bike folder is calmer': 'Die Velo-Mappe ist ruhiger',
    'The folder opens with the list of its sheets; one tap opens one sheet. The sheets read better too.': 'Die Mappe öffnet mit der Liste ihrer Blätter; ein Tipp öffnet ein Blatt. Die Blätter lesen sich auch besser.',
    'The folder of a bike starts with the list of its eight sheets, one tap opens one sheet; «Share PDF» still prints them all': 'Die Mappe eines Velos beginnt mit der Liste ihrer acht Blätter, ein Tipp öffnet ein Blatt; «PDF teilen» druckt weiter alle',
    'On the bike pass and the theft sheet the two columns have no gaps; the tyre pressure has one line «Suggestion front / rear» and tyre width and wheel size say inch': 'Im Velo-Pass und im Diebstahl-Blatt haben die zwei Spalten keine Lücken; der Reifendruck hat eine Zeile «Vorschlag vorne / hinten», Reifenbreite und Laufradgrösse nennen Zoll',
    'Warranty: the parts replaced in one workshop visit are one row with their names, and «the one before rode 1 km» is left out': 'Garantie: die bei einem Werkstattbesuch ersetzten Teile sind eine Zeile mit ihren Namen, und «die vorherige fuhr 1 km» entfällt',
    'The greyed «Take over» says why: tick something first': 'Das ausgegraute «Übernehmen» sagt warum: zuerst etwas abhaken',
    'Open the folder of a bike: the eight sheets stand as a list, the page is one screen long.': 'Öffne die Mappe eines Velos: Die acht Blätter stehen als Liste, die Seite ist einen Bildschirm lang.',
    'Tap «Bike pass»: the two columns start at the same height and have no gap.': 'Tippe auf «Velo-Pass»: Die zwei Spalten beginnen gleich hoch und haben keine Lücke.',
    'Open «Warranty & receipts»: many replaced parts are one row with their names.': 'Öffne «Garantie & Belege»: Viele ersetzte Teile sind eine Zeile mit ihren Namen.',
    'Tap «Share PDF»: all sheets are printed as before.': 'Tippe auf «PDF teilen»: Alle Blätter werden wie bisher gedruckt.',
  },
};
