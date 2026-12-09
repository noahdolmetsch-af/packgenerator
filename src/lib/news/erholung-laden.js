// Knopf «Erholung der letzten Wochen laden» (Noah 09.12.2026 «A», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'Load the recovery of the last weeks with one tap',
  lead: 'The card «Recovery after one minute» in the week in review can now fetch the pulse after the end for the workouts of the last five weeks, so it fills at once.',
  points: [
    { text: 'A button «Load the recovery of the last weeks» on the card fetches the pulse after the end for up to a dozen workouts of your watch per tap, newest first, and keeps it on your device', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: the card «Recovery after one minute».' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Woche: the card «Recovery after one minute» names how many workouts of the last 5 weeks have no pulse after the end yet.',
    'Tap «Load the recovery of the last weeks»: it counts up, then the card shows the beats this week and the four weeks before; if more are left, tap again.',
  ],
  since: [],
  de: {
    'Load the recovery of the last weeks with one tap': 'Die Erholung der letzten Wochen mit einem Tipp laden',
    'The card «Recovery after one minute» in the week in review can now fetch the pulse after the end for the workouts of the last five weeks, so it fills at once.': 'Die Karte «Erholung nach einer Minute» im Wochenrückblick kann jetzt den Puls nach dem Ende für die Trainings der letzten fünf Wochen holen und füllt sich so sofort.',
    'A button «Load the recovery of the last weeks» on the card fetches the pulse after the end for up to a dozen workouts of your watch per tap, newest first, and keeps it on your device': 'Ein Knopf «Erholung der letzten Wochen laden» auf der Karte holt pro Tipp den Puls nach dem Ende für bis zu zwölf Trainings deiner Uhr, die neuesten zuerst, und behält ihn auf deinem Gerät',
    'Auswerten › Woche: the card «Recovery after one minute».': 'Auswerten › Woche: die Karte «Erholung nach einer Minute».',
    'Open Auswerten › Woche: the card «Recovery after one minute» names how many workouts of the last 5 weeks have no pulse after the end yet.': 'Öffne Auswerten › Woche: Die Karte «Erholung nach einer Minute» nennt, wie viele Trainings der letzten 5 Wochen noch keinen Puls nach dem Ende haben.',
    'Tap «Load the recovery of the last weeks»: it counts up, then the card shows the beats this week and the four weeks before; if more are left, tap again.': 'Tippe auf «Erholung der letzten Wochen laden»: Es zählt hoch, dann zeigt die Karte die Schläge dieser Woche und der vier Wochen davor; sind noch welche übrig, tippe noch einmal.',
  },
};
