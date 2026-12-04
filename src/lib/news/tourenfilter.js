// «Filter der Tourenvorschläge» (Noah 30.11.2026 «1a 2b 3a 4a 5a», Thread «Mehr schwere MTB-Touren»): Filterspalte, «Nur schwere Touren», Sortieren.
export default {
  title: 'Tour suggestions: filters in a column, sorting',
  lead: 'On a computer the tours are on the first screen: the filters sit in a narrow column on the left, and the tours can be sorted.',
  points: [
    { text: 'All filters stand in a narrow column on the left, the tours next to it, with «{n} tours fit» and «Reset» at the top', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-filters]' }], where: 'Trips › Dreams › Tour suggestions (on a computer).' } },
    { text: '«Only hard tours» says that only hard tours are on at the start, and switches it off with one tap', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-filters]' }], where: 'Trips › Dreams › Tour suggestions › Filters.' } },
    { text: '«Sort by»: fits you today, shortest journey, most new ground or shortest tour, for the list and the map', go: { href: '#/trips/vorschlaege', steps: [{ sel: '[data-vs-sort]' }], where: 'Trips › Dreams › Tour suggestions › Sort by.' } },
  ],
  small: [{ box: 'new', text: 'The long explanations of the filters moved behind a small «?» next to the filter name' }],
  test: ['Open Tour suggestions on a computer: the filters stand left, the first tour is on the first screen.', 'Open «Sort by», choose «Shortest tour»: the shortest tour comes first.'],
  since: [],
  de: {
    'Tour suggestions: filters in a column, sorting': 'Tourenvorschläge: Filter in einer Spalte, Sortieren',
    'On a computer the tours are on the first screen: the filters sit in a narrow column on the left, and the tours can be sorted.': 'Am Computer stehen die Touren auf dem ersten Bildschirm: Die Filter sitzen in einer schmalen Spalte links, und die Touren lassen sich sortieren.',
    'All filters stand in a narrow column on the left, the tours next to it, with «{n} tours fit» and «Reset» at the top': 'Alle Filter stehen in einer schmalen Spalte links, die Touren daneben, oben mit «{n} Touren passen» und «Zurücksetzen»',
    'Trips › Dreams › Tour suggestions (on a computer).': 'Touren › Träume › Tourenvorschläge (am Computer).',
    '«Only hard tours» says that only hard tours are on at the start, and switches it off with one tap': '«Nur schwere Touren» sagt, dass am Anfang nur schwere Touren an sind, und schaltet es mit einem Tipp aus',
    'Trips › Dreams › Tour suggestions › Filters.': 'Touren › Träume › Tourenvorschläge › Filter.',
    '«Sort by»: fits you today, shortest journey, most new ground or shortest tour, for the list and the map': '«Sortieren»: passt heute zu dir, kürzeste Anreise, am meisten Neuland oder kürzeste Tour, für Liste und Karte',
    'Trips › Dreams › Tour suggestions › Sort by.': 'Touren › Träume › Tourenvorschläge › Sortieren.',
    'The long explanations of the filters moved behind a small «?» next to the filter name': 'Die langen Erklärungen der Filter stehen jetzt hinter einem kleinen «?» neben dem Filternamen',
    'Open Tour suggestions on a computer: the filters stand left, the first tour is on the first screen.': 'Öffne die Tourenvorschläge am Computer: Die Filter stehen links, die erste Tour steht auf dem ersten Bildschirm.',
    'Open «Sort by», choose «Shortest tour»: the shortest tour comes first.': 'Öffne «Sortieren», wähle «Kürzeste Tour»: Die kürzeste Tour steht zuerst.',
  },
};
