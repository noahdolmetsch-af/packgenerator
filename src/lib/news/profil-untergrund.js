// «Höhenprofil und Karte», Noah 29.12.2026 «3a» (best practice wie komoot): der Untergrund unter dem Profil der eigenen Tour.
export default {
  title: 'The profile shows the ground',
  lead: 'Like komoot: under the elevation profile of your own tour a strip shows the ground (paved, gravel or path, single trail) and a line says how much of it is paved. Zoomed in, the line names the ground of that stretch. The app asks it together with the fountains.',
  points: [
    { text: 'A strip under the profile: grey paved, orange gravel or path, green single trail', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › the elevation profile, after «Search fountains and workshops».' } },
    { text: 'The line below: «Ground: 78 % paved · 22 % gravel or path»; zoomed in, for that stretch', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › the elevation profile › «+».' } },
  ],
  test: ['Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops» (a tour searched before asks once more by itself).', 'Look under the profile: the coloured strip and the line «Ground: … % paved». Tap «+»: the line names the ground of the zoomed stretch.'],
  since: [],
  de: {
    'The profile shows the ground': 'Das Profil zeigt den Untergrund',
    'Like komoot: under the elevation profile of your own tour a strip shows the ground (paved, gravel or path, single trail) and a line says how much of it is paved. Zoomed in, the line names the ground of that stretch. The app asks it together with the fountains.': 'Wie bei komoot: Unter dem Höhenprofil deiner eigenen Tour zeigt ein Streifen den Untergrund (befestigt, Schotter oder Weg, Singletrail), und eine Zeile sagt, wie viel davon befestigt ist. Gezoomt nennt die Zeile den Untergrund dieses Stücks. Die App fragt ihn zusammen mit den Brunnen ab.',
    'A strip under the profile: grey paved, orange gravel or path, green single trail': 'Ein Streifen unter dem Profil: grau befestigt, orange Schotter oder Weg, grün Singletrail',
    'Tours › a tour › Plan › Route › the elevation profile, after «Search fountains and workshops».': 'Touren › eine Tour › Planen › Strecke › das Höhenprofil, nach «Brunnen und Werkstätten suchen».',
    'The line below: «Ground: 78 % paved · 22 % gravel or path»; zoomed in, for that stretch': 'Die Zeile darunter: «Untergrund: 78 % befestigt · 22 % Schotter oder Weg»; gezoomt für dieses Stück',
    'Tours › a tour › Plan › Route › the elevation profile › «+».': 'Touren › eine Tour › Planen › Strecke › das Höhenprofil › «+».',
    'Open a tour with a GPX route, Plan › Route, and tap «Search fountains and workshops» (a tour searched before asks once more by itself).': 'Öffne eine Tour mit GPX-Route, Planen › Strecke, und tippe auf «Brunnen und Werkstätten suchen» (eine schon gesuchte Tour fragt einmal von selbst nochmals).',
    'Look under the profile: the coloured strip and the line «Ground: … % paved». Tap «+»: the line names the ground of the zoomed stretch.': 'Schau unter das Profil: der farbige Streifen und die Zeile «Untergrund: … % befestigt». Tippe auf «+»: Die Zeile nennt den Untergrund des gezoomten Stücks.',
  },
};
