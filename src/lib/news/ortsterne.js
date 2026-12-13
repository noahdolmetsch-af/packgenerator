// «Stern am Ort» (Noah 13.12.2026 «1a 2a 3a 4a 5a»): a star on a place, the starred places as waypoints for the Edge
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The star lives in the tab «Route book» of a single race, which the picture tool cannot open from the list of races.',
  title: 'Stars for places and waypoints for the Edge',
  lead: 'Star a place in the route book, and it goes to your bike computer.',
  points: [
    { text: 'A star at every food, water and bed stop of the route book, with three kinds: «Must», «When I am too tired» and «Maybe», and a note of your own', go: WHERE },
    { text: '«To the bike computer» shows the list before it goes (how many, how many with a phone) and saves the waypoints as one file for the Edge; a mark in front of the name tells the kind of star', go: WHERE },
    { text: '«Before a gap» suggests the last stop before 40 km without food or water; in «After» you tidy up the stars with «Good, keep» and «Not again»', go: WHERE },
  ],
  small: [],
  test: [
    'Open a race under Trips › Races (the sample race will do) and the tab «Route book»; type a kilometre, for example 160, under «Where am I?».',
    'Tap the star at a bed, choose «When I am too tired» and write a note. Under «To the bike computer» the list shows 1 waypoint.',
    'Tap «Save waypoints» and open the file: the name starts with Z, the note stands under it. Under «After» tap «Star off» to take the star away.',
  ],
  since: ['f.placestar'],
  de: {
    'In a single race under Trips › Races: tab «Route book». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch». Der Reiter liegt in einem Rennen, darum kann er auf der Liste der Rennen nicht aufleuchten.',
    'The star lives in the tab «Route book» of a single race, which the picture tool cannot open from the list of races.': 'Der Stern liegt im Reiter «Routenbuch» eines einzelnen Rennens, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Stars for places and waypoints for the Edge': 'Sterne für Orte und Wegpunkte für den Edge',
    'Star a place in the route book, and it goes to your bike computer.': 'Markiere einen Ort im Routenbuch mit einem Stern, und er kommt auf deinen Radcomputer.',
    'A star at every food, water and bed stop of the route book, with three kinds: «Must», «When I am too tired» and «Maybe», and a note of your own': 'Ein Stern bei jedem Essens-, Wasser- und Bett-Stopp im Routenbuch, mit drei Arten: «Muss», «Wenn ich zu müde bin» und «Vielleicht», und einer eigenen Notiz',
    '«To the bike computer» shows the list before it goes (how many, how many with a phone) and saves the waypoints as one file for the Edge; a mark in front of the name tells the kind of star': '«Auf den Edge» zeigt die Liste vor dem Senden (wie viele, wie viele mit Telefon) und speichert die Wegpunkte als eine Datei für den Edge; ein Zeichen vor dem Namen sagt die Art des Sterns',
    '«Before a gap» suggests the last stop before 40 km without food or water; in «After» you tidy up the stars with «Good, keep» and «Not again»': '«Vor einer Lücke» schlägt den letzten Stopp vor 40 km ohne Essen oder Wasser vor; unter «Danach» räumst du die Sterne mit «Gut, behalten» und «Nicht nochmal» auf',
    'Open a race under Trips › Races (the sample race will do) and the tab «Route book»; type a kilometre, for example 160, under «Where am I?».': 'Öffne ein Rennen unter Touren › Rennen (das Muster-Rennen genügt) und den Reiter «Routenbuch»; gib unter «Wo bin ich?» einen Kilometer ein, zum Beispiel 160.',
    'Tap the star at a bed, choose «When I am too tired» and write a note. Under «To the bike computer» the list shows 1 waypoint.': 'Tippe bei einem Bett auf den Stern, wähle «Wenn ich zu müde bin» und schreib eine Notiz. Unter «Auf den Edge» zeigt die Liste 1 Wegpunkt.',
    'Tap «Save waypoints» and open the file: the name starts with Z, the note stands under it. Under «After» tap «Star off» to take the star away.': 'Tippe auf «Wegpunkte speichern» und öffne die Datei: der Name beginnt mit Z, die Notiz steht darunter. Unter «Danach» nimmst du den Stern mit «Stern weg» wieder weg.',
  },
};
