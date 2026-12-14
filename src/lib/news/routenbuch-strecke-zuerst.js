// «Strecke zuerst» (Noah 14.12.2026 «Strecke hochladen immer als erster Schritt», «ok so»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning», the first point.' };
export default {
  ohneBild: 'The planning tab lives inside a single race; the picture tool cannot open one.',
  title: 'Planning starts with the route',
  lead: 'The first point of a race plan is now the route, and the route book follows it.',
  points: [
    { text: 'The planning starts with «Load and study the route»; as long as there is no route it leads straight to loading it', go: WHERE },
    { text: 'When you load another route, the route book asks «Make the book again?» instead of staying on the old one', go: WHERE },
  ],
  test: [
    'Open a new race without a route under Trips › Races: the first point of the plan says «Load the route first» and leads to «Prepare».',
    'Load a route: the first point shows the kilometres.',
    'Make the route book, then load a route with another length: the book page asks «Make the book again?».',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning», the first point.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung», der erste Punkt.',
    'The planning tab lives inside a single race; the picture tool cannot open one.': 'Der Reiter «Planung» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug nicht öffnen kann.',
    'Planning starts with the route': 'Die Planung beginnt mit der Strecke',
    'The first point of a race plan is now the route, and the route book follows it.': 'Der erste Punkt der Rennplanung ist jetzt die Strecke, und das Routenbuch folgt ihr.',
    'The planning starts with «Load and study the route»; as long as there is no route it leads straight to loading it': 'Die Planung beginnt mit «Route laden und studieren»; solange es keine Strecke gibt, führt sie direkt zum Laden',
    'When you load another route, the route book asks «Make the book again?» instead of staying on the old one': 'Lädst du eine andere Strecke, fragt das Routenbuch «Buch neu bauen?», statt beim alten zu bleiben',
    'Open a new race without a route under Trips › Races: the first point of the plan says «Load the route first» and leads to «Prepare».': 'Öffne unter Touren › Rennen ein neues Rennen ohne Strecke: der erste Punkt der Planung sagt «Zuerst die Strecke laden» und führt zu «Vorbereiten».',
    'Load a route: the first point shows the kilometres.': 'Lade eine Strecke: der erste Punkt zeigt die Kilometer.',
    'Make the route book, then load a route with another length: the book page asks «Make the book again?».': 'Baue das Routenbuch und lade dann eine Strecke mit anderer Länge: die Buchseite fragt «Buch neu bauen?».',
  },
};
