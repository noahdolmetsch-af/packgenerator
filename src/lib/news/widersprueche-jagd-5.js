// «Widersprüche-Jagd» Runde 5 (Noah 28.12.2026 «jetzt weitere runde»: Training, Wochenplan, Trainingsplanung)
export default {
  title: 'Training, Wochenplan and Geschafft say the same numbers',
  lead: '«Geschafft» names the same planned hours as Training, the Wochenplan sentence about hours above your goal matches its own total, and «Resting counts today» stands once on Goals.',
  points: [
    {
      text: 'On «Geschafft» the line «Planned … , done …» now shows the plan of the week as Training › Week does (13 h 55 instead of only the saved sessions: 7 h)',
      go: { href: '#/flow/geschafft' },
    },
    {
      text: 'In the weekly plan the sentence «about … h above your goal» is worked out from the same two numbers as «Plan: 13 h 55 of 6 h» (7.9 h, no longer 8.1 h)',
      go: { href: '#/flow/wochenplan' },
    },
    {
      text: 'On Goals a rest day says «Resting counts today. No offers.» once, not «Resting counts today» twice',
      go: { href: '#/flow/ziele' },
    },
  ],
  test: [
    'Tick an activity on Active, open «Geschafft» and look under «This week» at «Planned … , done …»: it is the number Training › Week shows next to «Planned».',
    'Open the weekly plan in a week with TrainingPeaks or team dates above your hours goal: the hours in the sentence «about … h above your goal» are plan minus goal of the line «Plan: … of …».',
    'Open Goals on a rest day (Today says «Rest day»): one line «Resting counts today. No offers.», no second sentence with the same words.',
  ],
  since: [],
  de: {
    'Training, Wochenplan and Geschafft say the same numbers': 'Training, Wochenplan und Geschafft sagen dieselben Zahlen',
    '«Geschafft» names the same planned hours as Training, the Wochenplan sentence about hours above your goal matches its own total, and «Resting counts today» stands once on Goals.': '«Geschafft» nennt dieselben geplanten Stunden wie Training, der Satz im Wochenplan über Stunden über deinem Ziel passt zu seiner eigenen Summe, und «Heute zählt Erholen» steht auf Ziele nur einmal.',
    'On «Geschafft» the line «Planned … , done …» now shows the plan of the week as Training › Week does (13 h 55 instead of only the saved sessions: 7 h)': 'Auf «Geschafft» zeigt die Zeile «Geplant …, gemacht …» jetzt den Plan der Woche wie Training › Woche (13 h 55 statt nur der gemerkten Einheiten: 7 h)',
    'In the weekly plan the sentence «about … h above your goal» is worked out from the same two numbers as «Plan: 13 h 55 of 6 h» (7.9 h, no longer 8.1 h)': 'Im Wochenplan wird der Satz «etwa … h über deinem Ziel» aus denselben zwei Zahlen gerechnet wie «Plan: 13 h 55 von 6 h» (7.9 h, nicht mehr 8.1 h)',
    'On Goals a rest day says «Resting counts today. No offers.» once, not «Resting counts today» twice': 'Auf Ziele sagt ein Ruhetag «Heute zählt Erholen. Keine Vorschläge.» einmal, nicht «Heute zählt Erholen» zweimal',
    'Tick an activity on Active, open «Geschafft» and look under «This week» at «Planned … , done …»: it is the number Training › Week shows next to «Planned».': 'Hake auf Aktiv etwas ab, öffne «Geschafft» und schau unter «Diese Woche» auf «Geplant …, gemacht …»: Es ist die Zahl, die Training › Woche neben «Geplant» zeigt.',
    'Open the weekly plan in a week with TrainingPeaks or team dates above your hours goal: the hours in the sentence «about … h above your goal» are plan minus goal of the line «Plan: … of …».': 'Öffne den Wochenplan in einer Woche mit TrainingPeaks oder Spielterminen über deinem Stundenziel: Die Stunden im Satz «etwa … h über deinem Ziel» sind Plan minus Ziel der Zeile «Plan: … von …».',
    'Open Goals on a rest day (Today says «Rest day»): one line «Resting counts today. No offers.», no second sentence with the same words.': 'Öffne Ziele an einem Ruhetag (Heute sagt «Ruhetag»): eine Zeile «Heute zählt Erholen. Keine Vorschläge.», kein zweiter Satz mit denselben Worten.',
  },
};
