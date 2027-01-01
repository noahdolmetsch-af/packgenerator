// «Notizen schneller wiederfinden» (Noah «Welche ideen: alle drei» 01.01.2027, Impeccable Notizen, Paket 3 der Nachrunde, Idee C)
export default {
  title: 'Find notes again faster',
  lead: 'Topic, what a note holds and the time work together, and a search you repeat can be kept under a name.',
  points: [
    { text: 'The chips in Notes work together: a topic, what a note holds (checklist, link, photo, file, place) and «This week» or «This month»; each number is what is left with that chip', go: { href: '#/notes', where: 'Notes, the chips above the list (on the computer in the right column).' } },
    { text: '«Keep this search» keeps the setting under a name as a chip; its ⋯ renames or deletes it, with Undo', go: { href: '#/notes', where: 'Notes, below the chips once a filter or a search is set.' } },
  ],
  test: [
    'Open Notes with a few notes and tap a topic, then «Photo», then «This month»: the list shrinks with each chip and every number says what is left.',
    'Tap «Keep this search», name it «Bike photos»: a chip «Bike photos» appears; tap «All notes», then the new chip: the same setting is back.',
    'Open the ⋯ of the chip and delete it: it is gone and «Undo» brings it back.',
  ],
  since: ['f.notefind'],
  ohneBild: 'The new chips are shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Find notes again faster': 'Notizen schneller wiederfinden',
    'Topic, what a note holds and the time work together, and a search you repeat can be kept under a name.': 'Thema, was eine Notiz enthält, und die Zeit wirken zusammen, und eine Suche, die du wiederholst, kannst du unter einem Namen merken.',
    'The chips in Notes work together: a topic, what a note holds (checklist, link, photo, file, place) and «This week» or «This month»; each number is what is left with that chip': 'Die Chips in Notizen wirken zusammen: ein Thema, was eine Notiz enthält (Checkliste, Link, Foto, Datei, Ort) und «Diese Woche» oder «Dieser Monat»; jede Zahl ist das, was mit diesem Chip übrig bleibt',
    'Notes, the chips above the list (on the computer in the right column).': 'Notizen, die Chips über der Liste (am Computer in der rechten Spalte).',
    '«Keep this search» keeps the setting under a name as a chip; its ⋯ renames or deletes it, with Undo': '«Diese Suche merken» behält die Einstellung als Chip unter einem Namen; sein ⋯ benennt es um oder löscht es, mit Rückgängig',
    'Notes, below the chips once a filter or a search is set.': 'Notizen, unter den Chips, sobald ein Filter oder eine Suche gesetzt ist.',
    'Open Notes with a few notes and tap a topic, then «Photo», then «This month»: the list shrinks with each chip and every number says what is left.': 'Öffne Notizen mit ein paar Notizen und tippe ein Thema, dann «Foto», dann «Dieser Monat»: Die Liste wird mit jedem Chip kleiner, und jede Zahl sagt, was übrig bleibt.',
    'Tap «Keep this search», name it «Bike photos»: a chip «Bike photos» appears; tap «All notes», then the new chip: the same setting is back.': 'Tippe «Diese Suche merken» und nenne sie «Velo-Fotos»: Ein Chip «Velo-Fotos» erscheint; tippe «Alle Notizen», dann den neuen Chip: Die gleiche Einstellung ist zurück.',
    'Open the ⋯ of the chip and delete it: it is gone and «Undo» brings it back.': 'Öffne das ⋯ des Chips und lösche es: Es ist weg, und «Rückgängig» bringt es zurück.',
  },
};
