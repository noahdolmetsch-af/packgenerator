// «Wochenzahlen überall gleich» (Noah «a» 14.12.2026, Zahlen-Abgleich vom 13.12.), Teil 1: die Zeile «Letzte Woche»
export default {
  title: '«Last week» counts the plan again',
  lead: 'The line «Last week» no longer says «9 of 1 sessions». It says how many of the planned sessions you did and, behind it, what you did beyond the plan.',
  points: [
    { text: 'Example: «1 of 1 planned sessions + 8 more». Never more done than planned in the first number; the extra ones (for example recordings of your watch without a plan) stand behind it', go: { href: '#/week', where: 'Week, the line «Last week» under the week.' } },
  ],
  small: [],
  test: [
    'Open Week or Plan the week: the line «Last week: …» says «x of y planned sessions».',
    'If you did more than the plan held, «+ n more» stands behind it; x is never bigger than y.',
  ],
  since: [],
  de: {
    '«Last week» counts the plan again': '«Letzte Woche» zählt wieder den Plan',
    'The line «Last week» no longer says «9 of 1 sessions». It says how many of the planned sessions you did and, behind it, what you did beyond the plan.': 'Die Zeile «Letzte Woche» sagt nicht mehr «9 von 1 Einheiten». Sie sagt, wie viele der geplanten Einheiten du gemacht hast, und dahinter, was du über den Plan hinaus gemacht hast.',
    'Example: «1 of 1 planned sessions + 8 more». Never more done than planned in the first number; the extra ones (for example recordings of your watch without a plan) stand behind it': 'Beispiel: «1 von 1 geplanten Einheiten + 8 weitere». In der ersten Zahl steht nie mehr erledigt als geplant; die zusätzlichen (zum Beispiel Aufzeichnungen deiner Uhr ohne Plan) stehen dahinter.',
    'Week, the line «Last week» under the week.': 'Woche, die Zeile «Letzte Woche» unter der Woche.',
    'Open Week or Plan the week: the line «Last week: …» says «x of y planned sessions».': 'Öffne Woche oder Woche planen: Die Zeile «Letzte Woche: …» sagt «x von y geplanten Einheiten».',
    'If you did more than the plan held, «+ n more» stands behind it; x is never bigger than y.': 'Hast du mehr gemacht, als der Plan hatte, steht «+ n weitere» dahinter; x ist nie grösser als y.',
  },
};
