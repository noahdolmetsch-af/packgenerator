// «Puls von der Fitbit» (Noah 07.12.2026 «ja»): a ride without its own pulse (Zwift without a chest strap) shows the pulse the Fitbit recorded
export default {
  title: 'Heart rate from your Fitbit on the ride',
  lead: 'A ride without its own heart rate now shows the heart rate of your Fitbit when the watch recorded the same session.',
  points: [{ text: 'On the page of the ride: Ø and max heart rate, the time in the zones and the heart rate over time from the Fitbit', go: { href: '#/flow/training?view=list', where: 'Training › Activities, a ride without a chest strap that the Fitbit recorded too (for example in Zwift).' } }],
  small: [{ box: 'fixed', go: null, text: 'Without heart rate the load says «Relative Effort (Strava)», no longer «from the heart rate»' }],
  test: [
    'Ride in Zwift without a chest strap and record the same session on the Fitbit (for example as Spinning).',
    'Open Training › Activities and tap the ride: the values show «Ø / max heart rate (Fitbit)», the zones and the curve follow with «Heart rate from your Fitbit».',
    '«Open the workout of the watch» opens the same session of the watch.',
  ],
  since: [],
  ohneBild: 'The new values only appear for a ride without heart rate that the watch recorded too; the example data has no such pair.',
  de: {
    'Heart rate from your Fitbit on the ride': 'Puls von deiner Fitbit auf der Fahrt',
    'A ride without its own heart rate now shows the heart rate of your Fitbit when the watch recorded the same session.': 'Eine Fahrt ohne eigenen Puls zeigt jetzt den Puls deiner Fitbit, wenn die Uhr dieselbe Einheit aufgezeichnet hat.',
    'On the page of the ride: Ø and max heart rate, the time in the zones and the heart rate over time from the Fitbit': 'Auf der Seite der Fahrt: Ø und max Puls, die Zeit in den Pulszonen und der Pulsverlauf von der Fitbit',
    'Training › Activities, a ride without a chest strap that the Fitbit recorded too (for example in Zwift).': 'Training › Aktivitäten, eine Fahrt ohne Pulsgurt, die auch die Fitbit aufgezeichnet hat (zum Beispiel in Zwift).',
    'Without heart rate the load says «Relative Effort (Strava)», no longer «from the heart rate»': 'Ohne Puls heisst die Belastung «Relative Effort (Strava)», nicht mehr «aus dem Puls»',
    'Ride in Zwift without a chest strap and record the same session on the Fitbit (for example as Spinning).': 'Fahr in Zwift ohne Pulsgurt und zeichne dieselbe Einheit auf der Fitbit auf (zum Beispiel als Spinning).',
    'Open Training › Activities and tap the ride: the values show «Ø / max heart rate (Fitbit)», the zones and the curve follow with «Heart rate from your Fitbit».': 'Öffne Training › Aktivitäten und tippe auf die Fahrt: Bei den Werten steht «Ø / max Puls (Fitbit)», darunter die Zonen und der Verlauf mit «Puls von deiner Fitbit».',
    '«Open the workout of the watch» opens the same session of the watch.': '«Einheit der Uhr öffnen» öffnet dieselbe Einheit der Uhr.',
  },
};
