// «Runde für mich» mit Start am Bahnhof: Zug hin, Velo heim (Noah «1 2 4 5» 16.12.2026, Ausbau der Routenplanung, Idee 4).
export default {
  title: 'Round for me: by train, bike home',
  lead: 'Let the round start at a station near you and lead home, so you take the train out and ride back.',
  points: [
    { text: 'New start «By train, bike home» in the round window: the app looks for stations around you and builds rounds from there back to your front door', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › Round for me › Start' } },
    { text: 'Every card says which train takes you to the start, with the next connections from your home station', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › Round for me' } },
  ],
  test: ['Open Trip suggestions and tap «Round for me» (set your home first).', 'Under «Start» choose «By train, bike home» and tap «Build rounds».', 'The app first looks for stations, then builds the rounds one after the other.', 'Every card is named «From <station> home» and tells you which train to take.'],
  since: [],
  de: {
    'Round for me: by train, bike home': 'Runde für mich: Mit dem Zug hin, Velo heim',
    'Let the round start at a station near you and lead home, so you take the train out and ride back.': 'Lass die Runde an einem Bahnhof in deiner Nähe starten und nach Hause führen: mit dem Zug hin, mit dem Velo zurück.',
    'New start «By train, bike home» in the round window: the app looks for stations around you and builds rounds from there back to your front door': 'Neuer Start «Mit dem Zug hin, Velo heim» im Fenster der Runde: Die App sucht Bahnhöfe in deiner Nähe und baut Runden von dort bis zu deiner Haustür.',
    'Trip suggestions › Round for me › Start': 'Tourenvorschläge › Runde für mich › Start',
    'Every card says which train takes you to the start, with the next connections from your home station': 'Jede Karte sagt, mit welchem Zug du zum Start kommst, mit den nächsten Verbindungen ab deinem Heimbahnhof.',
    'Trip suggestions › Round for me': 'Tourenvorschläge › Runde für mich',
    'Open Trip suggestions and tap «Round for me» (set your home first).': 'Öffne die Tourenvorschläge und tippe auf «Runde für mich» (lege vorher Zuhause fest).',
    'Under «Start» choose «By train, bike home» and tap «Build rounds».': 'Wähle unter «Start» «Mit dem Zug hin, Velo heim» und tippe auf «Runden bauen».',
    'The app first looks for stations, then builds the rounds one after the other.': 'Die App sucht zuerst Bahnhöfe und baut dann die Runden nacheinander.',
    'Every card is named «From <station> home» and tells you which train to take.': 'Jede Karte heisst «Ab <Bahnhof> nach Hause» und sagt, welchen Zug du nimmst.',
  },
};
