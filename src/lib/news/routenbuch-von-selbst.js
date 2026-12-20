// «Das Routenbuch baut sich von selbst» (Noah 20.12.2026 «wird das Routenbuch für jedes Rennen automatisch erstellt?» «ja»)
const PREP = { href: '#/race', where: 'In a single race under Trips › Races: tab «Prepare», box «Route and stops».' };
const NEW = { href: '#/race', where: 'Trips › Races, button «New race»: the field «Route (GPX, optional)».' };
export default {
  ohneBild: 'The route book is made inside a single race from a route file, which the picture tool cannot choose.',
  title: 'Load the route, the book is made',
  lead: 'Load the route of a race and its route book is made at once, without a button.',
  points: [
    { text: 'As soon as you load a route under «Prepare», the route book makes itself from it and loads the places along the way', go: PREP },
    { text: 'A new race can get its route right in the window «New race»; then the book is already being made when the race opens', go: NEW },
    { text: 'Without internet the book has height, climbs and time plan at once; a route book file of your own is never replaced', go: PREP },
  ],
  test: [
    'Under Trips › Races tap «New race», give it a name and choose the route files under «Route (GPX, optional)».',
    'Tap «Create»: the message says «The route book makes itself». Open the tab «Route book»: the book is there and fills with places.',
    'In another race load a route under «Prepare»: below the kilometres it says «The route book makes itself from this route» with «To the route book».',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Prepare», box «Route and stops».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Vorbereiten», Box «Route und Stopps».',
    'Trips › Races, button «New race»: the field «Route (GPX, optional)».': 'Touren › Rennen, Knopf «Neues Rennen»: das Feld «Strecke (GPX, freiwillig)».',
    'The route book is made inside a single race from a route file, which the picture tool cannot choose.': 'Das Routenbuch entsteht in einem einzelnen Rennen aus einer Streckendatei, die das Bilder-Werkzeug nicht wählen kann.',
    'Load the route, the book is made': 'Strecke laden, das Buch entsteht',
    'Load the route of a race and its route book is made at once, without a button.': 'Lade die Strecke eines Rennens, und sein Routenbuch entsteht sofort, ohne Knopf.',
    'As soon as you load a route under «Prepare», the route book makes itself from it and loads the places along the way': 'Sobald du unter «Vorbereiten» eine Strecke lädst, baut sich das Routenbuch daraus und lädt die Orte am Weg',
    'A new race can get its route right in the window «New race»; then the book is already being made when the race opens': 'Ein neues Rennen bekommt seine Strecke gleich im Fenster «Neues Rennen»; dann baut sich das Buch schon, wenn das Rennen aufgeht',
    'Without internet the book has height, climbs and time plan at once; a route book file of your own is never replaced': 'Ohne Internet hat das Buch sofort Höhen, Anstiege und Zeitplan; eine eigene Routenbuch-Datei wird nie ersetzt',
    'Under Trips › Races tap «New race», give it a name and choose the route files under «Route (GPX, optional)».': 'Tippe unter Touren › Rennen auf «Neues Rennen», gib einen Namen ein und wähle unter «Strecke (GPX, freiwillig)» die Streckendateien.',
    'Tap «Create»: the message says «The route book makes itself». Open the tab «Route book»: the book is there and fills with places.': 'Tippe «Erstellen»: die Meldung sagt «Das Routenbuch baut sich selbst». Öffne den Reiter «Routenbuch»: das Buch ist da und füllt sich mit Orten.',
    'In another race load a route under «Prepare»: below the kilometres it says «The route book makes itself from this route» with «To the route book».': 'Lade in einem anderen Rennen unter «Vorbereiten» eine Strecke: unter den Kilometern steht «Das Routenbuch baut sich aus dieser Strecke» mit «Zum Routenbuch».',
  },
};
