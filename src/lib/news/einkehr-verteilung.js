// «Einkehr entlang der ganzen Strecke», Schritt 3 (Noah «4a» 20.12.2026): dieselbe Verteilung beim Planen, beim Rennen und bei «Rast suchen».
export default {
  title: 'Places spread along the way, also when you plan and ride',
  lead: 'Where the app lists places to stop, the short list now reaches over the whole way, not only its start.',
  points: [
    { text: '«Where do you want to stop?» in the window «Plan as a trip» shows your ticks and eight places spread over the tour; «Show all» shows the rest', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Plan as a trip.' } },
    { text: 'In a race, «Food along the route» first shows 25 places spread over the whole race, not the first 25 after the start', go: { href: '#/race', where: 'Race › a race › Along the route › Food along the route.' } },
    { text: '«Find a rest» on the live map names three places at different spots, not three doors in one village', go: { href: '#/live', where: 'Live map with a route › Rest › Find a rest.' } },
  ],
  test: ['Open Tour suggestions, a long tour through a town, and tap «Plan as a trip»: under «Where do you want to stop?» the places lie at very different km, up to the end of the tour.', 'Open the sample race, tab «Along the route»: the list «Food along the route» reaches far beyond the start; «Show all» shows every place.'],
  since: [],
  de: {
    'Places spread along the way, also when you plan and ride': 'Orte über die ganze Strecke, auch beim Planen und Fahren',
    'Where the app lists places to stop, the short list now reaches over the whole way, not only its start.': 'Wo die App Orte zum Einkehren aufzählt, reicht die kurze Liste jetzt über die ganze Strecke, nicht nur über ihren Anfang.',
    '«Where do you want to stop?» in the window «Plan as a trip» shows your ticks and eight places spread over the tour; «Show all» shows the rest': '«Wo willst du einkehren?» im Fenster «Als Tour planen» zeigt deine Haken und acht Orte über die ganze Tour verteilt; «Alle zeigen» zeigt den Rest.',
    'Tour suggestions › a tour › Plan as a trip.': 'Tourenvorschläge › eine Tour › Als Tour planen.',
    'In a race, «Food along the route» first shows 25 places spread over the whole race, not the first 25 after the start': 'Beim Rennen zeigt «Essen entlang der Strecke» zuerst 25 Orte über das ganze Rennen verteilt, nicht die ersten 25 nach dem Start.',
    'Race › a race › Along the route › Food along the route.': 'Rennen › ein Rennen › Strecke › Essen entlang der Strecke.',
    '«Find a rest» on the live map names three places at different spots, not three doors in one village': '«Rast suchen» in der Live-Karte nennt drei Orte an verschiedenen Stellen, nicht drei Türen im selben Dorf.',
    'Live map with a route › Rest › Find a rest.': 'Live-Karte mit Strecke › Rast › Rast suchen.',
    'Open Tour suggestions, a long tour through a town, and tap «Plan as a trip»: under «Where do you want to stop?» the places lie at very different km, up to the end of the tour.': 'Öffne die Tourenvorschläge, eine lange Tour durch eine Stadt, und tippe auf «Als Tour planen»: Unter «Wo willst du einkehren?» liegen die Orte bei ganz verschiedenen km, bis zum Ende der Tour.',
    'Open the sample race, tab «Along the route»: the list «Food along the route» reaches far beyond the start; «Show all» shows every place.': 'Öffne das Beispielrennen, Reiter «Strecke»: Die Liste «Essen entlang der Strecke» reicht weit über den Start hinaus; «Alle zeigen» zeigt jeden Ort.',
  },
};
