// «Höhenprofil und Karte», Live-Test 28.12.2026 (Noah «nochmals testen»): zwei Kartendienste sperrten die Adresse für 17 Stunden, weil sie nach «ausgelastet» sofort wieder gefragt wurden.
export default {
  title: 'The app asks the map services more politely',
  lead: 'Searches along the route (fountains, places to eat and more) no longer ask a map service again that asked to wait, so the app is not blocked for hours.',
  points: [
    { text: 'A map service that asks to wait (for example «wait 10 seconds» or «blocked for 17 hours») is left alone for that time, also after a reload', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
    { text: 'On a long tour the fountain search stops after two pieces in a row where every service was busy, and asks the rest when you open the tour again', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
    { text: 'When every service asked to wait, the card says until when instead of «try again in a minute»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a long tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».', 'If the services are busy: the line says for how many km there was no answer; open the tour again later and the list fills up.'],
  since: [],
  de: {
    'The app asks the map services more politely': 'Die App fragt die Kartendienste höflicher',
    'Searches along the route (fountains, places to eat and more) no longer ask a map service again that asked to wait, so the app is not blocked for hours.': 'Suchen entlang der Strecke (Brunnen, Einkehr und mehr) fragen einen Kartendienst, der um Geduld gebeten hat, nicht sofort wieder. So wird die App nicht für Stunden gesperrt.',
    'A map service that asks to wait (for example «wait 10 seconds» or «blocked for 17 hours») is left alone for that time, also after a reload': 'Bittet ein Kartendienst zu warten (zum Beispiel «10 Sekunden» oder «für 17 Stunden gesperrt»), lässt die App ihn so lange in Ruhe, auch nach dem Neuladen.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'On a long tour the fountain search stops after two pieces in a row where every service was busy, and asks the rest when you open the tour again': 'Bei einer langen Tour hört die Brunnen-Suche nach zwei Stücken hintereinander auf, bei denen jeder Dienst ausgelastet war. Den Rest fragt sie, wenn du die Tour wieder öffnest.',
    'When every service asked to wait, the card says until when instead of «try again in a minute»': 'Haben alle Dienste um Geduld gebeten, sagt die Karte, bis wann, statt «versuch es in einer Minute nochmals».',
    'Open a long tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».': 'Öffne eine lange Tour mit GPX-Route, Planen › Strecke, und tippe auf «Brunnen und Werkstätten suchen».',
    'If the services are busy: the line says for how many km there was no answer; open the tour again later and the list fills up.': 'Sind die Dienste ausgelastet, sagt die Zeile, für wie viele km keine Antwort kam. Öffne die Tour später wieder, dann füllt sich die Liste.',
  },
};
