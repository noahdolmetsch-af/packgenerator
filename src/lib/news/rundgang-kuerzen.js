// «Kürzen bei Tour und Haken» (Noah 01.01.2027 «b», Thread «Laufband-Tempo erfassen, Aktivitäten kürzen», Rundgang): Kürzen-Fenster von der Tour und vom Haken aus
export default {
  title: 'Shorten from a tour and from a tick',
  lead: 'Forgot to stop the timer? The tour and the tick now lead to the window that shortens an activity, for Strava and for the watch.',
  points: [
    { text: 'On the page of a tour, the menu «…» has «Shorten …»: the window of the activity opens at once', go: { href: '#/trips/rides', where: 'Trips › Strava rides › a tour of one Strava activity › «…» › «Shorten …».' } },
    { text: 'On the page of a tick (Geschafft) the link «Forgot to stop the timer? Shorten …» opens the same window, for ticks of Strava and of the watch', go: { href: '#/flow/alle', where: 'Training › Activities › a tick › «Forgot to stop the timer? Shorten …».' } },
    { text: 'A time you corrected by hand on the tour gives way to the cut; «Use the whole recording» brings it back', go: { href: '#/trips/rides', where: 'Trips › Strava rides › a tour › «…» › «Correct values».' } },
  ],
  small: [],
  test: [
    'Open a tour of one Strava activity and tap «…» › «Shorten …».',
    'Set the end earlier and save: the tour shows the shorter time.',
    'Tap «Use the whole recording»: the time is as before.',
  ],
  since: [],
  ohneBild: 'The pictures of the pull request show the menu, the link and the window.',
  de: {
    'Shorten from a tour and from a tick': 'Kürzen von der Tour und vom Haken aus',
    'Forgot to stop the timer? The tour and the tick now lead to the window that shortens an activity, for Strava and for the watch.': 'Timer nicht angehalten? Die Tour und der Haken führen jetzt zum Fenster, das eine Aktivität kürzt, für Strava und für die Uhr.',
    'On the page of a tour, the menu «…» has «Shorten …»: the window of the activity opens at once': 'Auf der Seite einer Tour hat das Menü «…» den Eintrag «Kürzen …»: Das Fenster der Aktivität öffnet sich sofort',
    'Trips › Strava rides › a tour of one Strava activity › «…» › «Shorten …».': 'Touren › Strava-Fahrten › eine Tour aus einer Strava-Aktivität › «…» › «Kürzen …».',
    'On the page of a tick (Geschafft) the link «Forgot to stop the timer? Shorten …» opens the same window, for ticks of Strava and of the watch': 'Auf der Seite eines Hakens (Geschafft) öffnet der Link «Timer nicht angehalten? Kürzen …» dasselbe Fenster, für Haken von Strava und von der Uhr',
    'Training › Activities › a tick › «Forgot to stop the timer? Shorten …».': 'Training › Aktivitäten › ein Haken › «Timer nicht angehalten? Kürzen …».',
    'A time you corrected by hand on the tour gives way to the cut; «Use the whole recording» brings it back': 'Eine Zeit, die du auf der Tour von Hand korrigiert hast, weicht dem Kürzen; «Ganze Aufzeichnung zählen» bringt sie zurück',
    'Trips › Strava rides › a tour › «…» › «Correct values».': 'Touren › Strava-Fahrten › eine Tour › «…» › «Werte korrigieren».',
    'Open a tour of one Strava activity and tap «…» › «Shorten …».': 'Öffne eine Tour aus einer Strava-Aktivität und tipp auf «…» › «Kürzen …».',
    'Set the end earlier and save: the tour shows the shorter time.': 'Setz das Ende früher und speichere: Die Tour zeigt die kürzere Zeit.',
    'Tap «Use the whole recording»: the time is as before.': 'Tipp auf «Ganze Aufzeichnung zählen»: Die Zeit ist wie vorher.',
  },
};
