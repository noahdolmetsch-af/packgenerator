// «Zwei Tourenzahlen» (Noah «ja» 28.12.2026 zum Zahlen-Abgleich; Thread «Gesamtklicktest mit meinen Daten»)
export default {
  title: 'Two more trip numbers fit',
  lead: 'Trips › «My trips» and the trip list in Analyse count the same trips as the rest of the app.',
  points: [
    {
      text: 'Trips (phone): «My trips» says «24 trips · 2 uploaded rides» instead of counting the uploaded rides as trips',
      go: { href: '#/trips', where: 'Trips (phone): the row «My trips» under «Search and filter».' },
    },
    {
      text: 'Analyse: «Trips in this range» leaves out archived, test and made-up example trips, and the button says «Show all 9 trips in this range»',
      go: { href: '#/auswerten/analyse/rhr', where: 'Evaluate › Analyse › Resting pulse: the list «Trips in this range».' },
    },
  ],
  small: [],
  test: [
    'On the phone open Trips: the row «My trips» names the trips and the uploaded rides apart.',
    'Open Evaluate › Analyse › any value with trips: the list ends with «Show all n trips in this range».',
  ],
  since: [],
  de: {
    'Two more trip numbers fit': 'Zwei weitere Tourenzahlen stimmen',
    'Trips › «My trips» and the trip list in Analyse count the same trips as the rest of the app.': 'Touren › «Meine Touren» und die Tourenliste in der Analyse zählen dieselben Touren wie der Rest der App.',
    'Trips (phone): «My trips» says «24 trips · 2 uploaded rides» instead of counting the uploaded rides as trips': 'Touren (Handy): «Meine Touren» sagt «24 Touren · 2 hochgeladene Fahrten», statt die hochgeladenen Fahrten als Touren zu zählen',
    'Trips (phone): the row «My trips» under «Search and filter».': 'Touren (Handy): die Zeile «Meine Touren» unter «Suchen und filtern».',
    'Analyse: «Trips in this range» leaves out archived, test and made-up example trips, and the button says «Show all 9 trips in this range»': 'Analyse: «Touren in diesem Zeitraum» lässt archivierte, Test- und Beispiel-Touren weg, und der Knopf sagt «Alle 9 Touren in diesem Zeitraum zeigen»',
    'Evaluate › Analyse › Resting pulse: the list «Trips in this range».': 'Auswerten › Analyse › Ruhepuls: die Liste «Touren in diesem Zeitraum».',
    'On the phone open Trips: the row «My trips» names the trips and the uploaded rides apart.': 'Am Handy Touren öffnen: Die Zeile «Meine Touren» nennt Touren und hochgeladene Fahrten getrennt.',
    'Open Evaluate › Analyse › any value with trips: the list ends with «Show all n trips in this range».': 'Auswerten › Analyse › einen Wert mit Touren öffnen: Die Liste endet mit «Alle n Touren in diesem Zeitraum zeigen».',
  },
};
