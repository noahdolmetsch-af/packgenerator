// Alle Auswertungen mit allen Daten (Noah 09.12.2026 «a», Thread «Alle Auswertungen mit allen Daten sicherstellen»)
export default {
  title: 'Recovery and connections use all your workouts',
  lead: 'The card «Recovery after one minute» now fills itself from all workouts of the last five weeks, and the connections count workouts that only your watch knows.',
  points: [
    { text: 'The card «Recovery after one minute» fetches the missing pulse after the end by itself and keeps a small result for every workout, so the numbers stay and do not shrink', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: the card «Recovery after one minute».' } },
    { text: 'The connections count a workout that only your watch recorded like a ticked sport', go: { href: '#/me/insights', where: 'Me › Connections: the sports you ticked and the workouts of your watch.' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Woche and wait a moment: the card «Recovery after one minute» counts up by itself, then shows the beats this week and the four weeks before.',
    'Close the page and open it again: the numbers are still there at once and do not start from one workout.',
  ],
  since: [],
  de: {
    'Recovery and connections use all your workouts': 'Erholung und Zusammenhänge nutzen alle deine Trainings',
    'The card «Recovery after one minute» now fills itself from all workouts of the last five weeks, and the connections count workouts that only your watch knows.': 'Die Karte «Erholung nach einer Minute» füllt sich jetzt von selbst aus allen Trainings der letzten fünf Wochen, und die Zusammenhänge zählen Trainings, die nur deine Uhr kennt.',
    'The card «Recovery after one minute» fetches the missing pulse after the end by itself and keeps a small result for every workout, so the numbers stay and do not shrink': 'Die Karte «Erholung nach einer Minute» holt den fehlenden Puls nach dem Ende selbst und behält für jedes Training ein kleines Ergebnis, so bleiben die Zahlen und schrumpfen nicht',
    'The connections count a workout that only your watch recorded like a ticked sport': 'Die Zusammenhänge zählen ein Training, das nur deine Uhr aufgezeichnet hat, wie eine abgehakte Sportart',
    'Auswerten › Woche: the card «Recovery after one minute».': 'Auswerten › Woche: die Karte «Erholung nach einer Minute».',
    'Me › Connections: the sports you ticked and the workouts of your watch.': 'Ich › Zusammenhänge: die abgehakten Sportarten und die Trainings deiner Uhr.',
    'Open Auswerten › Woche and wait a moment: the card «Recovery after one minute» counts up by itself, then shows the beats this week and the four weeks before.': 'Öffne Auswerten › Woche und warte einen Moment: Die Karte «Erholung nach einer Minute» zählt von selbst hoch und zeigt dann die Schläge dieser Woche und der vier Wochen davor.',
    'Close the page and open it again: the numbers are still there at once and do not start from one workout.': 'Schliesse die Seite und öffne sie wieder: Die Zahlen stehen sofort da und fangen nicht bei einem Training an.',
  },
};
