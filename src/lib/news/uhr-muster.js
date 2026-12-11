// «Muster lernen» bei Uhr-Trainings (Noah 07.12.2026, Auswahl 4.2)
export default {
  title: 'The app learns which sport your unnamed watch workouts usually are',
  lead: 'When your watch only says «Sport», the app now suggests the sport you counted at that weekday and time before, and says so in one line.',
  points: [
    { text: 'A «Sport» or «Aerobic workout» of the watch that matches at least 2 earlier ones (same weekday, start within 90 minutes, similar length) is suggested for the sport you counted most for them, with the line «As usual at this time»; nothing is counted by itself', go: { href: '#/flow', where: 'Activities › Count? › View one by one.' } },
  ],
  small: [],
  test: [
    'Count two or three «Sport» workouts of your watch for the same sport on the same weekday around the same time (Activities › Count? › View one by one).',
    'When the next such workout shows up there, it stands under that sport with the line «As usual at this time: … times for …»; «Count it» counts it for that sport, «Other sport» still lets you choose.',
  ],
  since: [],
  de: {
    'The app learns which sport your unnamed watch workouts usually are': 'Die App lernt, welche Sportart deine unbenannten Uhr-Trainings meistens sind',
    'When your watch only says «Sport», the app now suggests the sport you counted at that weekday and time before, and says so in one line.': 'Wenn deine Uhr nur «Sport» sagt, schlägt die App jetzt die Sportart vor, die du zu diesem Wochentag und dieser Zeit schon gezählt hast, und sagt es in einer Zeile.',
    'A «Sport» or «Aerobic workout» of the watch that matches at least 2 earlier ones (same weekday, start within 90 minutes, similar length) is suggested for the sport you counted most for them, with the line «As usual at this time»; nothing is counted by itself': 'Ein «Sport» oder «Aerobic Workout» der Uhr, das zu mindestens 2 früheren passt (gleicher Wochentag, Beginn innerhalb von 90 Minuten, ähnliche Dauer), wird für die Sportart vorgeschlagen, die du dafür am häufigsten gezählt hast, mit der Zeile «Wie meistens um diese Zeit»; nichts wird von selbst gezählt',
    'Activities › Count? › View one by one.': 'Aktiv › Zählen? › Einzeln ansehen.',
    'Count two or three «Sport» workouts of your watch for the same sport on the same weekday around the same time (Activities › Count? › View one by one).': 'Zähle zwei oder drei «Sport»-Trainings deiner Uhr für dieselbe Sportart am selben Wochentag um etwa dieselbe Zeit (Aktiv › Zählen? › Einzeln ansehen).',
    'When the next such workout shows up there, it stands under that sport with the line «As usual at this time: … times for …»; «Count it» counts it for that sport, «Other sport» still lets you choose.': 'Wenn dort das nächste solche Training auftaucht, steht es unter dieser Sportart mit der Zeile «Wie meistens um diese Zeit: … Mal für …»; «Zählen» zählt es für diese Sportart, «Andere Sportart» lässt dich weiter wählen.',
  },
};
