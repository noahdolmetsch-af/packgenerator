// «Höhenprofil und Karte», Noah 29.12.2026 «1a 2a 5a» (best practice wie Strava und komoot).
export default {
  title: 'The profile names the next fountain',
  lead: 'Like Strava and komoot: the line under the elevation profile says how far it is to the next fountain, how much it climbs and how long you ride there. The longest stretch without a known fountain is marked, and a zoomed stretch says its mean gradient and riding time.',
  points: [
    { text: 'Point at the profile: «next fountain in 12 km · +240 m · about 50 min»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › the elevation profile, after «Search fountains and workshops».' } },
    { text: 'The longest stretch without a known fountain: a line in the fountain card and a striped orange band at the bottom of the profile', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Water and bike workshops on the way.' } },
    { text: 'Zoom into the profile: the line above names the mean gradient and the riding time of the stretch', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › the elevation profile › «+».' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».', 'Move the mouse or your finger along the profile: the line below names the next fountain. Tap «+»: the line above says «mean» and «riding».'],
  since: [],
  de: {
    'The profile names the next fountain': 'Das Profil nennt den nächsten Brunnen',
    'Like Strava and komoot: the line under the elevation profile says how far it is to the next fountain, how much it climbs and how long you ride there. The longest stretch without a known fountain is marked, and a zoomed stretch says its mean gradient and riding time.': 'Wie bei Strava und komoot: Die Zeile unter dem Höhenprofil sagt, wie weit es bis zum nächsten Brunnen ist, wie viel es dabei hochgeht und wie lange du dorthin fährst. Die längste Strecke ohne bekannten Brunnen ist markiert, und ein gezoomtes Stück nennt seine mittlere Steigung und Fahrzeit.',
    'Point at the profile: «next fountain in 12 km · +240 m · about 50 min»': 'Zeig aufs Profil: «nächster Brunnen in 12 km · +240 m · ca. 50 min»',
    'Tours › a tour › Plan › Route › the elevation profile, after «Search fountains and workshops».': 'Touren › eine Tour › Planen › Strecke › das Höhenprofil, nach «Brunnen und Werkstätten suchen».',
    'The longest stretch without a known fountain: a line in the fountain card and a striped orange band at the bottom of the profile': 'Die längste Strecke ohne bekannten Brunnen: eine Zeile in der Brunnen-Karte und ein orange gestreiftes Band am unteren Rand des Profils',
    'Tours › a tour › Plan › Route › Water and bike workshops on the way.': 'Touren › eine Tour › Planen › Strecke › Brunnen und Velo-Werkstätten an der Strecke.',
    'Zoom into the profile: the line above names the mean gradient and the riding time of the stretch': 'Zoom ins Profil: Die Zeile darüber nennt die mittlere Steigung und die Fahrzeit des Stücks',
    'Tours › a tour › Plan › Route › the elevation profile › «+».': 'Touren › eine Tour › Planen › Strecke › das Höhenprofil › «+».',
    'Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops».': 'Öffne eine Tour mit GPX-Route, Planen › Strecke, und tippe auf «Brunnen und Werkstätten suchen».',
    'Move the mouse or your finger along the profile: the line below names the next fountain. Tap «+»: the line above says «mean» and «riding».': 'Fahr mit der Maus oder dem Finger übers Profil: Die Zeile darunter nennt den nächsten Brunnen. Tippe auf «+»: Die Zeile darüber nennt «Ø» und «Fahrzeit».',
  },
};
