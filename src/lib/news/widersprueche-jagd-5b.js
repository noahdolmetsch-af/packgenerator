// «Widersprüche-Jagd» Runde 5, zweiter Teil (Noah 28.12.2026 «1a 2a 3a»): Wochenziele zählen Mo–So, ein Ziel pro Sportart, Kurs-Zeile mit Meditation und Dehnen
export default {
  title: 'Weekly goals count Monday to Sunday',
  lead: 'A goal of «7 days» is now the week from Monday to Sunday, like hours and units. A sport and its goal of the week share one number, and «On course» counts meditation and stretching.',
  points: [
    {
      text: 'Goals, rings and «Your goals» count the week Monday to Sunday: on Monday they start at 0, next to the hours and units of the week',
      go: { href: '#/flow' },
    },
    {
      text: 'A sport and its goal of the week are one number: change it in one place and the other follows (Tennis was 1× at one place and 2× at the other)',
      go: { href: '#/flow' },
    },
    {
      text: '«The plan holds …» on Training and Goals counts meditation and stretching, like «Planned» and your hours goal',
      go: { href: '#/flow/training' },
    },
  ],
  test: [
    'Open Aktiv › Rings: the rings say «this week», and a goal of «Week» in the editor says that it counts from Monday to Sunday.',
    'Open Aktiv › Weekly goals and a sport with the same goal: both show the same number; change one and open the other.',
    'Open Training › Week and look at «Planned» and at the hours the plan still holds: both are the same week, with meditation and stretching.',
  ],
  since: [],
  de: {
    'Weekly goals count Monday to Sunday': 'Wochenziele zählen von Montag bis Sonntag',
    'A goal of «7 days» is now the week from Monday to Sunday, like hours and units. A sport and its goal of the week share one number, and «On course» counts meditation and stretching.': 'Ein Ziel von «7 Tagen» ist jetzt die Woche von Montag bis Sonntag, wie Stunden und Einheiten. Eine Sportart und ihr Wochenziel haben eine gemeinsame Zahl, und «Auf Kurs» zählt Meditation und Dehnen mit.',
    'Goals, rings and «Your goals» count the week Monday to Sunday: on Monday they start at 0, next to the hours and units of the week': 'Ziele, Ringe und «Deine Ziele» zählen die Woche von Montag bis Sonntag: Am Montag fangen sie bei 0 an, neben den Stunden und Einheiten der Woche',
    'A sport and its goal of the week are one number: change it in one place and the other follows (Tennis was 1× at one place and 2× at the other)': 'Eine Sportart und ihr Wochenziel sind eine Zahl: Änderst du sie an einem Ort, folgt der andere (Tennis war an einem Ort 1× und am anderen 2×)',
    '«The plan holds …» on Training and Goals counts meditation and stretching, like «Planned» and your hours goal': '«Im Plan stehen noch …» auf Training und Ziele zählt Meditation und Dehnen mit, wie «Geplant» und dein Stundenziel',
    'Open Aktiv › Rings: the rings say «this week», and a goal of «Week» in the editor says that it counts from Monday to Sunday.': 'Öffne Aktiv › Ringe: Die Ringe sagen «diese Woche», und ein Ziel mit «Woche» im Editor sagt, dass es von Montag bis Sonntag zählt.',
    'Open Aktiv › Weekly goals and a sport with the same goal: both show the same number; change one and open the other.': 'Öffne Aktiv › Wochenziele und eine Sportart mit demselben Ziel: Beide zeigen dieselbe Zahl; ändere eine und öffne die andere.',
    'Open Training › Week and look at «Planned» and at the hours the plan still holds: both are the same week, with meditation and stretching.': 'Öffne Training › Woche und schau auf «Geplant» und auf die Stunden, die der Plan noch hält: Beides ist dieselbe Woche, mit Meditation und Dehnen.',
  },
};
