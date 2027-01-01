// Vorlagen-Seite bleibt am Ort, «Verwerfen» führt zurück (Impeccable-Test Vorlagen 01.01.2027)
export default {
  title: 'Templates stay where you opened them',
  lead: 'A template, «New template» and the way back stay in Bikes and gear when you came from there, and «Discard» in «New trip» brings you back to your templates.',
  points: [
    { text: 'Open a template from Bikes and gear › Templates: the tab stays lit and the way back leads to the same list', go: { href: '#/pack/templates?von=mitnehmen', where: 'Bikes and gear › Templates: open a template.' } },
    { text: '«New trip» from a template: «Discard» brings you back to the templates, not to another trip', go: { href: '#/pack/templates?von=mitnehmen', where: 'Bikes and gear › Templates: «New trip» on a row, then «Discard».' } },
    { text: 'The sport chips of «New template» are as big as the other chips', go: { href: '#/pack/templates/new?von=mitnehmen', where: 'Bikes and gear › Templates › New template.' } },
  ],
  small: [],
  test: [
    'Open Bikes and gear › Templates and tap a template: the tab «Templates» stays lit, and the path at the top leads back to the list.',
    'Tap «New trip» on a row, then «Discard»: you are on your templates again.',
    'Tap «New template»: the sport chips are round and easy to hit.',
  ],
  since: [],
  de: {
    'Templates stay where you opened them': 'Vorlagen bleiben dort, wo du sie geöffnet hast',
    'A template, «New template» and the way back stay in Bikes and gear when you came from there, and «Discard» in «New trip» brings you back to your templates.': 'Eine Vorlage, «Neue Vorlage» und der Weg zurück bleiben in Velos und Material, wenn du von dort kommst, und «Verwerfen» in «Neue Tour» bringt dich zurück zu deinen Vorlagen.',
    'Open a template from Bikes and gear › Templates: the tab stays lit and the way back leads to the same list': 'Öffne eine Vorlage unter Velos und Material › Vorlagen: Der Reiter bleibt hell und der Weg zurück führt zur selben Liste',
    'Bikes and gear › Templates: open a template.': 'Velos und Material › Vorlagen: eine Vorlage öffnen.',
    '«New trip» from a template: «Discard» brings you back to the templates, not to another trip': '«Neue Tour» aus einer Vorlage: «Verwerfen» bringt dich zu den Vorlagen zurück, nicht auf eine andere Tour',
    'Bikes and gear › Templates: «New trip» on a row, then «Discard».': 'Velos und Material › Vorlagen: «Neue Tour» in einer Zeile, dann «Verwerfen».',
    'The sport chips of «New template» are as big as the other chips': 'Die Sportart-Chips von «Neue Vorlage» sind so gross wie die anderen Chips',
    'Bikes and gear › Templates › New template.': 'Velos und Material › Vorlagen › Neue Vorlage.',
    'Open Bikes and gear › Templates and tap a template: the tab «Templates» stays lit, and the path at the top leads back to the list.': 'Öffne Velos und Material › Vorlagen und tippe eine Vorlage an: Der Reiter «Vorlagen» bleibt hell, und der Pfad oben führt zurück zur Liste.',
    'Tap «New trip» on a row, then «Discard»: you are on your templates again.': 'Tippe in einer Zeile auf «Neue Tour», dann auf «Verwerfen»: Du bist wieder bei deinen Vorlagen.',
    'Tap «New template»: the sport chips are round and easy to hit.': 'Tippe auf «Neue Vorlage»: Die Sportart-Chips sind rund und leicht zu treffen.',
  },
};
