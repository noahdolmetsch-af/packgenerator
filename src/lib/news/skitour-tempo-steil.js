// «Skitouren: Tempo nach Steilheit» (Noah 17.12.2026 «1, 2, 3 4 und 6 alle», Idee 6; 18.12.2026 «Ja, kleine Ablage»): your time on a steep route, learned from your own tours.
export default {
  title: 'Ski tours: your time with the steepness of the route',
  lead: 'A route page shows how long you take with its steepness, learned from your own ski tours.',
  points: [
    { text: 'From four ski tours with a route and routes of different steepness the app learns how much slower you are on steep ground and adds the line «At your pace, with the steepness of this route»', go: { href: '#/trips/vorschlaege/ski', where: 'Trips › Tour suggestions › Ski touring › open a route: «Ascent and light».' } },
  ],
  small: [],
  test: [
    'Open a route under Trips › Tour suggestions › Ski touring: with at least four saved ski tours with a route the line «At your pace, with the steepness of this route» stands under «At your pace».',
    'Without enough tours the line stays away and the page is as before.',
  ],
  since: [],
  de: {
    'Ski tours: your time with the steepness of the route': 'Skitouren: deine Zeit mit der Steilheit der Route',
    'A route page shows how long you take with its steepness, learned from your own ski tours.': 'Eine Routenseite zeigt, wie lange du mit ihrer Steilheit brauchst, gelernt aus deinen eigenen Skitouren.',
    'From four ski tours with a route and routes of different steepness the app learns how much slower you are on steep ground and adds the line «At your pace, with the steepness of this route»': 'Aus vier Skitouren mit Route und verschieden steilen Routen lernt die App, wie viel langsamer du im Steilen bist, und fügt die Zeile «Bei deinem Tempo, mit der Steilheit dieser Route» hinzu',
    'Trips › Tour suggestions › Ski touring › open a route: «Ascent and light».': 'Touren › Tourenvorschläge › Skitouren › eine Route öffnen: «Aufstieg und Licht».',
    'Open a route under Trips › Tour suggestions › Ski touring: with at least four saved ski tours with a route the line «At your pace, with the steepness of this route» stands under «At your pace».': 'Öffne unter Touren › Tourenvorschläge › Skitouren eine Route: mit mindestens vier gespeicherten Skitouren mit Route steht die Zeile «Bei deinem Tempo, mit der Steilheit dieser Route» unter «In deinem Tempo».',
    'Without enough tours the line stays away and the page is as before.': 'Ohne genug Touren bleibt die Zeile weg und die Seite ist wie vorher.',
  },
};
