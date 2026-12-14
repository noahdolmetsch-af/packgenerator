// «Routenbuch bauen» (Noah 14.12.2026 «jetzt bauen, Stufen 1+2»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», button «Make the route book» (the route must be loaded).' };
export default {
  ohneBild: 'The route book lives inside a single race and loads places from the internet, which the picture tool cannot do.',
  title: 'The route book makes itself',
  lead: 'One tap makes the route book of any race from its route, no file needed.',
  points: [
    { text: 'Height, climbs and time plan come straight from the route of the race', go: WHERE },
    { text: 'The places along the way (food, water, beds, bike shops, stations) are loaded from OpenStreetMap part by part, with a progress bar; it goes on where it stopped', go: WHERE },
    { text: 'After that the book works without internet; a finished book file still works as before', go: WHERE },
  ],
  test: [
    'Open a race with a route under Trips › Races, tab «Route book», and tap «Make the route book».',
    'The book opens at once with height and time plan; under «Info» you see «Loading places: part 3 of 25».',
    'When it is done, «Where am I?» shows the next food, water and beds. Close the page and open it again: it is all still there.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», button «Make the route book» (the route must be loaded).': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», Knopf «Routenbuch bauen» (die Strecke muss geladen sein).',
    'The route book lives inside a single race and loads places from the internet, which the picture tool cannot do.': 'Das Routenbuch liegt in einem einzelnen Rennen und lädt Orte aus dem Internet, was das Bilder-Werkzeug nicht kann.',
    'The route book makes itself': 'Das Routenbuch baut sich selbst',
    'One tap makes the route book of any race from its route, no file needed.': 'Ein Tipp baut das Routenbuch jedes Rennens aus seiner Strecke, ohne Datei.',
    'Height, climbs and time plan come straight from the route of the race': 'Höhen, Anstiege und Zeitplan kommen direkt aus der Strecke des Rennens',
    'The places along the way (food, water, beds, bike shops, stations) are loaded from OpenStreetMap part by part, with a progress bar; it goes on where it stopped': 'Die Orte am Weg (Essen, Wasser, Betten, Velowerkstätten, Bahnhöfe) werden Stück für Stück aus OpenStreetMap geladen, mit Fortschrittsbalken; es geht dort weiter, wo es aufgehört hat',
    'After that the book works without internet; a finished book file still works as before': 'Danach funktioniert das Buch ohne Internet; eine fertige Buchdatei geht weiter wie bisher',
    'Open a race with a route under Trips › Races, tab «Route book», and tap «Make the route book».': 'Öffne unter Touren › Rennen ein Rennen mit Strecke, Reiter «Routenbuch», und tippe auf «Routenbuch bauen».',
    'The book opens at once with height and time plan; under «Info» you see «Loading places: part 3 of 25».': 'Das Buch öffnet sich sofort mit Höhe und Zeitplan; unter «Info» siehst du «Orte laden: Teil 3 von 25».',
    'When it is done, «Where am I?» shows the next food, water and beds. Close the page and open it again: it is all still there.': 'Wenn es fertig ist, zeigt «Wo bin ich?» das nächste Essen, Wasser und die nächsten Betten. Schliesse die Seite und öffne sie neu: alles ist noch da.',
  },
};
