// «Abgesagte Tour ruhig» (Noah 27.12.2026 «1a 2a und b 3a 4a», Thread «Planungsseite zeigt falsche Tour reparieren»): eine Tour, die ausfällt, sieht überall abgesagt aus
export default {
  title: 'A cancelled tour looks cancelled',
  lead: 'A tour that is off shows one calm page: «Not going», «Plan again» and the menu to hide or delete it. No packing list, no checks.',
  points: [
    { text: 'A tour marked «Not going» shows one calm page on the plan page, the packing page, the tour page, the debrief and «What was along»', go: { href: '#/trips', where: 'Open a tour that is off, from the trips.' } },
    { text: '«Plan again» brings the packing list, the checks and the debrief back as they were; «⋯» hides or deletes the tour, with Undo', go: { href: '#/trips', where: 'On the calm page of a tour that is off.' } },
  ],
  small: [
    { box: 'new', text: '«What you can do here» no longer shows a number', go: { href: '#/pack', where: 'The closed help line under the title of a page.' } },
    { box: 'new', text: 'On a phone the jump chips of the plan page break into a second row, none is cut off', go: { href: '#/pack', where: 'Under the title of a tour on the plan page.' } },
  ],
  test: [
    'Mark a tour «Not going» (⋯ in the trips), then open it: the page is calm and says «Not going».',
    'Tap «Plan again»: the tour and its packing list are back.',
  ],
  since: [],
  de: {
    'A cancelled tour looks cancelled': 'Eine abgesagte Tour sieht abgesagt aus',
    'A tour that is off shows one calm page: «Not going», «Plan again» and the menu to hide or delete it. No packing list, no checks.': 'Eine Tour, die ausfällt, zeigt eine ruhige Seite: «Fällt aus», «Wieder planen» und das Menü zum Ausblenden oder Löschen. Keine Packliste, keine Checks.',
    'A tour marked «Not going» shows one calm page on the plan page, the packing page, the tour page, the debrief and «What was along»': 'Eine Tour auf «Fällt aus» zeigt eine ruhige Seite beim Planen, beim Packen, auf der Tour-Seite, im Rückblick und bei «Was war dabei»',
    'Open a tour that is off, from the trips.': 'Öffne bei den Touren eine Tour, die ausfällt.',
    '«Plan again» brings the packing list, the checks and the debrief back as they were; «⋯» hides or deletes the tour, with Undo': '«Wieder planen» holt Packliste, Checks und Rückblick zurück, wie sie waren; «⋯» blendet die Tour aus oder löscht sie, mit Rückgängig',
    'On the calm page of a tour that is off.': 'Auf der ruhigen Seite einer Tour, die ausfällt.',
    '«What you can do here» no longer shows a number': '«Was du hier tun kannst» zeigt keine Zahl mehr',
    'The closed help line under the title of a page.': 'Die geschlossene Hilfezeile unter dem Titel einer Seite.',
    'On a phone the jump chips of the plan page break into a second row, none is cut off': 'Am Handy brechen die Sprung-Chips der Plan-Seite in eine zweite Reihe um, keiner wird abgeschnitten',
    'Under the title of a tour on the plan page.': 'Unter dem Titel einer Tour auf der Plan-Seite.',
    'Mark a tour «Not going» (⋯ in the trips), then open it: the page is calm and says «Not going».': 'Stelle eine Tour auf «Fällt aus» (⋯ bei den Touren) und öffne sie: Die Seite ist ruhig und sagt «Fällt aus».',
    'Tap «Plan again»: the tour and its packing list are back.': 'Tippe auf «Wieder planen»: Die Tour und ihre Packliste sind wieder da.',
  },
};
