// «Zeitplan aus der Strategie» (Noah 14.12.2026 «1-5a», eine Quelle pro Rennen): the book's time plan reads the plan of the race
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», then «Time plan».' };
export default {
  ohneBild: 'The route book lives inside a single race; the picture tool cannot open one.',
  title: 'The route book follows the race plan',
  lead: 'The time plan of the route book no longer calculates on its own: it shows the plan of «Strategy».',
  points: [
    { text: 'Start, days, pace and the way to sleep come from the race plan, so the route book, the race map and Race mode tell the same story', go: WHERE },
    { text: 'The own settings of the time plan are gone; «Change in Strategy ›» leads to the place where you change them', go: WHERE },
  ],
  test: [
    'Open a race with a route book under Trips › Races › Route book › Time plan: the box says where the times come from.',
    'Tap «Change in Strategy ›» and set another start time; go back to the Time plan: day 1 starts at the new time.',
    'Compare the days with the tab «Plan»: it is the same number of days.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», then «Time plan».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», dann «Zeitplan».',
    'The route book lives inside a single race; the picture tool cannot open one.': 'Das Routenbuch liegt in einem einzelnen Rennen, das das Bilder-Werkzeug nicht öffnen kann.',
    'The route book follows the race plan': 'Das Routenbuch folgt dem Plan des Rennens',
    'The time plan of the route book no longer calculates on its own: it shows the plan of «Strategy».': 'Der Zeitplan des Routenbuchs rechnet nicht mehr für sich: er zeigt den Plan der «Strategie».',
    'Start, days, pace and the way to sleep come from the race plan, so the route book, the race map and Race mode tell the same story': 'Start, Tage, Tempo und Art zu schlafen kommen aus dem Plan des Rennens, so erzählen Routenbuch, Rennkarte und Rennmodus dasselbe',
    'The own settings of the time plan are gone; «Change in Strategy ›» leads to the place where you change them': 'Die eigenen Einstellungen des Zeitplans sind weg; «In der Strategie ändern ›» führt dorthin, wo du sie änderst',
    'Open a race with a route book under Trips › Races › Route book › Time plan: the box says where the times come from.': 'Öffne ein Rennen mit Routenbuch unter Touren › Rennen › Routenbuch › Zeitplan: die Box sagt, woher die Zeiten kommen.',
    'Tap «Change in Strategy ›» and set another start time; go back to the Time plan: day 1 starts at the new time.': 'Tippe auf «In der Strategie ändern ›» und stelle eine andere Startzeit ein; geh zurück zum Zeitplan: Tag 1 beginnt zur neuen Zeit.',
    'Compare the days with the tab «Plan»: it is the same number of days.': 'Vergleiche die Tage mit dem Reiter «Plan»: es ist dieselbe Zahl Tage.',
  },
};
