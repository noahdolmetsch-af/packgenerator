// «Diese Woche» zählt die Uhr-Trainings (Noah 30.11.2026 «1a», Gesamttest): dieselbe Woche hat überall dieselbe Zahl
export default {
  title: 'The week card and Evaluate count your watch',
  lead: 'The card «This week» on Today and the pages of Evaluate now count a workout that only your watch recorded, like the plan comparison does.',
  points: [
    { text: 'A day with a watch workout is an active day on «This week», with its name in the list under the days', go: { href: '#/', where: 'Today › «This week»: the line under the title says «1 day active», and the list under the days names the workout.' } },
  ],
  small: [{ box: 'new', text: 'A plain walk of the watch still does not count, and a workout that Strava or «Count it?» already has counts once' }],
  test: [
    'Open Today, the card «This week»: a day on which only the watch recorded a workout (for example tennis) counts as an active day, with its name in the list under the days.',
    'Look at Training › Week: the same workout stands as done there, so both cards say the same.',
    'Open Evaluate › Week: the same workout is in the hours and in the list of sports, with the source «Fitbit watch».',
  ],
  since: [],
  de: {
    'The week card and Evaluate count your watch': 'Die Wochenkarte und Auswerten zählen deine Uhr',
    'The card «This week» on Today and the pages of Evaluate now count a workout that only your watch recorded, like the plan comparison does.': 'Die Karte «Diese Woche» auf Heute und die Seiten von Auswerten zählen jetzt auch ein Training, das nur deine Uhr aufgezeichnet hat, wie der Plan-Vergleich.',
    'A day with a watch workout is an active day on «This week», with its name in the list under the days': 'Ein Tag mit einem Uhr-Training ist auf «Diese Woche» ein aktiver Tag, mit seinem Namen in der Liste unter den Tagen',
    'Today › «This week»: the line under the title says «1 day active», and the list under the days names the workout.': 'Heute › «Diese Woche»: Die Zeile unter dem Titel sagt «1 Tag aktiv», und die Liste unter den Tagen nennt das Training.',
    'A plain walk of the watch still does not count, and a workout that Strava or «Count it?» already has counts once': 'Ein einfacher Spaziergang der Uhr zählt weiterhin nicht, und ein Training, das Strava oder «Zählen?» schon hat, zählt nur einmal',
    'Open Today, the card «This week»: a day on which only the watch recorded a workout (for example tennis) counts as an active day, with its name in the list under the days.': 'Öffne Heute, die Karte «Diese Woche»: Ein Tag, an dem nur die Uhr ein Training aufgezeichnet hat (zum Beispiel Tennis), zählt als aktiver Tag, mit seinem Namen in der Liste unter den Tagen.',
    'Look at Training › Week: the same workout stands as done there, so both cards say the same.': 'Schau in Training › Woche: Dasselbe Training steht dort als erledigt, beide Stellen sagen dasselbe.',
    'Open Evaluate › Week: the same workout is in the hours and in the list of sports, with the source «Fitbit watch».': 'Öffne Auswerten › Woche: Dasselbe Training steht in den Stunden und in der Liste der Sportarten.',
  },
};
