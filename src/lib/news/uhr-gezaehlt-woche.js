// «Von der Uhr gezählt» auf Auswerten › Woche (Noah 06.12.2026, Ausbau «4.1», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'What the watch counted, in the week',
  lead: 'Auswerten › Woche now says in one quiet line what the watch counted by itself this week, with a way to take it back.',
  points: [
    { text: 'One grey line «Trainings von der Uhr gezählt» with the sports (for example 2× Gym, 1× Tennis) and «Take them back» with Undo', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: under «This week».' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Woche: when the watch counted workouts by itself this week, a grey line under «This week» names them by sport. Tap «Zurücknehmen» and they go, with Undo for 8 seconds.',
    'Tap «Take them back» and then «Undo»: the workouts come back and the line is there again.',
  ],
  since: [],
  de: {
    'What the watch counted, in the week': 'Was die Uhr gezählt hat, in der Woche',
    'Auswerten › Woche now says in one quiet line what the watch counted by itself this week, with a way to take it back.': 'Auswerten › Woche sagt jetzt in einer ruhigen Zeile, was die Uhr diese Woche von selbst gezählt hat, mit einem Weg zurück.',
    'One grey line «Trainings von der Uhr gezählt» with the sports (for example 2× Gym, 1× Tennis) and «Take them back» with Undo': 'Eine graue Zeile «Trainings von der Uhr gezählt» mit den Sportarten (zum Beispiel 2× Gym, 1× Tennis) und «Zurücknehmen» mit Rückgängig',
    'Auswerten › Woche: under «Tick history».': 'Auswerten › Woche: unter «Diese Woche».',
    'Open Auswerten › Woche: when the watch counted workouts by itself this week, a grey line under «Tick history» names them by sport. Tap «Zurücknehmen» and they go, with Undo for 8 seconds.': 'Öffne Auswerten › Woche: Hat die Uhr diese Woche Trainings von selbst gezählt, nennt eine graue Zeile unter «Diese Woche» sie nach Sportart. Tippe auf «Zurücknehmen», dann sind sie weg, mit Rückgängig für 8 Sekunden.',
    'Tap «Take them back» and then «Undo»: the workouts come back and the line is there again.': 'Tippe auf «Zurücknehmen» und dann auf «Rückgängig»: Die Trainings sind wieder da und die Zeile steht wieder.',
  },
};
