// «Zugeklappte Zeilen mit Pfeil» (better-interface-Fund B-01 vom 07.12.2026, Noah «Freigeben»): dieselbe Zeile mit Pfeil überall
export default {
  title: 'Every folded row has an arrow',
  lead: 'A row with something folded behind it now shows the same arrow everywhere, like «Good to know» on Today.',
  points: [
    { text: 'Rows like «Shows up later, when it fits», «Why? How it was counted» or «How milestones work» show an arrow on the right that turns when you open them', go: { href: '#/bikes?tab=care&view=faq', where: 'Bikes › Care › Questions: every question has an arrow.' } },
    { text: 'The same row, with the same height, stands in every place of the app', go: { href: '#/flow/milestones', where: 'Training › Milestones: «How milestones work» and «Change numbers and stages».' } },
  ],
  small: [],
  test: [
    'Open Bikes › Care and tap «Questions»: every question has an arrow on the right. Tap one: the arrow turns down and the answer opens.',
    'Open Training › Milestones: «How milestones work» has the same arrow as «Good to know» on Today.',
  ],
  since: [],
  de: {
    'Every folded row has an arrow': 'Jede zugeklappte Zeile hat einen Pfeil',
    'A row with something folded behind it now shows the same arrow everywhere, like «Good to know» on Today.': 'Eine Zeile, hinter der etwas zugeklappt liegt, zeigt jetzt überall denselben Pfeil, wie «Gut zu wissen» auf Heute.',
    'Rows like «Shows up later, when it fits», «Why? How it was counted» or «How milestones work» show an arrow on the right that turns when you open them': 'Zeilen wie «Kommt später, wenn es passt», «Warum? Wie gerechnet» oder «So funktionieren Meilensteine» zeigen rechts einen Pfeil, der sich beim Öffnen dreht',
    'Bikes › Care › Questions: every question has an arrow.': 'Velos › Pflege › Fragen: jede Frage hat einen Pfeil.',
    'The same row, with the same height, stands in every place of the app': 'Dieselbe Zeile in derselben Höhe steht an jeder Stelle der App',
    'Training › Milestones: «How milestones work» and «Change numbers and stages».': 'Training › Meilensteine: «So funktionieren Meilensteine» und «Zahlen und Stufen ändern».',
    'Open Bikes › Care and tap «Questions»: every question has an arrow on the right. Tap one: the arrow turns down and the answer opens.': 'Öffne Velos › Pflege › Fragen: Jede Frage hat rechts einen Pfeil. Tippe eine an: Der Pfeil dreht sich nach unten und die Antwort öffnet sich.',
    'Open Training › Milestones: «How milestones work» has the same arrow as «Good to know» on Today.': 'Öffne Training › Meilensteine: «So funktionieren Meilensteine» hat denselben Pfeil wie «Gut zu wissen» auf Heute.',
  },
};
