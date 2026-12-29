// «Höhenprofil und Karte», Noah 29.12.2026 «4a» (best practice wie komoot): Anstiege zum Wischen am Handy.
export default {
  title: 'Swipe through the climbs on the phone',
  lead: 'Like komoot: under the elevation profile of a tour a row of cards, «Whole route» first and then every climb. Swipe sideways: the profile zooms to the climb and the map above shows the same stretch. Tap the chosen card again for its whole card with the gradient every 100 m.',
  points: [
    { text: 'Swipe the row under the profile: profile and map jump to each climb', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › under the elevation profile (on the phone).' } },
    { text: 'Tap the chosen card again: its whole card opens in «Climbs»', go: { href: '#/pack', where: 'Tours › a tour › Plan › Route › Climbs.' } },
  ],
  test: ['On the phone, open a tour with a GPX route that has climbs, Plan › Route.', 'Swipe the row of cards under the profile to the left: the profile and the map show climb 1, then climb 2. Tap «Whole route» in the profile: the row goes back to the start.'],
  since: [],
  de: {
    'Swipe through the climbs on the phone': 'Anstiege am Handy durchwischen',
    'Like komoot: under the elevation profile of a tour a row of cards, «Whole route» first and then every climb. Swipe sideways: the profile zooms to the climb and the map above shows the same stretch. Tap the chosen card again for its whole card with the gradient every 100 m.': 'Wie bei komoot: Unter dem Höhenprofil einer Tour liegt eine Reihe Karten, zuerst «Ganze Strecke», dann jeder Anstieg. Wisch zur Seite: Das Profil zoomt auf den Anstieg, und die Karte darüber zeigt dasselbe Stück. Tippe nochmals auf die gewählte Karte für die ganze Anstiegskarte mit der Steigung alle 100 m.',
    'Swipe the row under the profile: profile and map jump to each climb': 'Wisch die Reihe unter dem Profil: Profil und Karte springen zu jedem Anstieg',
    'Tours › a tour › Plan › Route › under the elevation profile (on the phone).': 'Touren › eine Tour › Planen › Strecke › unter dem Höhenprofil (am Handy).',
    'Tap the chosen card again: its whole card opens in «Climbs»': 'Tippe nochmals auf die gewählte Karte: Ihre ganze Karte öffnet sich unter «Anstiege»',
    'Tours › a tour › Plan › Route › Climbs.': 'Touren › eine Tour › Planen › Strecke › Anstiege.',
    'On the phone, open a tour with a GPX route that has climbs, Plan › Route.': 'Öffne am Handy eine Tour mit GPX-Route und Anstiegen, Planen › Strecke.',
    'Swipe the row of cards under the profile to the left: the profile and the map show climb 1, then climb 2. Tap «Whole route» in the profile: the row goes back to the start.': 'Wisch die Kartenreihe unter dem Profil nach links: Profil und Karte zeigen Anstieg 1, dann Anstieg 2. Tippe im Profil auf «Ganze Strecke»: Die Reihe geht zum Anfang zurück.',
  },
};
