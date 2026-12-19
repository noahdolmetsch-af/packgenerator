// «Rennplanung nach dem Klicktest», zweiter Schritt (Noah «1-5a» 18.12.2026, «weiter» 19.12.2026)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races (on the phone and the computer). The page of a race cannot light up on the list of races.' };
export default {
  ohneBild: 'The change lives inside a single race and on the empty list, which the picture tool cannot open from the list of races.',
  title: 'Races: a slimmer sample box, columns on the computer',
  lead: 'The box of the sample race takes less room, the points of a race stand in columns on a wide screen, and the empty list says where to start.',
  points: [
    { text: 'The sample race has one short line on top with «Show me around»; «Reset the sample» and «Delete the sample» moved to the end of the page', go: WHERE },
    { text: 'On a wide screen the groups of the tab «Ready?» stand side by side', go: WHERE },
    { text: 'The empty list «No race yet» names the race check and leads to «Make a trip a race»', go: { href: '#/race', where: 'Under Trips › Races when you have no race yet.' } },
  ],
  test: [
    'Open the sample race under Trips › Races: on top there is only one short line with «Show me around». Scroll to the bottom: «Reset the sample» and «Delete the sample» are there.',
    'On a computer with a wide window the groups of «Ready?» stand in two columns; on the phone they stay in one.',
    'Without a race under Trips › Races, tap «Make a trip a race»: the page jumps to the choice of a trip.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races (on the phone and the computer). The page of a race cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen (am Handy und am Computer). Die Seite eines Rennens kann in der Liste der Rennen nicht aufleuchten.',
    'Under Trips › Races when you have no race yet.': 'Unter Touren › Rennen, solange du noch kein Rennen hast.',
    'The change lives inside a single race and on the empty list, which the picture tool cannot open from the list of races.': 'Die Änderung liegt in einem einzelnen Rennen und in der leeren Liste, die das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Races: a slimmer sample box, columns on the computer': 'Rennen: schlankerer Muster-Kasten, Spalten am Computer',
    'The box of the sample race takes less room, the points of a race stand in columns on a wide screen, and the empty list says where to start.': 'Der Kasten des Muster-Rennens braucht weniger Platz, die Punkte eines Rennens stehen auf einem breiten Bildschirm in Spalten, und die leere Liste sagt, wo man anfängt.',
    'The sample race has one short line on top with «Show me around»; «Reset the sample» and «Delete the sample» moved to the end of the page': 'Das Muster-Rennen hat oben nur eine kurze Zeile mit «Rundgang starten»; «Muster zurücksetzen» und «Muster löschen» stehen jetzt am Seitenende',
    'On a wide screen the groups of the tab «Ready?» stand side by side': 'Auf einem breiten Bildschirm stehen die Gruppen des Reiters «Bereit?» nebeneinander',
    'The empty list «No race yet» names the race check and leads to «Make a trip a race»': 'Die leere Liste «Noch kein Rennen» nennt den Rennen-Check und führt zu «Tour zum Rennen machen»',
    'Open the sample race under Trips › Races: on top there is only one short line with «Show me around». Scroll to the bottom: «Reset the sample» and «Delete the sample» are there.': 'Öffne das Muster-Rennen unter Touren › Rennen: Oben steht nur eine kurze Zeile mit «Rundgang starten». Scrolle ganz nach unten: Dort stehen «Muster zurücksetzen» und «Muster löschen».',
    'On a computer with a wide window the groups of «Ready?» stand in two columns; on the phone they stay in one.': 'Am Computer mit breitem Fenster stehen die Gruppen von «Bereit?» in zwei Spalten; am Handy bleibt es eine.',
    'Without a race under Trips › Races, tap «Make a trip a race»: the page jumps to the choice of a trip.': 'Ohne Rennen unter Touren › Rennen: Tippe auf «Tour zum Rennen machen»: Die Seite springt zur Auswahl einer Tour.',
  },
};
