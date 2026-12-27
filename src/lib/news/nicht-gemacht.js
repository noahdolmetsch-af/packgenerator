// «Nicht gemacht» (Noah 23.12.2026 «1d 2a 3a 4a»): Erledigtes im ⋯ als nicht gemacht markieren
export default {
  title: 'Mark done things as «not done»',
  lead: 'Ticked something that did not happen? Every done thing has «Not done» in its ⋯ menu.',
  points: [
    { text: 'A tour that was ridden can become «not ridden»: it counts nowhere, your debrief and packing list stay', go: { href: '#/trips/rides' } },
    { text: 'Ticks, Strava activities and watch workouts too: the plan keeps the unit open, the week count drops', go: { href: '#/flow/training?view=list' } },
  ],
  small: [{ box: 'new', text: '«Undo» brings everything back' }],
  test: ['Open Training › Activities and tap the ⋯ of an activity.', 'Choose «Not done»: it leaves the list. Tap «Undo»: it is back.'],
  de: {
    'Mark done things as «not done»': 'Erledigtes als «nicht gemacht» markieren',
    'Ticked something that did not happen? Every done thing has «Not done» in its ⋯ menu.': 'Etwas abgehakt, das nicht stattfand? Jede erledigte Sache hat «Nicht gemacht» im ⋯ Menü.',
    'A tour that was ridden can become «not ridden»: it counts nowhere, your debrief and packing list stay': 'Eine gefahrene Tour kann «nicht gefahren» werden: sie zählt nirgends, Rückblick und Packliste bleiben',
    'Ticks, Strava activities and watch workouts too: the plan keeps the unit open, the week count drops': 'Haken, Strava-Aktivitäten und Uhr-Trainings auch: der Plan hält die Einheit offen, die Wochenzahl sinkt',
    '«Undo» brings everything back': '«Rückgängig» bringt alles zurück',
    'Open Training › Activities and tap the ⋯ of an activity.': 'Öffne Training › Aktivitäten und tippe auf das ⋯ einer Aktivität.',
    'Choose «Not done»: it leaves the list. Tap «Undo»: it is back.': 'Wähle «Nicht gemacht»: sie verschwindet aus der Liste. Tippe «Rückgängig»: sie ist wieder da.',
  },
};
