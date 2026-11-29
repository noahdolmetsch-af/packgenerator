// «Rennatlas Teil 2» (Noah 29.11.2026 «1a 2a»): Filter «Art» und «Unterstützung», Ziel mit Linie auf der Karte
export default {
  title: 'Race atlas: kind, support and goal',
  lead: 'Find races by length and support, and see where a race ends: a dashed line on the map leads from the start to the goal.',
  points: [
    { text: 'Race atlas › List › Filter: new groups «Kind» (up to 250 km, 250 to 800 km, 800 to 2000 km, over 2000 km) and «Support» (self-supported and the other kinds of your file), each with the number of races it shows', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
    { text: 'Race atlas › Map: a race with a goal away from its start shows a dashed line and a ring at the goal; the line is as the crow flies, not the route', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
    { text: 'A race window has the line «Goal»: pick a place, «Same as the start (loop)» or «Not known yet»; the file can bring the goal with its source and day', go: { href: '#/race', steps: [{ text: 'Open the race atlas' }] } },
  ],
  test: [
    'Go to Trips › Races › «Race atlas» (with your file loaded) and tap «Filter».',
    'Tap «800 to 2000 km»: only the long races stay in the list.',
    'Tap «Map»: races with a goal show a dashed line from the start to a ring.',
    'Open a race, choose a goal at «Goal»: the line stands on the map.',
  ],
  since: [],
  de: {
    'Race atlas: kind, support and goal': 'Rennatlas: Art, Unterstützung und Ziel',
    'Find races by length and support, and see where a race ends: a dashed line on the map leads from the start to the goal.': 'Finde Rennen nach Länge und Unterstützung und sieh, wo ein Rennen endet: Eine gestrichelte Linie auf der Karte führt vom Start zum Ziel.',
    'Race atlas › List › Filter: new groups «Kind» (up to 250 km, 250 to 800 km, 800 to 2000 km, over 2000 km) and «Support» (self-supported and the other kinds of your file), each with the number of races it shows': 'Rennatlas › Liste › Filter: neue Gruppen «Art» (bis 250 km, 250 bis 800 km, 800 bis 2000 km, über 2000 km) und «Unterstützung» (selbstversorgt und die anderen Arten deiner Datei), jede mit der Zahl der Rennen, die sie zeigt',
    'Race atlas › Map: a race with a goal away from its start shows a dashed line and a ring at the goal; the line is as the crow flies, not the route': 'Rennatlas › Karte: Ein Rennen mit einem Ziel abseits vom Start zeigt eine gestrichelte Linie und einen Ring am Ziel; die Linie ist Luftlinie, nicht die Strecke',
    'A race window has the line «Goal»: pick a place, «Same as the start (loop)» or «Not known yet»; the file can bring the goal with its source and day': 'Im Rennen-Fenster gibt es die Zeile «Ziel»: Wähle einen Ort, «Wie der Start (Rundkurs)» oder «Noch nicht bekannt»; die Datei kann das Ziel mit Quelle und Tag mitbringen',
    'Go to Trips › Races › «Race atlas» (with your file loaded) and tap «Filter».': 'Geh zu Touren › Rennen › «Rennatlas» (mit geladener Datei) und tippe auf «Filter».',
    'Tap «800 to 2000 km»: only the long races stay in the list.': 'Tippe auf «800 bis 2000 km»: Nur die langen Rennen bleiben in der Liste.',
    'Tap «Map»: races with a goal show a dashed line from the start to a ring.': 'Tippe auf «Karte»: Rennen mit Ziel zeigen eine gestrichelte Linie vom Start zu einem Ring.',
    'Open a race, choose a goal at «Goal»: the line stands on the map.': 'Öffne ein Rennen und wähle bei «Ziel» ein Ziel: Die Linie steht auf der Karte.',
  },
};
