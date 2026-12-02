// «Touren und Fahrten löschen» (Noah 01.12.2026 «der nutzer soll aktivitäten (hier touren) auch löschen können. hier und an allen sinnvollen stellen»)
export default {
  title: 'Delete tours, rides and activities where you see them',
  lead: 'Every row of a tour, a ride or an activity has a «⋯» menu with «Delete». The window says what goes along and what stays, and «Undo» brings everything back.',
  points: [
    { text: 'Delete a ride from the list «Saved rides»', go: { href: '#/debrief/ride', steps: [{ sel: '[data-row-menu]' }], where: 'Trips › Look back › Rides, the «⋯» at the end of a row.' } },
    { text: 'Delete a row of «Trips compared» (a test ride, a doubled race)', go: { href: '#/debrief', steps: [{ sel: '#compare [data-row-menu]' }], where: 'Look back, «Trips compared», the «⋯» at the end of a row.' } },
    { text: 'A tour made from a ride goes together with it; a race entry and a dream link come back with «Undo»', go: null },
  ],
  small: [
    { box: 'new', text: 'The same «⋯ › Delete» in «My trips», the activities, Past trips and the logbook' },
    { box: 'new', text: 'Deleting a tour now takes its debrief and race entry with it (nothing stays hidden behind)' },
  ],
  test: [
    'Open Trips › Look back › Rides and tap the «⋯» of a row, then «Delete»: the window says what goes along and what stays.',
    'Tap «Delete»: the row is gone from this list and from «Trips compared»; tap «Undo» within 8 seconds and it is back.',
    'Open Me › Data and backup › Recently deleted: the deleted ride waits there for 30 days; «Back» brings it back with everything that belonged to it.',
  ],
  since: [],
  de: {
    'Delete tours, rides and activities where you see them': 'Touren, Fahrten und Aktivitäten dort löschen, wo du sie siehst',
    'Every row of a tour, a ride or an activity has a «⋯» menu with «Delete». The window says what goes along and what stays, and «Undo» brings everything back.': 'Jede Zeile einer Tour, einer Fahrt oder einer Aktivität hat ein Menü «⋯» mit «Löschen». Das Fenster sagt, was mitgeht und was bleibt, und «Rückgängig» bringt alles zurück.',
    'Delete a ride from the list «Saved rides»': 'Eine Fahrt aus der Liste «Gespeicherte Fahrten» löschen',
    'Trips › Look back › Rides, the «⋯» at the end of a row.': 'Touren › Rückblick › Fahrten, das «⋯» am Ende einer Zeile.',
    'Delete a row of «Trips compared» (a test ride, a doubled race)': 'Eine Zeile aus «Touren im Vergleich» löschen (eine Testfahrt, ein doppeltes Rennen)',
    'Look back, «Trips compared», the «⋯» at the end of a row.': 'Rückblick, «Touren im Vergleich», das «⋯» am Ende einer Zeile.',
    'A tour made from a ride goes together with it; a race entry and a dream link come back with «Undo»': 'Eine Tour, die aus einer Fahrt entstand, geht mit ihr; Rennen-Eintrag und Traum-Verbindung kommen mit «Rückgängig» zurück',
    'The same «⋯ › Delete» in «My trips», the activities, Past trips and the logbook': 'Dasselbe «⋯ › Löschen» in «Meine Touren», bei den Aktivitäten, in den Vergangenen Touren und im Logbuch',
    'Deleting a tour now takes its debrief and race entry with it (nothing stays hidden behind)': 'Eine Tour löschen nimmt jetzt ihren Rückblick und den Rennen-Eintrag mit (nichts bleibt versteckt zurück)',
    'Open Trips › Look back › Rides and tap the «⋯» of a row, then «Delete»: the window says what goes along and what stays.': 'Öffne Touren › Rückblick › Fahrten, tippe das «⋯» einer Zeile und dann «Löschen»: Das Fenster sagt, was mitgeht und was bleibt.',
    'Tap «Delete»: the row is gone from this list and from «Trips compared»; tap «Undo» within 8 seconds and it is back.': 'Tippe «Löschen»: Die Zeile ist aus dieser Liste und aus «Touren im Vergleich» weg; tippe innerhalb von 8 Sekunden «Rückgängig» und sie ist zurück.',
    'Open Me › Data and backup › Recently deleted: the deleted ride waits there for 30 days; «Back» brings it back with everything that belonged to it.': 'Öffne Ich › Daten und Backup › Zuletzt gelöscht: Die gelöschte Fahrt wartet dort 30 Tage; «Zurück» bringt sie mit allem zurück, was dazugehörte.',
  },
};
