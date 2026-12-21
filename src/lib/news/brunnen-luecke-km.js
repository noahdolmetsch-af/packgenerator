// «Höhenprofil und Karte», zweiter Live-Test mit Noahs Daten (21.12.2026): La Gloria, 18 von 19 Stücken ohne Antwort, die Karte sagte «Nichts gefunden».
export default {
  title: 'Fountain search says how much of the route got no answer',
  lead: 'When the map servers answer only for part of a long tour, the card now says how many km are missing instead of «nothing found».',
  points: [
    { text: 'The line under the list names the km without an answer, for example «for 276 of 291 km», and says that the app asks again the next time you open the tour', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a long tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».', 'If the map servers are busy: the line under the list says for how many km of the route there was no answer, and «Search again» asks once more.'],
  since: [],
  de: {
    'Fountain search says how much of the route got no answer': 'Brunnen-Suche sagt, wie viel der Strecke ohne Antwort blieb',
    'When the map servers answer only for part of a long tour, the card now says how many km are missing instead of «nothing found».': 'Antworten die Kartendienste nur für einen Teil einer langen Tour, sagt die Karte jetzt, wie viele km fehlen, statt «Nichts gefunden».',
    'The line under the list names the km without an answer, for example «for 276 of 291 km», and says that the app asks again the next time you open the tour': 'Die Zeile unter der Liste nennt die km ohne Antwort, zum Beispiel «für 276 von 291 km», und sagt, dass die App beim nächsten Öffnen der Tour nochmals fragt.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a long tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».': 'Öffne eine lange Tour mit GPX-Route, Planen › Strecke, und tippe auf «Brunnen und Werkstätten suchen».',
    'If the map servers are busy: the line under the list says for how many km of the route there was no answer, and «Search again» asks once more.': 'Sind die Kartendienste ausgelastet: Die Zeile unter der Liste sagt, für wie viele km der Strecke keine Antwort kam, und «Nochmals suchen» fragt nochmals.',
  },
};
