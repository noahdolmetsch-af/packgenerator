// «Verpflegung entlang der Rennstrecke», Noah 29.12.2026 «3a» (La Gloria, 291 km): Rennen › Strecke fragt die Orte Stück für Stück
export default {
  title: 'Race places along a long route',
  lead: 'Under «Along the route» the places are now asked piece by piece, so a long race like La Gloria gets its shops, petrol stations and fountains.',
  points: [
    { text: 'The button «Load places from OpenStreetMap» counts the pieces of the route while it asks, and every piece stays as soon as it is there', go: { href: '#/race', where: 'Races › a race › Along the route › «Load places from OpenStreetMap».' } },
    { text: 'A piece without an answer is named in km, with «Search again», which asks only that piece', go: { href: '#/race', where: 'Races › a race › Along the route, under the buttons.' } },
  ],
  test: ['Open a race with a GPX route, tab «Along the route», tap «Load places from OpenStreetMap»: the button counts the parts.', 'If the map service does not answer for a part, a line names the km and «Search again» asks only that part.'],
  since: [],
  de: {
    'Race places along a long route': 'Orte entlang einer langen Rennstrecke',
    'Under «Along the route» the places are now asked piece by piece, so a long race like La Gloria gets its shops, petrol stations and fountains.': 'Unter «Entlang der Strecke» fragt die App die Orte jetzt Stück für Stück. So bekommt auch ein langes Rennen wie La Gloria seine Läden, Tankstellen und Brunnen.',
    'The button «Load places from OpenStreetMap» counts the pieces of the route while it asks, and every piece stays as soon as it is there': 'Der Knopf «Orte von OpenStreetMap laden» zählt die Stücke der Strecke mit, und jedes Stück bleibt gespeichert, sobald es da ist.',
    'Races › a race › Along the route › «Load places from OpenStreetMap».': 'Rennen › ein Rennen › Entlang der Strecke › «Orte von OpenStreetMap laden».',
    'A piece without an answer is named in km, with «Search again», which asks only that piece': 'Ein Stück ohne Antwort wird in km genannt, mit «Nochmals suchen»; das fragt nur dieses Stück.',
    'Races › a race › Along the route, under the buttons.': 'Rennen › ein Rennen › Entlang der Strecke, unter den Knöpfen.',
    'Open a race with a GPX route, tab «Along the route», tap «Load places from OpenStreetMap»: the button counts the parts.': 'Öffne ein Rennen mit GPX-Strecke, Reiter «Entlang der Strecke», und tippe auf «Orte von OpenStreetMap laden»: Der Knopf zählt die Stücke.',
    'If the map service does not answer for a part, a line names the km and «Search again» asks only that part.': 'Antwortet der Kartendienst für ein Stück nicht, nennt eine Zeile die km, und «Nochmals suchen» fragt nur dieses Stück.',
  },
};
