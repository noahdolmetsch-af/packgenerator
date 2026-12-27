// «Tourenjahr gleich» (Zahlen-Abgleich 27.12.2026, Thread «Gesamtklicktest mit meinen Daten»; Fortsetzung von «Tourenzahlen gleich»)
export default {
  title: 'Trip year counts the same trips',
  lead: 'Your trip year, the year row, the Logbook story and the data sources leave out the two made-up example trips, like Trips and Review.',
  points: [
    {
      text: 'Evaluate › Year: «Your trip year» counted the two made-up example trips (20 trips instead of 18 on Trips and Review); now every page shows the same number',
      go: { href: '#/auswerten/sportjahr', where: 'Evaluate › Year: the number under «Your trip year».' },
    },
    {
      text: 'The data sources, the year row and the learned and chronicle pages count the same trips as well',
      go: { href: '#/auswerten/quellen', where: 'Evaluate › Data sources: the line of «Trips and debriefs».' },
    },
  ],
  small: [],
  test: [
    'Open Trips: the line under the title says «n trips ridden in 12 months».',
    'Open Evaluate › Year: «Your trip year» shows the same number of trips (when all your trips are from this year).',
  ],
  since: [],
  de: {
    'Trip year counts the same trips': 'Das Tourenjahr zählt dieselben Touren',
    'Your trip year, the year row, the Logbook story and the data sources leave out the two made-up example trips, like Trips and Review.': 'Dein Tourenjahr, die Jahreszeile, die Geschichte im Tourenbuch und die Datenquellen lassen die zwei Beispiel-Touren weg, wie Touren und Rückblick.',
    'Evaluate › Year: «Your trip year» counted the two made-up example trips (20 trips instead of 18 on Trips and Review); now every page shows the same number': 'Auswerten › Jahr: «Dein Tourenjahr» zählte die zwei Beispiel-Touren mit (20 Touren statt 18 auf Touren und Rückblick); jetzt zeigt jede Seite dieselbe Zahl',
    'Evaluate › Year: the number under «Your trip year».': 'Auswerten › Jahr: die Zahl unter «Dein Tourenjahr».',
    'The data sources, the year row and the learned and chronicle pages count the same trips as well': 'Die Datenquellen, die Jahreszeile und die Seiten «Gelernt» und «Chronik» zählen dieselben Touren',
    'Evaluate › Data sources: the line of «Trips and debriefs».': 'Auswerten › Datenquellen: die Zeile von «Touren und Rückblicke».',
    'Open Trips: the line under the title says «n trips ridden in 12 months».': 'Touren öffnen: unter dem Titel steht «n Touren gefahren in 12 Monaten».',
    'Open Evaluate › Year: «Your trip year» shows the same number of trips (when all your trips are from this year).': 'Auswerten › Jahr öffnen: «Dein Tourenjahr» zeigt dieselbe Zahl Touren (wenn alle deine Touren aus diesem Jahr sind).',
  },
};
