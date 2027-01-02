// «Uhr-Training kürzen» (Noah 01.01.2027 «1c 2a 3c und d 4a», Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 1): Aktivität vergessen anzuhalten
export default {
  title: 'Shorten a workout of the watch',
  lead: 'Forgot to stop the watch? Shorten the workout to the part that really was the workout; the heart rate, the tick and the numbers follow.',
  points: [
    { text: 'On the page of a workout of the watch «Shorten …» opens a window: drag the ends on the heart rate curve or type the minutes, at the start and at the end', go: { href: '#/flow/alle', where: 'Training › Activities › a workout of the watch › «Shorten …».' } },
    { text: 'When the heart rate falls and stays low to the end, the page suggests the minute to end at; one tap shortens, «No, thanks» stops asking', go: { href: '#/flow/alle', where: 'Training › Activities › a workout of the watch › below the heart rate curve.' } },
    { text: 'Heart rate, time, the tick of the day and the week follow; calories, steps and distance are cut by the share of time and marked «ca.»; «Undo» and «Use the whole recording» take it back', go: { href: '#/flow/alle', where: 'Training › Activities › a workout of the watch.' } },
  ],
  small: [],
  test: [
    'Open a workout of the watch on Training › Activities and tap «Shorten …».',
    'Set the end earlier: the time, the heart rate of the part and the tiles change, calories, steps and distance read «ca.».',
    'Tap «Use the whole recording»: everything is as the watch wrote it.',
  ],
  since: [],
  ohneBild: 'The pictures of the pull request show the new window and the page.',
  de: {
    'Shorten a workout of the watch': 'Ein Training der Uhr kürzen',
    'Forgot to stop the watch? Shorten the workout to the part that really was the workout; the heart rate, the tick and the numbers follow.': 'Uhr nicht angehalten? Kürze das Training auf den Teil, der wirklich das Training war; Puls, Haken und Zahlen ziehen mit.',
    'On the page of a workout of the watch «Shorten …» opens a window: drag the ends on the heart rate curve or type the minutes, at the start and at the end': 'Auf der Seite eines Uhr-Trainings öffnet «Kürzen …» ein Fenster: Zieh die Enden auf der Pulskurve oder tipp die Minuten ein, am Anfang und am Ende',
    'Training › Activities › a workout of the watch › «Shorten …».': 'Training › Aktivitäten › ein Training der Uhr › «Kürzen …».',
    'When the heart rate falls and stays low to the end, the page suggests the minute to end at; one tap shortens, «No, thanks» stops asking': 'Fällt der Puls und bleibt bis zum Ende tief, schlägt die Seite die Minute fürs Ende vor; ein Tipp kürzt, «Nein danke» fragt nicht mehr',
    'Training › Activities › a workout of the watch › below the heart rate curve.': 'Training › Aktivitäten › ein Training der Uhr › unter der Pulskurve.',
    'Heart rate, time, the tick of the day and the week follow; calories, steps and distance are cut by the share of time and marked «ca.»; «Undo» and «Use the whole recording» take it back': 'Puls, Zeit, der Haken des Tages und die Woche ziehen mit; Kalorien, Schritte und Strecke werden nach dem Zeitanteil gekürzt und mit «ca.» markiert; «Rückgängig» und «Ganze Aufzeichnung zählen» nehmen es zurück',
    'Training › Activities › a workout of the watch.': 'Training › Aktivitäten › ein Training der Uhr.',
    'Open a workout of the watch on Training › Activities and tap «Shorten …».': 'Öffne unter Training › Aktivitäten ein Training der Uhr und tipp auf «Kürzen …».',
    'Set the end earlier: the time, the heart rate of the part and the tiles change, calories, steps and distance read «ca.».': 'Setz das Ende früher: Zeit, Puls des Teils und die Kacheln ändern sich, Kalorien, Schritte und Strecke zeigen «ca.».',
    'Tap «Use the whole recording»: everything is as the watch wrote it.': 'Tipp auf «Ganze Aufzeichnung zählen»: Alles ist wieder so, wie die Uhr es geschrieben hat.',
  },
};
