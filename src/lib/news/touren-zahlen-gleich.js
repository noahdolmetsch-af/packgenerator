// «Tourenzahlen gleich» (Noah «a» 14.12.2026 zu «Touren neu ordnen», «ja» 20.12.2026 nach dem Zahlen-Abgleich; Thread «Gesamtklicktest mit meinen Daten»)
export default {
  title: 'Trip numbers agree',
  lead: 'Rides, Review and Past trips count the same trips, and the lines say what they count.',
  points: [
    {
      text: 'Trips › «n trips ridden in 12 months» now counts trips like the Review and the table do (uploaded rides without a trip no longer add to it)',
      go: { href: '#/trips', where: 'Trips: the line under the title, for example «6 planned · 23 trips ridden in 12 months».' },
    },
    {
      text: 'Review, Past trips, Logbook and Trips leave out the two made-up example trips as soon as you have a real trip, so none of them counts them',
      go: { href: '#/review', where: 'Review: the line under the title says «23 trips ridden in 12 months · 6 uploaded rides».' },
    },
    {
      text: 'Data sources and the tiles on Evaluate say what they count: «50 tours in total, including planned», «packed without a debrief»',
      go: { href: '#/auswerten/quellen', where: 'Evaluate › Data sources: the line of «Trips and debriefs».' },
    },
  ],
  small: [],
  test: [
    'Open Trips and Review one after the other: «trips ridden in 12 months» shows the same number on both.',
    'Open Past trips: its line says the same number again, followed by «without a debrief».',
    'Open Evaluate › Data sources: the line of the trips says «in total, including planned».',
  ],
  since: [],
  de: {
    'Trip numbers agree': 'Tourenzahlen gleich',
    'Rides, Review and Past trips count the same trips, and the lines say what they count.': 'Touren, Rückblick und Vergangene Touren zählen dieselben Touren, und die Zeilen sagen, was sie zählen.',
    'Trips › «n trips ridden in 12 months» now counts trips like the Review and the table do (uploaded rides without a trip no longer add to it)': 'Touren › «n Touren gefahren in 12 Monaten» zählt jetzt Touren wie der Rückblick und die Tabelle (hochgeladene Fahrten ohne Tour zählen nicht mehr mit)',
    'Trips: the line under the title, for example «6 planned · 23 trips ridden in 12 months».': 'Touren: die Zeile unter dem Titel, zum Beispiel «6 geplant · 23 Touren gefahren in 12 Monaten».',
    'Review, Past trips, Logbook and Trips leave out the two made-up example trips as soon as you have a real trip, so none of them counts them': 'Rückblick, Vergangene Touren, Tourenbuch und Touren lassen die zwei Beispiel-Touren weg, sobald du eine echte Tour hast, so zählt keine Seite sie mit',
    'Review: the line under the title says «23 trips ridden in 12 months · 6 uploaded rides».': 'Rückblick: Die Zeile unter dem Titel sagt «23 Touren gefahren in 12 Monaten · 6 hochgeladene Fahrten».',
    'Data sources and the tiles on Evaluate say what they count: «50 tours in total, including planned», «packed without a debrief»': 'Datenquellen und die Kacheln auf Auswerten sagen, was sie zählen: «50 Touren insgesamt, auch geplante», «gepackte ohne Rückblick»',
    'Evaluate › Data sources: the line of «Trips and debriefs».': 'Auswerten › Datenquellen: die Zeile von «Touren und Rückblicke».',
    'Open Trips and Review one after the other: «trips ridden in 12 months» shows the same number on both.': 'Touren und Rückblick nacheinander öffnen: «Touren gefahren in 12 Monaten» zeigt auf beiden dieselbe Zahl.',
    'Open Past trips: its line says the same number again, followed by «without a debrief».': 'Vergangene Touren öffnen: Die Zeile nennt dieselbe Zahl, danach «ohne Rückblick».',
    'Open Evaluate › Data sources: the line of the trips says «in total, including planned».': 'Auswerten › Datenquellen öffnen: Die Zeile der Touren sagt «insgesamt, auch geplante».',
  },
};
