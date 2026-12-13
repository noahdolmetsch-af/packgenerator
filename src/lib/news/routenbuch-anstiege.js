// «Anstiege im Routenbuch» (Noah 13.12.2026, Karte «Anstiege»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Climbs».' };
export default {
  ohneBild: 'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.',
  title: 'Climbs in the route book',
  lead: 'The book has a new tab «Climbs»: every climb of the route at a glance.',
  points: [
    { text: 'Each climb shows the kilometres, length, metres up, heights and steepness, sorted along the route, by metres up or by the steepest kilometre', go: WHERE },
    { text: 'For each climb you see the last food before the foot and the first food after the top', go: WHERE },
    { text: '«Where am I? from here» takes you to the foot of the climb', go: WHERE },
  ],
  test: [
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Climbs».',
    'Change «Sort by» to «most metres up»: the biggest climb comes first.',
    'Tap «Where am I? from here» at a climb: the kilometre box shows the foot of the climb.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Climbs».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», mit geladener Buchdatei: Reiter «Anstiege».',
    'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.': 'Das Routenbuch liegt in einem einzelnen Rennen und braucht eine Buchdatei, die das Bilder-Werkzeug nicht wählen kann.',
    'Climbs in the route book': 'Anstiege im Routenbuch',
    'The book has a new tab «Climbs»: every climb of the route at a glance.': 'Das Buch hat einen neuen Reiter «Anstiege»: jeder Anstieg der Strecke auf einen Blick.',
    'Each climb shows the kilometres, length, metres up, heights and steepness, sorted along the route, by metres up or by the steepest kilometre': 'Jeder Anstieg zeigt Kilometer, Länge, Höhenmeter, Höhen und Steilheit, sortiert nach der Strecke, den Höhenmetern oder dem steilsten Kilometer',
    'For each climb you see the last food before the foot and the first food after the top': 'Bei jedem Anstieg siehst du das letzte Essen vor dem Fuss und das erste Essen nach dem Gipfel',
    '«Where am I? from here» takes you to the foot of the climb': '«Wo bin ich? ab hier» bringt dich an den Fuss des Anstiegs',
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Climbs».': 'Öffne unter Touren › Rennen ein Rennen mit geladener Buchdatei, Reiter «Routenbuch», dann den Reiter «Anstiege».',
    'Change «Sort by» to «most metres up»: the biggest climb comes first.': 'Stelle «Sortieren nach» auf «meisten Höhenmeter»: der grösste Anstieg kommt zuerst.',
    'Tap «Where am I? from here» at a climb: the kilometre box shows the foot of the climb.': 'Tippe bei einem Anstieg auf «Wo bin ich? ab hier»: das Kilometerfeld zeigt den Fuss des Anstiegs.',
  },
};
