// «Rennatlas aus der Strecke» (Noah «a) Aus der Strecke rechnen» 31.12.2026, Thread «Rennen-Bereich mit impeccable testen», Beispiel La Gloria): a race of the app with its own route shows the km and the climb of that route in the race atlas
export default {
  title: 'Race atlas: numbers from your route',
  lead: 'A race with a loaded route shows the km and the climb of your route in the race atlas, not the numbers of the file.',
  points: [
    { text: 'The list and the window of the race atlas show «from your route» next to the numbers of a race that has its route', go: { href: '#/race', where: 'Race › Race atlas › open a race you made a race of the app of and loaded the route for.' } },
  ],
  small: [{ box: 'new', text: 'The race list file itself stays as it is; a race without a route keeps its numbers' }],
  test: [
    'Open a race of the race atlas that you made a race of the app of and that has its route loaded.',
    'The list shows the km of your route, the window says «from your route» next to km and climb.',
    'A race of the list without a route still shows the numbers of the file.',
  ],
  since: [],
  de: {
    'Race atlas: numbers from your route': 'Rennatlas: Zahlen aus deiner Route',
    'A race with a loaded route shows the km and the climb of your route in the race atlas, not the numbers of the file.': 'Ein Rennen mit geladener Route zeigt im Rennatlas die km und die Höhenmeter deiner Route, nicht die Zahlen aus der Datei.',
    'The list and the window of the race atlas show «from your route» next to the numbers of a race that has its route': 'Die Liste und das Fenster des Rennatlas zeigen bei einem Rennen mit Route «aus deiner Route» neben den Zahlen',
    'Race › Race atlas › open a race you made a race of the app of and loaded the route for.': 'Rennen › Rennatlas › ein Rennen öffnen, das du zum Rennen der App gemacht hast und für das die Route geladen ist.',
    'The race list file itself stays as it is; a race without a route keeps its numbers': 'Die Datei der Rennliste bleibt, wie sie ist; ein Rennen ohne Route behält seine Zahlen',
    'Open a race of the race atlas that you made a race of the app of and that has its route loaded.': 'Öffne im Rennatlas ein Rennen, das du zum Rennen der App gemacht hast und für das die Route geladen ist.',
    'The list shows the km of your route, the window says «from your route» next to km and climb.': 'Die Liste zeigt die km deiner Route, das Fenster sagt «aus deiner Route» neben km und Höhenmetern.',
    'A race of the list without a route still shows the numbers of the file.': 'Ein Rennen der Liste ohne Route zeigt weiter die Zahlen der Datei.',
  },
};
