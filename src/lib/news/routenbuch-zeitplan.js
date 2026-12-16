// «Zeitplan im Routenbuch» (Noah 13.12.2026 «jetzt»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Time plan».' };
export default {
  ohneBild: 'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.',
  title: 'Time plan in the route book',
  lead: 'The book has a new tab «Time plan»: when you reach which kilometre, and where you sleep.',
  points: [
    { text: 'From the start and your pace (climb per hour, km/h, breaks, tiredness, sleep window) the plan shows the race days with start and end, kilometres and metres of climb', go: WHERE },
    { text: 'At the end of each day: beds and comfort places in reach', go: WHERE },
    { text: 'Every 25 km the arrival time, the light (day, dusk, night) and the height', go: WHERE },
  ],
  test: [
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Time plan».',
    'Set «km/h on the flat» to 15: the plan gets more days.',
    'Close the page and open it again: the number is still there; «Back to the standard» resets it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Time plan».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», mit geladener Buchdatei: Reiter «Zeitplan».',
    'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.': 'Das Routenbuch liegt in einem einzelnen Rennen und braucht eine Buchdatei, die das Bilder-Werkzeug nicht wählen kann.',
    'Time plan in the route book': 'Zeitplan im Routenbuch',
    'The book has a new tab «Time plan»: when you reach which kilometre, and where you sleep.': 'Das Buch hat einen neuen Reiter «Zeitplan»: wann du welchen Kilometer erreichst, und wo du schläfst.',
    'From the start and your pace (climb per hour, km/h, breaks, tiredness, sleep window) the plan shows the race days with start and end, kilometres and metres of climb': 'Aus Start und Tempo (Höhenmeter pro Stunde, km/h, Pausen, Ermüdung, Schlaffenster) zeigt der Plan die Renntage mit Start und Ende, Kilometern und Höhenmetern',
    'At the end of each day: beds and comfort places in reach': 'Am Ende jedes Tages: Betten und Komfort-Orte in Reichweite',
    'Every 25 km the arrival time, the light (day, dusk, night) and the height': 'Alle 25 km die Ankunftszeit, das Licht (Tag, Dämmerung, Nacht) und die Höhe',
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Time plan».': 'Öffne unter Touren › Rennen ein Rennen mit geladener Buchdatei, Reiter «Routenbuch», dann den Reiter «Zeitplan».',
    'Set «km/h on the flat» to 15: the plan gets more days.': 'Stelle «km/h flach» auf 15: der Plan bekommt mehr Tage.',
    'Close the page and open it again: the number is still there; «Back to the standard» resets it.': 'Schliesse die Seite und öffne sie neu: die Zahl ist noch da; «Zurück zum Standard» setzt sie zurück.',
  },
};
