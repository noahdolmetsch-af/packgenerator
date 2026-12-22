// Reparatur nach PR 2612: die zwei Türen im Rückblick mit voller Tippgrösse (22.12.2026)
export default {
  title: 'The two doors in the debrief are easy to tap again',
  lead: 'Before you save a debrief, «Tour page» and «Travel book» are normal buttons again.',
  points: [
    { text: 'In the debrief, «Tour page» and «Travel book» stand side by side as normal buttons', go: { href: '#/debrief', where: 'Debrief, below the trip band, before saving.' } },
  ],
  small: [],
  test: [
    'Open the debrief of a ridden tour that is not saved yet: «Tour page» and «Travel book» stand in one row below the title.',
    'Tap «Travel book»: the book of this tour opens.',
  ],
  since: [],
  ohneBild: 'A repair; the row looks almost the same, the buttons are a little taller.',
  de: {
    'The two doors in the debrief are easy to tap again': 'Die zwei Türen im Rückblick lassen sich wieder gut antippen',
    'Before you save a debrief, «Tour page» and «Travel book» are normal buttons again.': 'Vor dem Speichern des Rückblicks sind «Tour-Seite» und «Reisebuch» wieder normale Knöpfe.',
    'In the debrief, «Tour page» and «Travel book» stand side by side as normal buttons': 'Im Rückblick stehen «Tour-Seite» und «Reisebuch» als normale Knöpfe nebeneinander',
    'Debrief, below the trip band, before saving.': 'Rückblick, unter dem Tourenband, vor dem Speichern.',
    'Open the debrief of a ridden tour that is not saved yet: «Tour page» and «Travel book» stand in one row below the title.': 'Öffne den Rückblick einer gefahrenen Tour, der noch nicht gespeichert ist: «Tour-Seite» und «Reisebuch» stehen in einer Reihe unter dem Titel.',
    'Tap «Travel book»: the book of this tour opens.': 'Tippe «Reisebuch»: Das Buch dieser Tour öffnet sich.',
  },
};
