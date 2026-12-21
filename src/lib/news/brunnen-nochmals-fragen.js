// «Höhenprofil und Karte», dritter Live-Test mit Noahs Daten (21.12.2026): die Zeile versprach «fragt beim nächsten Öffnen nochmals», die App tat es aber erst nach einem Tipp.
export default {
  title: 'Fountain search asks again by itself',
  lead: 'When the map servers did not answer for part of a tour, the app now asks again by itself the next time you open the tour.',
  points: [
    { text: 'Open the tour again later: the fountain search asks the km without an answer again without a tap, at most every ten minutes', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a long tour with a GPX route whose fountain list says «for … of … km the map service did not answer».', 'Open the tour again after ten minutes: the list asks again by itself and fills up when the servers answer.'],
  since: [],
  de: {
    'Fountain search asks again by itself': 'Brunnen-Suche fragt selbst nochmals',
    'When the map servers did not answer for part of a tour, the app now asks again by itself the next time you open the tour.': 'Haben die Kartendienste für einen Teil einer Tour nicht geantwortet, fragt die App jetzt beim nächsten Öffnen der Tour selbst nochmals.',
    'Open the tour again later: the fountain search asks the km without an answer again without a tap, at most every ten minutes': 'Öffnest du die Tour später wieder, fragt die Brunnen-Suche die km ohne Antwort ohne Tipp nochmals, höchstens alle zehn Minuten.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a long tour with a GPX route whose fountain list says «for … of … km the map service did not answer».': 'Öffne eine lange Tour mit GPX-Route, bei der die Brunnen-Liste «Für … von … km hat der Kartendienst nicht geantwortet» zeigt.',
    'Open the tour again after ten minutes: the list asks again by itself and fills up when the servers answer.': 'Öffne die Tour nach zehn Minuten wieder: Die Liste fragt selbst nochmals und füllt sich, sobald die Dienste antworten.',
  },
};
