// «Rennen aufgeräumt» (Noah «alle befunde» 29.12.2026, Thread «Rennen-Bereich mit impeccable testen»): the planning count is right everywhere, Packen first, no doubles
export default {
  title: 'Races tidied up',
  lead: 'The count «x of 21 points» is the same everywhere, the race check starts with packing, and the race list has no doubles.',
  points: [
    { text: 'The count «Planning: x of 21 points» on the race list is always up to date, even if you never opened «Ready?»', go: { href: '#/race' } },
    { text: 'Race check: «Pack from A to Z» stands first, the learnings of earlier races are one closed line', go: { href: '#/racecheck' } },
    { text: 'The three views of the race list stay in place when you switch', go: { href: '#/race' } },
  ],
  small: [
    { box: 'new', text: 'Schedule: the day plan stands before the main assumptions' },
    { box: 'new', text: 'Empty route book: «Make the route book» stands first' },
  ],
  test: [
    'Open Trips › Races: the first card shows «Planning: x of 21 points» and the next step only once.',
    'Tap «Races to come», «Race atlas» and «Done» one after the other: the bar with the three views does not move.',
    'Open a race › «Race check»: «Pack from A to Z» stands above the closed line «Learned in earlier races».',
  ],
  since: [],
  de: {
    'Races tidied up': 'Rennen aufgeräumt',
    'The count «x of 21 points» is the same everywhere, the race check starts with packing, and the race list has no doubles.': 'Die Zahl «x von 21 Punkten» stimmt überall, der Rennen-Check beginnt mit dem Packen, und die Rennliste hat keine Doppelungen.',
    'The count «Planning: x of 21 points» on the race list is always up to date, even if you never opened «Ready?»': 'Die Zahl «Planung: x von 21 Punkten» auf der Rennliste stimmt immer, auch wenn du «Bereit?» nie geöffnet hast',
    'Race check: «Pack from A to Z» stands first, the learnings of earlier races are one closed line': 'Rennen-Check: «Packen von A bis Z» steht zuerst, die Erkenntnisse aus früheren Rennen sind eine zugeklappte Zeile',
    'The three views of the race list stay in place when you switch': 'Die drei Ansichten der Rennliste bleiben beim Wechseln an ihrem Platz',
    'Schedule: the day plan stands before the main assumptions': 'Zeitplan: Der Tagesplan steht vor den wichtigsten Annahmen',
    'Empty route book: «Make the route book» stands first': 'Leeres Routenbuch: «Routenbuch bauen» steht zuerst',
    'Open Trips › Races: the first card shows «Planning: x of 21 points» and the next step only once.': 'Öffne Touren › Rennen: Die erste Karte zeigt «Planung: x von 21 Punkten» und den nächsten Schritt nur einmal.',
    'Tap «Races to come», «Race atlas» and «Done» one after the other: the bar with the three views does not move.': 'Tippe nacheinander auf «Kommende», «Rennatlas» und «Erledigt»: Die Leiste mit den drei Ansichten bewegt sich nicht.',
    'Open a race › «Race check»: «Pack from A to Z» stands above the closed line «Learned in earlier races».': 'Öffne ein Rennen › «Rennen-Check»: «Packen von A bis Z» steht über der geschlossenen Zeile «Erkenntnisse aus früheren Rennen».',
  },
};
