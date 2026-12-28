// «Widersprüche-Jagd» Runde 6, zweiter Teil (Noah 28.12.2026 «a»): Erholung zählt erreichte Ziele wie Bewegen und der Wochenblick
export default {
  title: 'Recovery counts goals reached',
  lead: 'The ring «Recovery» on Today and on the Recovery page counts how many of your recovery goals you reached this week, like «Move» and like the weekly review.',
  points: [
    {
      text: 'Recovery says «2 of 5» everywhere: every recovery goal counts once, a sauna goal of 2× no longer counts as two',
      go: { href: '#/flow/rest' },
    },
    {
      text: 'Under «Tick off recovery» the line says how many goals there are per week, e.g. «5 goals per week»',
      go: { href: '#/flow/rest' },
    },
  ],
  test: [
    'Open Training › Recovery: the ring and «This week n of m» count goals reached, and under «Tick off recovery» stands «m goals per week».',
    'Open Evaluate › Weekly review › «More on it»: the line «Recovery» says the same n of m.',
  ],
  since: [],
  de: {
    'Recovery counts goals reached': 'Erholung zählt erreichte Ziele',
    'The ring «Recovery» on Today and on the Recovery page counts how many of your recovery goals you reached this week, like «Move» and like the weekly review.': 'Der Ring «Erholung» auf Heute und auf der Erholung-Seite zählt, wie viele deiner Erholungsziele du diese Woche erreicht hast, wie «Bewegen» und wie der Wochenblick.',
    'Recovery says «2 of 5» everywhere: every recovery goal counts once, a sauna goal of 2× no longer counts as two': 'Erholung sagt überall «2 von 5»: Jedes Erholungsziel zählt einmal, ein Saunaziel von 2× zählt nicht mehr doppelt',
    'Under «Tick off recovery» the line says how many goals there are per week, e.g. «5 goals per week»': 'Unter «Erholung abhaken» steht, wie viele Ziele es pro Woche gibt, z.B. «5 Ziele pro Woche»',
    'Open Training › Recovery: the ring and «This week n of m» count goals reached, and under «Tick off recovery» stands «m goals per week».': 'Öffne Training › Erholung: Der Ring und «Diese Woche n von m» zählen erreichte Ziele, und unter «Erholung abhaken» steht «m Ziele pro Woche».',
    'Open Evaluate › Weekly review › «More on it»: the line «Recovery» says the same n of m.': 'Öffne Auswerten › Wochenblick › «Mehr dazu»: Die Zeile «Erholung» sagt dasselbe n von m.',
  },
};
