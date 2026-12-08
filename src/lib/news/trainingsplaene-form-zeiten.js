// Reparatur zu «Der Plan kennt deine Form»: the page broke on opening because PR «Zeiten überall» removed the old time helper; the form texts now write times the common way
export default {
  ohneBild: 'A repair: the page opens again and shows times like «7 h 05»; the choice needs rides and a race, which the picture tool cannot set up on its own.',
  title: 'Training plans open again, with times like «7 h 05»',
  lead: 'The page «Training plans» failed to open after the last update. It opens again, and the form texts write times the same way as everywhere.',
  points: [{ text: 'Open a bike race plan: the page loads and the hint under «The weeks follow» writes «5 h 30 a week»', go: { href: '#/flow/plans/multi', where: 'Training › Woche › Trainingspläne, a bike race plan «Back from the race day».' } }],
  test: ['Open Training › Woche › Trainingspläne › «Multi-day race»: the page opens without «Something went wrong».', 'Choose «Back from the race day» and a race: the hint about your training hours writes the time as «5 h 30», not «5,5 Std».'],
  de: {
    'Training plans open again, with times like «7 h 05»': 'Die Trainingspläne öffnen sich wieder, mit Zeiten wie «7 h 05»',
    'The page «Training plans» failed to open after the last update. It opens again, and the form texts write times the same way as everywhere.': 'Die Seite «Trainingspläne» liess sich nach dem letzten Update nicht öffnen. Sie öffnet sich wieder, und die Texte zur Form schreiben Zeiten wie überall sonst.',
    'Open a bike race plan: the page loads and the hint under «The weeks follow» writes «5 h 30 a week»': 'Öffne einen Velo-Rennplan: Die Seite lädt, und der Hinweis unter «Die Wochen richten sich nach» schreibt «5 h 30 pro Woche»',
    'Training › Woche › Trainingspläne, a bike race plan «Back from the race day».': 'Training › Woche › Trainingspläne, ein Velo-Rennplan «Rückwärts ab Renntag».',
    'Open Training › Woche › Trainingspläne › «Multi-day race»: the page opens without «Something went wrong».': 'Öffne Training › Woche › Trainingspläne › «Mehrtagesrennen»: Die Seite öffnet sich ohne «Hier ist etwas schiefgelaufen».',
    'Choose «Back from the race day» and a race: the hint about your training hours writes the time as «5 h 30», not «5,5 Std».': 'Wähle «Rückwärts ab Renntag» und ein Rennen: Der Hinweis zu deinen Trainingsstunden schreibt die Zeit als «5 h 30», nicht als «5,5 Std».',
  },
};
