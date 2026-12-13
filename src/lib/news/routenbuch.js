// «Routenbuch» (Noah 12.12.2026 «jetzt in die App», «Ja, aber ohne Biwak»): the places of a race by kilometre
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «Route book» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Route book in the race',
  lead: 'Every race has a new tab «Route book»: from any kilometre you see what comes next.',
  points: [
    { text: '«Where am I?»: type the kilometre and see the next 5 food stops, 3 water stops and 3 beds with distance, detour and opening hours', go: WHERE },
    { text: '«Too tired? Comfort hotels» shows the next hotels with stars, spa or a website, with a phone button', go: WHERE },
    { text: '«Supply at a glance» says for how much of the route the next stop is within 10 km, and where the longest stretches without food or water are', go: WHERE },
  ],
  small: [{ box: 'new', text: 'Hotels now keep their stars and spa from OpenStreetMap when you load the places', go: WHERE }],
  test: [
    'Open a race under Trips › Races with a route and the tab «Route book». Tap «Load places from OpenStreetMap» (or load them under «Along the route» first).',
    'Under «Where am I?» type a kilometre, for example 120: the next food, water and beds follow with «+x km», the detour and a phone button for beds.',
    'Under «Too tired? Comfort hotels» the next hotels show; «Supply at a glance» lists the longest stretches without food.',
  ],
  since: ['f.routenbook'],
  de: {
    'In a single race under Trips › Races: tab «Route book». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch». Der Reiter liegt in einem Rennen, darum kann er auf der Liste der Rennen nicht aufleuchten.',
    'The tab «Route book» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Routenbuch» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Route book in the race': 'Routenbuch im Rennen',
    'Every race has a new tab «Route book»: from any kilometre you see what comes next.': 'Jedes Rennen hat einen neuen Reiter «Routenbuch»: ab jedem Kilometer siehst du, was als Nächstes kommt.',
    '«Where am I?»: type the kilometre and see the next 5 food stops, 3 water stops and 3 beds with distance, detour and opening hours': '«Wo bin ich?»: Gib den Kilometer ein und sieh die nächsten 5 Essens-Stopps, 3 Wasserstellen und 3 Betten mit Entfernung, Umweg und Öffnungszeiten',
    '«Too tired? Comfort hotels» shows the next hotels with stars, spa or a website, with a phone button': '«Zu müde? Komfort-Hotels» zeigt die nächsten Hotels mit Sternen, Spa oder Webseite, mit Telefon-Knopf',
    '«Supply at a glance» says for how much of the route the next stop is within 10 km, and where the longest stretches without food or water are': '«Versorgung auf einen Blick» sagt, auf wie viel der Strecke der nächste Stopp in 10 km liegt, und wo die längsten Strecken ohne Essen oder Wasser sind',
    'Hotels now keep their stars and spa from OpenStreetMap when you load the places': 'Hotels behalten jetzt ihre Sterne und das Spa aus OpenStreetMap, wenn du die Orte lädst',
    'Open a race under Trips › Races with a route and the tab «Route book». Tap «Load places from OpenStreetMap» (or load them under «Along the route» first).': 'Öffne ein Rennen mit Strecke unter Touren › Rennen und den Reiter «Routenbuch». Tippe auf «Orte von OpenStreetMap laden» (oder lade sie zuerst unter «Strecke»).',
    'Under «Where am I?» type a kilometre, for example 120: the next food, water and beds follow with «+x km», the detour and a phone button for beds.': 'Gib unter «Wo bin ich?» einen Kilometer ein, zum Beispiel 120: das nächste Essen, Wasser und die nächsten Betten folgen mit «+x km», dem Umweg und bei Betten einem Telefon-Knopf.',
    'Under «Too tired? Comfort hotels» the next hotels show; «Supply at a glance» lists the longest stretches without food.': 'Unter «Zu müde? Komfort-Hotels» stehen die nächsten Hotels; «Versorgung auf einen Blick» nennt die längsten Strecken ohne Essen.',
  },
};
