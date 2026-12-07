// «Letztes Mal» auch für Trainings der Uhr (Noah 06.12.2026, Ausbau «4.3», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'Last time for workouts of the watch too',
  lead: 'The card «Last activity» on Heute now shows the time before for a workout of the watch as well, like it does for Strava.',
  points: [
    { text: 'A workout of the watch shows «Last time» with the workout of the same kind before (time and pulse)', go: { href: '#/', where: 'Heute › Last activity: the line «Last time» under the numbers.' } },
  ],
  small: [],
  test: [
    'Open Heute: when your newest workout comes from the watch, the card «Last activity» has a line «Last time (…)» with the time and the pulse of the workout of the same kind before.',
    'Look at the line «Last time»: it names the day of that workout, so you can set the two next to each other.',
  ],
  since: [],
  de: {
    'Last time for workouts of the watch too': 'Letztes Mal auch für Trainings der Uhr',
    'The card «Last activity» on Heute now shows the time before for a workout of the watch as well, like it does for Strava.': 'Die Karte «Letzte Aktivität» auf Heute zeigt jetzt auch bei einem Training der Uhr das Mal davor, wie bei Strava.',
    'A workout of the watch shows «Last time» with the workout of the same kind before (time and pulse)': 'Ein Training der Uhr zeigt «Letztes Mal» mit dem Training gleicher Art davor (Zeit und Puls)',
    'Heute › Last activity: the line «Last time» under the numbers.': 'Heute › Letzte Aktivität: die Zeile «Letztes Mal» unter den Zahlen.',
    'Open Heute: when your newest workout comes from the watch, the card «Last activity» has a line «Last time (…)» with the time and the pulse of the workout of the same kind before.': 'Öffne Heute: Kommt dein neustes Training von der Uhr, hat die Karte «Letzte Aktivität» eine Zeile «Letztes Mal (…)» mit Zeit und Puls des Trainings gleicher Art davor.',
    'Look at the line «Last time»: it names the day of that workout, so you can set the two next to each other.': 'Schau dir die Zeile «Letztes Mal» an: Sie nennt den Tag jenes Trainings, so kannst du beide nebeneinander halten.',
  },
};
