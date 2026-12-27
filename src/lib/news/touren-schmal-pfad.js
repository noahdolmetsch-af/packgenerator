// Impeccable-Test «Touren» 24.12.2026 (Reparatur, ohne Frage nach Regel 3): «Sortieren» auf den Tourenvorschlägen bei 320 px, Pfadzeile auf «Was war dabei»
export default {
  title: 'Narrow phones: sorting and the path line fit',
  lead: 'On a very narrow phone the sorting row of the tour suggestions no longer sticks out, and the path line of «What was along» keeps its short words whole.',
  points: [
    { text: 'Trips › Suggestions: on a narrow screen (320 px) the row «Sort by» fits and the page does not slide sideways', go: { href: '#/trips/vorschlaege', where: 'Trips › Adventure › Suggestions, above the first tour.' } },
    { text: '«What was along»: with a long trip name only the name is shortened, «Trips» and «What was along» stay readable', go: { href: '#/trips', where: 'Open a finished trip › Pack › «What was along».' } },
  ],
  small: [{ box: 'fixed', text: 'Narrow screens: the sorting row and the path line' }],
  test: [
    'Open Trips › Adventure › Suggestions on a narrow phone: the row «Sort by» ends inside the screen.',
    'Open «What was along» of a trip with a long name: the path line shows «Trips › …name… › What was along», only the name ends with «…».',
  ],
  since: [],
  de: {
    'Narrow phones: sorting and the path line fit': 'Schmale Handys: Sortieren und Pfadzeile passen',
    'On a very narrow phone the sorting row of the tour suggestions no longer sticks out, and the path line of «What was along» keeps its short words whole.': 'Auf einem sehr schmalen Handy ragt die Sortier-Zeile der Tourenvorschläge nicht mehr über den Rand, und die Pfadzeile von «Was war dabei» lässt ihre kurzen Wörter ganz.',
    'Trips › Suggestions: on a narrow screen (320 px) the row «Sort by» fits and the page does not slide sideways': 'Touren › Vorschläge: Auf einem schmalen Bildschirm (320 px) passt die Zeile «Sortieren», und die Seite schiebt nicht seitwärts',
    'Trips › Adventure › Suggestions, above the first tour.': 'Touren › Abenteuer › Vorschläge, über der ersten Tour.',
    '«What was along»: with a long trip name only the name is shortened, «Trips» and «What was along» stay readable': '«Was war dabei»: Bei einem langen Tourennamen kürzt sich nur der Name, «Touren» und «Was war dabei» bleiben lesbar',
    'Open a finished trip › Pack › «What was along».': 'Öffne eine fertige Tour › Packen › «Was war dabei».',
    'Narrow screens: the sorting row and the path line': 'Schmale Bildschirme: Sortier-Zeile und Pfadzeile',
    'Open Trips › Adventure › Suggestions on a narrow phone: the row «Sort by» ends inside the screen.': 'Öffne Touren › Abenteuer › Vorschläge auf einem schmalen Handy: Die Zeile «Sortieren» endet im Bild.',
    'Open «What was along» of a trip with a long name: the path line shows «Trips › …name… › What was along», only the name ends with «…».': 'Öffne «Was war dabei» einer Tour mit langem Namen: Die Pfadzeile zeigt «Touren › …Name… › Was war dabei», nur der Name endet mit «…».',
  },
};
