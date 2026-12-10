// Erholung nach einer Minute als Wochenwert (Noah 08.12.2026 «1a 2a 3a 4a», Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'How fast your pulse recovers, week by week',
  lead: 'The week in review now shows how many beats your pulse fell in the first minute after the end of a workout, this week and over the four weeks before.',
  points: [
    { text: 'A small card «Recovery after one minute» in the week in review names the mean fall of the pulse after the end of your workouts, next to the four weeks before; it needs workouts of your watch whose pulse after the end was kept', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: the card «Recovery after one minute».' } },
  ],
  small: [],
  test: [
    'Open a workout of your watch (Training › Aktivitäten) so its pulse after the end is kept, then open Auswerten › Woche.',
    'The card «Recovery after one minute» names the beats the pulse fell, this week and the four weeks before; without such workouts the card is not there.',
  ],
  since: [],
  de: {
    'How fast your pulse recovers, week by week': 'Wie schnell sich dein Puls erholt, Woche für Woche',
    'The week in review now shows how many beats your pulse fell in the first minute after the end of a workout, this week and over the four weeks before.': 'Der Wochenrückblick zeigt jetzt, um wie viele Schläge dein Puls in der ersten Minute nach dem Ende eines Trainings fiel, diese Woche und in den vier Wochen davor.',
    'A small card «Recovery after one minute» in the week in review names the mean fall of the pulse after the end of your workouts, next to the four weeks before; it needs workouts of your watch whose pulse after the end was kept': 'Eine kleine Karte «Erholung nach einer Minute» im Wochenrückblick nennt den mittleren Abfall des Pulses nach dem Ende deiner Trainings, neben den vier Wochen davor; sie braucht Trainings deiner Uhr, deren Puls nach dem Ende behalten wurde',
    'Auswerten › Woche: the card «Recovery after one minute».': 'Auswerten › Woche: die Karte «Erholung nach einer Minute».',
    'Open a workout of your watch (Training › Aktivitäten) so its pulse after the end is kept, then open Auswerten › Woche.': 'Öffne ein Training deiner Uhr (Training › Aktivitäten), damit sein Puls nach dem Ende behalten wird, und öffne dann Auswerten › Woche.',
    'The card «Recovery after one minute» names the beats the pulse fell, this week and the four weeks before; without such workouts the card is not there.': 'Die Karte «Erholung nach einer Minute» nennt die Schläge, um die der Puls fiel, diese Woche und die vier Wochen davor; ohne solche Trainings fehlt die Karte.',
  },
};
