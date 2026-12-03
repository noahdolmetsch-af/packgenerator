// «Fitbit-Einheiten mit Pulsverlauf» (Noah 01.12.2026 «ich war heute im gym. wo sehe ich detaillierte angaben zur einheit inkl. puls über die zeit», «a»)
export default {
  title: 'Your Fitbit workouts with the pulse over time',
  lead: 'A workout only your Fitbit recorded (a gym session, for example) now has its own page with the numbers and the heart rate over time.',
  points: [
    { text: 'Training › Activities lists the workouts of your watch too, marked «From your Fitbit watch»; a tap opens the page of the workout with length, calories, mean and highest heart rate, the time in the five zones and the heart rate over the time', go: { href: '#/flow/training?view=list', where: 'Shows in the list once your watch has recorded a workout that Strava does not have.', steps: [{ sel: '[data-from-watch][data-activity]' }] } },
    { text: 'The curve is fetched once and kept on this device, so it also shows offline; a workout that is on Strava as well stays one row, with a link to its Strava page', go: { href: '#/flow/training?view=list', where: 'Shows on the page of such a workout.', steps: [{ sel: '[data-from-watch][data-activity]' }] } },
    { text: 'Spinning and a ride without a distance from Health count for «Indoor-Velo» by themselves (a ride with a distance stays «Velo»), and a workout of the watch carries the name of your activity with the word of the watch small beside it', go: { href: '#/flow/training?view=list', where: 'Shows in the list, in «How was it?» and on the page of a workout of the watch.', steps: [{ sel: '[data-from-watch][data-activity]' }] } },
  ],
  small: [],
  ohneBild: 'the spot is a workout that only the watch recorded, and the picture machine has no watch data to show it',
  test: [
    'Open Training › Activities: a workout that only your watch has (not on Strava) stands in the list with «From your Fitbit watch».',
    'Tap it: the page shows the numbers, the time in the zones and the heart rate over the time. Open it a second time without a connection: the curve is still there.',
    'A ride of the watch without a distance stands as «Indoor-Velo», the word of the watch («Spinning» or «Radfahren») in the small line under it.',
  ],
  since: [],
  de: {
    'Shows in the list once your watch has recorded a workout that Strava does not have.': 'Steht in der Liste, sobald deine Uhr eine Einheit aufgezeichnet hat, die Strava nicht hat.',
    'Shows on the page of such a workout.': 'Steht auf der Seite einer solchen Einheit.',
    'Shows in the list, in «How was it?» and on the page of a workout of the watch.': 'Steht in der Liste, bei «Wie war\'s?» und auf der Seite einer Einheit der Uhr.',
    'Training › Activities lists the workouts of your watch too, marked «From your Fitbit watch»; a tap opens the page of the workout with length, calories, mean and highest heart rate, the time in the five zones and the heart rate over the time': 'Training › Aktivitäten zeigt auch die Einheiten deiner Uhr, mit «Von deiner Fitbit-Uhr»; ein Tipp öffnet die Seite der Einheit mit Dauer, Kalorien, mittlerem und höchstem Puls, der Zeit in den fünf Zonen und dem Puls über die Zeit',
    'The curve is fetched once and kept on this device, so it also shows offline; a workout that is on Strava as well stays one row, with a link to its Strava page': 'Die Kurve wird einmal geholt und auf diesem Gerät behalten, sie zeigt sich also auch ohne Netz; eine Einheit, die auch bei Strava liegt, bleibt eine Zeile, mit Link zu ihrer Strava-Seite',
    'Spinning and a ride without a distance from Health count for «Indoor-Velo» by themselves (a ride with a distance stays «Velo»), and a workout of the watch carries the name of your activity with the word of the watch small beside it': 'Spinning und eine Fahrt ohne Strecke aus Health zählen von selbst für «Indoor-Velo» (eine Fahrt mit Strecke bleibt «Velo»), und eine Einheit der Uhr trägt den Namen deiner Aktivität, das Wort der Uhr steht klein daneben',
    'A ride of the watch without a distance stands as «Indoor-Velo», the word of the watch («Spinning» or «Radfahren») in the small line under it.': 'Eine Fahrt der Uhr ohne Strecke steht als «Indoor-Velo», das Wort der Uhr («Spinning» oder «Radfahren») in der kleinen Zeile darunter.',
    'Your Fitbit workouts with the pulse over time': 'Deine Fitbit-Einheiten mit Pulsverlauf',
    'A workout only your Fitbit recorded (a gym session, for example) now has its own page with the numbers and the heart rate over time.': 'Eine Einheit, die nur dein Fitbit aufgezeichnet hat (zum Beispiel ein Gym-Training), hat jetzt eine eigene Seite mit den Zahlen und dem Puls über die Zeit.',
    'Open Training › Activities: a workout that only your watch has (not on Strava) stands in the list with «From your Fitbit watch».': 'Öffne Training › Aktivitäten: Eine Einheit, die nur deine Uhr hat (nicht bei Strava), steht in der Liste mit «Von deiner Fitbit-Uhr».',
    'Tap it: the page shows the numbers, the time in the zones and the heart rate over the time. Open it a second time without a connection: the curve is still there.': 'Tippe darauf: Die Seite zeigt die Zahlen, die Zeit in den Zonen und den Puls über die Zeit. Öffne sie ein zweites Mal ohne Netz: Die Kurve ist noch da.',
  },
};
