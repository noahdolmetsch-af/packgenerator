// Ruhiger Hinweis «Mit Brustgurt?» (Noah 08.12.2026 «1a 2a 3a 4a», Schritt E, Thread «Fitbit-Einheiten mit Puls»)
export default {
  title: 'A quiet note when a ride has only the watch pulse',
  lead: 'When an outdoor ride is known only from your watch, the page of the workout says in one small line that the next ride can have the strap pulse of the bike computer.',
  points: [
    { text: 'On the page of a watch ride that is not on Strava a small line says «With a chest strap? Start the Edge next time.»; rides the bike computer recorded show none', go: { href: '#/flow/training?view=list', where: 'Training › Aktivitäten: open a ride of your watch.' } },
  ],
  small: [],
  test: [
    'Open a ride that only your watch recorded (it is not on Strava): under the numbers stands one small line about the strap and the Edge.',
    'Open a ride that is on Strava or a workout like gym: no such line.',
  ],
  since: [],
  de: {
    'A quiet note when a ride has only the watch pulse': 'Ein ruhiger Hinweis, wenn eine Fahrt nur den Puls der Uhr hat',
    'When an outdoor ride is known only from your watch, the page of the workout says in one small line that the next ride can have the strap pulse of the bike computer.': 'Wenn eine Fahrt draussen nur von deiner Uhr bekannt ist, sagt die Seite des Trainings in einer kleinen Zeile, dass die nächste Fahrt den Brustgurt-Puls des Velocomputers haben kann.',
    'On the page of a watch ride that is not on Strava a small line says «With a chest strap? Start the Edge next time.»; rides the bike computer recorded show none': 'Auf der Seite einer Uhr-Fahrt, die nicht auf Strava ist, steht eine kleine Zeile «Mit Brustgurt? Starte das nächste Mal den Edge.»; Fahrten, die der Velocomputer aufgezeichnet hat, zeigen keine',
    'Training › Aktivitäten: open a ride of your watch.': 'Training › Aktivitäten: eine Fahrt der Uhr öffnen.',
    'Open a ride that only your watch recorded (it is not on Strava): under the numbers stands one small line about the strap and the Edge.': 'Öffne eine Fahrt, die nur deine Uhr aufgezeichnet hat (sie ist nicht auf Strava): Unter den Zahlen steht eine kleine Zeile zu Brustgurt und Edge.',
    'Open a ride that is on Strava or a workout like gym: no such line.': 'Öffne eine Fahrt, die auf Strava ist, oder ein Training wie Gym: keine solche Zeile.',
  },
};
