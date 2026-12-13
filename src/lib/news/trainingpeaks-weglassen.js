// «TrainingPeaks jede Woche auswählen», Teil 1b (Noah «1-5a» 13.12.2026, Thread «Trainingswoche jede Woche leicht anpassen»)
export default {
  title: 'Replace or leave out a TrainingPeaks workout',
  lead: 'In the window of an offered workout you can now swap it for one of your own sports or leave it out for this week, with a reason.',
  points: [
    { text: 'Tap an offered workout in «Plan the week»: under day, time and minutes you find «Replace with another sport» (your most frequent sports). One tap puts that sport on the day and the workout is gone from the offers; Undo brings it back', go: { href: '#/week/plan', where: 'Plan the week, block «From TrainingPeaks», tap a workout.' } },
    { text: '«Leave out this week, because …» (sick, no time, not in the mood, did something else) takes the workout out of the offers. The reason is kept, so the app learns what you let go', go: { href: '#/week/plan', where: 'Plan the week, block «From TrainingPeaks», tap a workout.' } },
  ],
  small: [],
  test: [
    'Open Plan the week; in the block «From TrainingPeaks» tap a workout.',
    'Tap a sport under «Replace with another sport»: it stands on that day, the workout is gone from the block. Undo brings it back.',
    'Tap another workout and choose a reason under «Leave out this week, because …»: it leaves the block and does not come back.',
  ],
  since: [],
  de: {
    'Replace or leave out a TrainingPeaks workout': 'Eine TrainingPeaks-Einheit ersetzen oder weglassen',
    'In the window of an offered workout you can now swap it for one of your own sports or leave it out for this week, with a reason.': 'Im Fenster einer angebotenen Einheit kannst du sie jetzt gegen eine deiner Sportarten tauschen oder für diese Woche weglassen, mit Grund.',
    'Tap an offered workout in «Plan the week»: under day, time and minutes you find «Replace with another sport» (your most frequent sports). One tap puts that sport on the day and the workout is gone from the offers; Undo brings it back': 'Tippe in «Woche planen» eine angebotene Einheit an: Unter Tag, Zeit und Minuten findest du «Durch eine andere Sportart ersetzen» (deine häufigsten Sportarten). Ein Tipp legt diese Sportart auf den Tag, die Einheit ist aus dem Angebot weg; Rückgängig holt sie zurück.',
    'Plan the week, block «From TrainingPeaks», tap a workout.': 'Woche planen, Block «Aus TrainingPeaks», eine Einheit antippen.',
    '«Leave out this week, because …» (sick, no time, not in the mood, did something else) takes the workout out of the offers. The reason is kept, so the app learns what you let go': '«Diese Woche weglassen, weil …» (krank, keine Zeit, keine Lust, anderes gemacht) nimmt die Einheit aus dem Angebot. Der Grund wird gemerkt, so lernt die App, was du ausfallen lässt.',
    'Open Plan the week; in the block «From TrainingPeaks» tap a workout.': 'Öffne Woche planen; tippe im Block «Aus TrainingPeaks» eine Einheit an.',
    'Tap a sport under «Replace with another sport»: it stands on that day, the workout is gone from the block. Undo brings it back.': 'Tippe unter «Durch eine andere Sportart ersetzen» eine Sportart an: Sie steht auf dem Tag, die Einheit ist aus dem Block weg. Rückgängig holt sie zurück.',
    'Tap another workout and choose a reason under «Leave out this week, because …»: it leaves the block and does not come back.': 'Tippe eine andere Einheit an und wähle unter «Diese Woche weglassen, weil …» einen Grund: Sie verlässt den Block und kommt nicht wieder.',
  },
};
