// «Höhenprofil und Karte», Noah 28.12.2026 (Bild: Knopf blieb minutenlang bei «Suche entlang der Strecke …» auf La Gloria).
export default {
  title: 'Fountain search shows how far it is',
  lead: 'On a long tour the button now says which part of the route is being asked, so you see that the search is running.',
  points: [
    { text: 'While the search runs, the button says for example «Searching along the route … part 3 of 19»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
  ],
  test: ['Open a tour of more than 30 km with a GPX route, Plan › Route.', 'Tap «Search fountains and workshops»: the button counts the parts of the route while it searches.'],
  since: [],
  de: {
    'Fountain search shows how far it is': 'Brunnen-Suche zeigt, wie weit sie ist',
    'On a long tour the button now says which part of the route is being asked, so you see that the search is running.': 'Bei einer langen Tour sagt der Knopf jetzt, welches Stück der Strecke gerade gefragt wird. So siehst du, dass die Suche läuft.',
    'While the search runs, the button says for example «Searching along the route … part 3 of 19»': 'Während der Suche steht auf dem Knopf zum Beispiel «Suche entlang der Strecke … Stück 3 von 19».',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Open a tour of more than 30 km with a GPX route, Plan › Route.': 'Öffne eine Tour über 30 km mit GPX-Route, Planen › Strecke.',
    'Tap «Search fountains and workshops»: the button counts the parts of the route while it searches.': 'Tippe auf «Brunnen und Werkstätten suchen»: Der Knopf zählt die Stücke der Strecke, während er sucht.',
  },
};
