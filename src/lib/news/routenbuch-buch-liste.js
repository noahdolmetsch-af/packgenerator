// «Buch alle 5 km im Routenbuch» (Noah 13.12.2026 «jetzt»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Book».' };
export default {
  ohneBild: 'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.',
  title: 'The book every 5 km',
  lead: 'The book has a new tab «Book»: a line every 5 km, as in the first book.',
  points: [
    { text: 'Every 5 km one line with the height and the next five food stops, three water points and three beds as «+km from there»; the start of each sector is marked', go: WHERE },
    { text: 'A tap on a kilometre opens it in «Where am I?»', go: WHERE },
    { text: 'Below, the list of all stops by kilometre: filter by food, water, sleeping, bike, depot or other, 100 at a time', go: WHERE },
  ],
  test: [
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Book».',
    'Tap a kilometre: the tab «Where am I?» opens at that kilometre.',
    'Under «All stops» choose the kind «Water»: the list shows only water points.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Book».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», mit geladener Buchdatei: Reiter «Buch».',
    'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.': 'Das Routenbuch liegt in einem einzelnen Rennen und braucht eine Buchdatei, die das Bilder-Werkzeug nicht wählen kann.',
    'The book every 5 km': 'Das Buch alle 5 km',
    'The book has a new tab «Book»: a line every 5 km, as in the first book.': 'Das Buch hat einen neuen Reiter «Buch»: alle 5 km eine Zeile, wie im ersten Buch.',
    'Every 5 km one line with the height and the next five food stops, three water points and three beds as «+km from there»; the start of each sector is marked': 'Alle 5 km eine Zeile mit der Höhe und den nächsten fünf Essen, drei Wasserstellen und drei Betten als «+km ab dort»; der Beginn jedes Sektors ist markiert',
    'A tap on a kilometre opens it in «Where am I?»': 'Ein Tipp auf einen Kilometer öffnet ihn unter «Wo bin ich?»',
    'Below, the list of all stops by kilometre: filter by food, water, sleeping, bike, depot or other, 100 at a time': 'Darunter die Liste aller Stopps nach Kilometern: filtere nach Essen, Wasser, Schlafen, Velo, Depot oder Anderes, je 100',
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Book».': 'Öffne unter Touren › Rennen ein Rennen mit geladener Buchdatei, Reiter «Routenbuch», dann den Reiter «Buch».',
    'Tap a kilometre: the tab «Where am I?» opens at that kilometre.': 'Tippe auf einen Kilometer: der Reiter «Wo bin ich?» öffnet sich bei diesem Kilometer.',
    'Under «All stops» choose the kind «Water»: the list shows only water points.': 'Wähle unter «Alle Stopps» die Art «Wasser»: die Liste zeigt nur Wasserstellen.',
  },
};
