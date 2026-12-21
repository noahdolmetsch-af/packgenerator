// «Höhenprofil und Karte gemeinsam bewegen», Test mit Noahs eigenen Daten (21.12.2026): kleine Karte am Profil, Brunnen-Suche auch bei langen Touren.
export default {
  title: 'A small map at the profile, fountains on long tours',
  lead: 'When the map is scrolled away, the elevation profile now shows a small map with the dot, so you always see where you are pointing.',
  points: [
    { text: 'Move along the profile while the big map is out of view: a small map in the corner of the profile shows the route and the dot', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Elevation profile.' } },
    { text: 'The same in the tour suggestions, where the map stands far above the profile', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Height and ground.' } },
    { text: 'The search for fountains and bike shops asks long tours in pieces of 15 km, so it answers for tours of several hundred km too', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a long tour with a GPX route, Plan › Route, and scroll down until the map is out of view.', 'Move the mouse over the elevation profile (on the phone: tap it): a small map with the dot appears in the corner of the profile and follows.', 'Tap «Search fountains and workshops» on a tour of more than 100 km: the list fills after a while instead of «The map service did not answer».'],
  since: [],
  de: {
    'A small map at the profile, fountains on long tours': 'Kleine Karte am Profil, Brunnen auch bei langen Touren',
    'When the map is scrolled away, the elevation profile now shows a small map with the dot, so you always see where you are pointing.': 'Ist die Karte weggescrollt, zeigt das Höhenprofil jetzt eine kleine Karte mit dem Punkt. So siehst du immer, wo du gerade bist.',
    'Move along the profile while the big map is out of view: a small map in the corner of the profile shows the route and the dot': 'Fährst du übers Profil, während die grosse Karte nicht im Bild ist, zeigt eine kleine Karte in der Ecke des Profils die Strecke und den Punkt.',
    'Tours › a tour › Plan › Route › Elevation profile.': 'Touren › eine Tour › Planen › Strecke › Höhenprofil.',
    'The same in the tour suggestions, where the map stands far above the profile': 'Dasselbe bei den Tourenvorschlägen, wo die Karte weit über dem Profil steht.',
    'Tour suggestions › a tour › Height and ground.': 'Tourenvorschläge › eine Tour › Höhe und Untergrund.',
    'The search for fountains and bike shops asks long tours in pieces of 15 km, so it answers for tours of several hundred km too': 'Die Suche nach Brunnen und Velo-Werkstätten fragt lange Touren in Stücken von 15 km. So antwortet sie auch bei Touren über mehrere hundert km.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a long tour with a GPX route, Plan › Route, and scroll down until the map is out of view.': 'Öffne eine lange Tour mit GPX-Route, Planen › Strecke, und scrolle hinunter, bis die Karte nicht mehr im Bild ist.',
    'Move the mouse over the elevation profile (on the phone: tap it): a small map with the dot appears in the corner of the profile and follows.': 'Fahre mit der Maus übers Höhenprofil (am Handy: tippe hinein): In der Ecke des Profils erscheint eine kleine Karte mit dem Punkt und läuft mit.',
    'Tap «Search fountains and workshops» on a tour of more than 100 km: the list fills after a while instead of «The map service did not answer».': 'Tippe bei einer Tour über 100 km auf «Brunnen und Werkstätten suchen»: Nach einer Weile füllt sich die Liste, statt «Der Kartendienst hat gerade nicht geantwortet».',
  },
};
