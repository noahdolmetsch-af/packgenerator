// «Strava-Aktivität kürzen» (Noah 01.01.2027 «1c 2a 3c und d 4a», Thread «Laufband-Tempo erfassen und Aktivitäten kürzen», Schritt 4): Timer vergessen anzuhalten
export default {
  title: 'Shorten an activity of Strava',
  lead: 'Forgot to stop the timer? Shorten an activity of Strava to the part that really was the activity; the heart rate, the tick and the numbers follow.',
  points: [
    { text: 'On the page of an activity «Shorten …» opens the window you know from the watch: drag the ends on the heart rate curve or type the minutes', go: { href: '#/flow/alle', where: 'Training › Activities › an activity of Strava › «Shorten …».' } },
    { text: 'For a run or workout whose heart rate falls and stays low to the end, the page suggests the minute to end at; one tap shortens, «No, thanks» stops asking', go: { href: '#/flow/alle', where: 'Training › Activities › a run of Strava › below the heart rate curve.' } },
    { text: 'Time, heart rate and zones follow; distance, climbing and energy are cut by the share of time and marked «ca.»; a new fetch from Strava keeps the cut; «Undo» and «Use the whole recording» take it back', go: { href: '#/flow/alle', where: 'Training › Activities › an activity of Strava.' } },
  ],
  small: [],
  test: [
    'Open an activity of Strava on Training › Activities and tap «Shorten …».',
    'Set the end earlier: the time, the heart rate of the part and the tiles change, distance, climbing and energy read «ca.».',
    'Tap «Use the whole recording»: everything is as Strava wrote it.',
  ],
  since: [],
  ohneBild: 'The pictures of the pull request show the new window and the page.',
  de: {
    'Shorten an activity of Strava': 'Eine Strava-Aktivität kürzen',
    'Forgot to stop the timer? Shorten an activity of Strava to the part that really was the activity; the heart rate, the tick and the numbers follow.': 'Timer nicht angehalten? Kürze eine Strava-Aktivität auf den Teil, der wirklich die Aktivität war; Puls, Haken und Zahlen ziehen mit.',
    'On the page of an activity «Shorten …» opens the window you know from the watch: drag the ends on the heart rate curve or type the minutes': 'Auf der Seite einer Aktivität öffnet «Kürzen …» das Fenster, das du von der Uhr kennst: Zieh die Enden auf der Pulskurve oder tipp die Minuten ein',
    'Training › Activities › an activity of Strava › «Shorten …».': 'Training › Aktivitäten › eine Strava-Aktivität › «Kürzen …».',
    'For a run or workout whose heart rate falls and stays low to the end, the page suggests the minute to end at; one tap shortens, «No, thanks» stops asking': 'Bei einem Lauf oder Training, dessen Puls fällt und bis zum Ende tief bleibt, schlägt die Seite die Minute fürs Ende vor; ein Tipp kürzt, «Nein danke» fragt nicht mehr',
    'Training › Activities › a run of Strava › below the heart rate curve.': 'Training › Aktivitäten › ein Lauf von Strava › unter der Pulskurve.',
    'Time, heart rate and zones follow; distance, climbing and energy are cut by the share of time and marked «ca.»; a new fetch from Strava keeps the cut; «Undo» and «Use the whole recording» take it back': 'Zeit, Puls und Zonen ziehen mit; Strecke, Höhenmeter und Energie werden nach dem Zeitanteil gekürzt und mit «ca.» markiert; ein neuer Abruf von Strava behält das Kürzen; «Rückgängig» und «Ganze Aufzeichnung zählen» nehmen es zurück',
    'Training › Activities › an activity of Strava.': 'Training › Aktivitäten › eine Strava-Aktivität.',
    'Open an activity of Strava on Training › Activities and tap «Shorten …».': 'Öffne unter Training › Aktivitäten eine Strava-Aktivität und tipp auf «Kürzen …».',
    'Set the end earlier: the time, the heart rate of the part and the tiles change, distance, climbing and energy read «ca.».': 'Setz das Ende früher: Zeit, Puls des Teils und die Kacheln ändern sich, Strecke, Höhenmeter und Energie zeigen «ca.».',
    'Tap «Use the whole recording»: everything is as Strava wrote it.': 'Tipp auf «Ganze Aufzeichnung zählen»: Alles ist wieder so, wie Strava es geschrieben hat.',
  },
};
