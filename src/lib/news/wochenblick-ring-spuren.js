// «Wochenring» und «Spuren-Karte» (Noah «jetzt D und E» 13.12.2026, Skizzen D und E, Thread «App aus einem Guss umsetzen»)
export default {
  title: 'Weekly review: your goals as a ring and the week in tracks',
  lead: 'The weekly review shows your goals of the week as one ring and the week side by side in tracks: moving, sleep, resting pulse and mood.',
  points: [
    { text: 'Under «More on it» your goals of the week stand as one ring, one segment per goal: full when reached, pale when started, empty when still open; a tap on a row lights its segment', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review, in «More on it», the card «Goals as a ring» (from two goals).' } },
    { text: 'A new card «The week in tracks» puts the days side by side: minutes moving, the night after, resting pulse and mood; a track without values stays out', go: { href: '#/auswerten/woche', where: 'Evaluate › Weekly review, in «More on it», above the week strip (once there is movement and at least two more values).' } },
  ],
  small: [],
  test: [
    'Open Evaluate › Weekly review and «More on it». With two or more goals the card «Goals as a ring» shows a segment per goal and «n of m» in the middle.',
    'Tap a row under the ring: its segment gets thicker and the middle shows that goal.',
    'Find the card «The week in tracks»: one column per day with bars for moving and sleep, a dot for the resting pulse and bars for mood.',
  ],
  since: [],
  ohneBild: 'The ring needs two goals in Active and the tracks need movement plus Fitbit or mood days; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Evaluate › Weekly review, in «More on it», the card «Goals as a ring» (from two goals).': 'Auswerten › Wochenblick, in «Mehr dazu», die Karte «Ziele im Ring» (ab zwei Zielen).',
    'Evaluate › Weekly review, in «More on it», above the week strip (once there is movement and at least two more values).': 'Auswerten › Wochenblick, in «Mehr dazu», über dem Wochenstreifen (sobald es Bewegung und mindestens zwei weitere Werte gibt).',
    'Weekly review: your goals as a ring and the week in tracks': 'Wochenblick: deine Ziele als Ring und die Woche in Spuren',
    'The weekly review shows your goals of the week as one ring and the week side by side in tracks: moving, sleep, resting pulse and mood.': 'Der Wochenblick zeigt deine Ziele der Woche als einen Ring und die Woche in Spuren nebeneinander: Bewegung, Schlaf, Ruhepuls und Stimmung.',
    'Under «More on it» your goals of the week stand as one ring, one segment per goal: full when reached, pale when started, empty when still open; a tap on a row lights its segment': 'Unter «Mehr dazu» stehen deine Ziele der Woche als ein Ring, ein Stück pro Ziel: voll, wenn erreicht, blass, wenn begonnen, leer, wenn noch offen; ein Tipp auf eine Zeile lässt ihr Stück leuchten',
    'A new card «The week in tracks» puts the days side by side: minutes moving, the night after, resting pulse and mood; a track without values stays out': 'Eine neue Karte «Die Woche in Spuren» stellt die Tage nebeneinander: Minuten Bewegung, die Nacht danach, Ruhepuls und Stimmung; eine Spur ohne Werte bleibt weg',
    'Open Evaluate › Weekly review and «More on it». With two or more goals the card «Goals as a ring» shows a segment per goal and «n of m» in the middle.': 'Öffne Auswerten › Wochenblick und «Mehr dazu». Mit zwei oder mehr Zielen zeigt die Karte «Ziele im Ring» ein Stück pro Ziel und «n von m» in der Mitte.',
    'Tap a row under the ring: its segment gets thicker and the middle shows that goal.': 'Tippe unter dem Ring auf eine Zeile: Ihr Stück wird dicker und die Mitte zeigt dieses Ziel.',
    'Find the card «The week in tracks»: one column per day with bars for moving and sleep, a dot for the resting pulse and bars for mood.': 'Suche die Karte «Die Woche in Spuren»: eine Spalte pro Tag mit Balken für Bewegung und Schlaf, einem Punkt für den Ruhepuls und Balken für die Stimmung.',
  },
};
