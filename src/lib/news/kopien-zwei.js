// Noah «a» 06.12.2026: «Vor Updates» behält nur noch die 2 neuesten Kopien (Speicher)
export default {
  title: 'Fewer copies under «Before updates»',
  lead: 'The app now keeps only the 2 newest copies of your data under «Before updates». That frees space, and a way back always stays.',
  points: [{ text: 'Me › Data › More › «Before updates» shows at most 2 copies', go: { href: '#/me/data?at=before-updates', steps: [{ text: 'Before updates' }] } }],
  small: [],
  test: ['Open Me › Data › More › «Before updates»: there are at most 2 copies, the newest on top.', 'Tap «Measure storage»: the row «Before updates» counts at most 2 copies and a smaller size than before.'],
  since: [],
  ohneBild: 'The change is how many copies stay; the example data has no copies, so a picture of the list would only show an empty list.',
  de: {
    'Fewer copies under «Before updates»': 'Weniger Kopien unter «Vor Updates»',
    'The app now keeps only the 2 newest copies of your data under «Before updates». That frees space, and a way back always stays.': 'Die App behält unter «Vor Updates» nur noch die 2 neusten Kopien deiner Daten. Das gibt Platz frei, und ein Weg zurück bleibt immer.',
    'Me › Data › More › «Before updates» shows at most 2 copies': 'Ich › Daten › Mehr › «Vor Updates» zeigt höchstens 2 Kopien',
    'Open Me › Data › More › «Before updates»: there are at most 2 copies, the newest on top.': 'Öffne Ich › Daten › Mehr › «Vor Updates»: Es sind höchstens 2 Kopien, die neuste oben.',
    'Tap «Measure storage»: the row «Before updates» counts at most 2 copies and a smaller size than before.': 'Tippe auf «Speicher messen»: Die Zeile «Vor Updates» zählt höchstens 2 Kopien und eine kleinere Grösse als vorher.',
  },
};
