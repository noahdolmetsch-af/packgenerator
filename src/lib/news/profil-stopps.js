// «Höhenprofil und Karte gemeinsam bewegen», Schritt 2 (Noah 20.12.2026): Brunnen, Werkstätten und geplante Einkehr stehen im Profil und auf der Karte.
export default {
  title: 'Stops in the elevation profile and on the map',
  lead: 'Fountains, bike shops and the places you planned to eat now stand in the elevation profile and on the map at the same spot.',
  points: [
    { text: 'Move along the profile: near a stop the line under it names the stop, and it lights up on the map', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route.' } },
    { text: 'In «Water and bike workshops on the way», the sign in front of a row shows that place in the profile and on the map', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
    { text: 'Tour suggestions: the places of «A stop on the way» stand as dots in the profile too', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › Elevation profile.' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops»: small dots appear at the bottom of the profile and on the map.', 'Move the mouse over a dot in the profile: the line under the profile names the fountain, and its dot on the map gets a dark ring.', 'Tap the sign in front of a fountain in the list: the map comes into view and shows that place.'],
  since: [],
  de: {
    'Stops in the elevation profile and on the map': 'Stopps im Höhenprofil und auf der Karte',
    'Fountains, bike shops and the places you planned to eat now stand in the elevation profile and on the map at the same spot.': 'Brunnen, Velowerkstätten und deine geplanten Einkehrorte stehen jetzt im Höhenprofil und auf der Karte an der gleichen Stelle.',
    'Move along the profile: near a stop the line under it names the stop, and it lights up on the map': 'Fährst du über das Profil, nennt die Zeile darunter den Stopp in der Nähe, und er leuchtet auf der Karte auf.',
    'Tours › a tour › Plan › Route.': 'Touren › eine Tour › Planen › Strecke.',
    'In «Water and bike workshops on the way», the sign in front of a row shows that place in the profile and on the map': 'In «Brunnen und Velo-Werkstätten an der Strecke» zeigt das Zeichen vor einer Zeile den Ort im Profil und auf der Karte.',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Tour suggestions: the places of «A stop on the way» stand as dots in the profile too': 'Tourenvorschläge: Die Orte von «Eine Einkehr unterwegs» stehen auch als Punkte im Profil.',
    'Tour suggestions › a tour › Elevation profile.': 'Tourenvorschläge › eine Tour › Höhenprofil.',
    'Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops»: small dots appear at the bottom of the profile and on the map.': 'Öffne eine Tour mit GPX-Route, Planen › Strecke, und tippe «Brunnen und Werkstätten suchen»: Unten im Profil und auf der Karte erscheinen kleine Punkte.',
    'Move the mouse over a dot in the profile: the line under the profile names the fountain, and its dot on the map gets a dark ring.': 'Fahre mit der Maus über einen Punkt im Profil: Die Zeile unter dem Profil nennt den Brunnen, und sein Punkt auf der Karte bekommt einen dunklen Ring.',
    'Tap the sign in front of a fountain in the list: the map comes into view and shows that place.': 'Tippe auf das Zeichen vor einem Brunnen in der Liste: Die Karte kommt ins Bild und zeigt diesen Ort.',
  },
};
