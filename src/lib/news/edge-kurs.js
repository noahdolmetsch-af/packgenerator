// «An den Edge schicken» für jede Tour (Noah «1 2 4 5» 16.12.2026, Ausbau der Routenplanung, Idee 5).
export default {
  title: 'Send any tour to the Edge',
  lead: 'A FIT course with the places to eat and the turns, on the suggestion page and on every round.',
  points: [
    { text: 'On the page of a suggestion, of your own route and under «Places to eat», «Send to the Edge» saves the tour as a FIT course with the places to eat and the turns as course points', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › a tour › Places to eat › Send to the Edge.' } },
    { text: 'Every card of «Round for me» has the same button', go: { href: '#/trips/vorschlaege', where: 'Trip suggestions › Round for me › a round › Send to the Edge.' } },
  ],
  test: ['Open a tour in Trip suggestions and scroll to the places to eat.', 'Tap «Send to the Edge»: a .fit file is saved, with the number of course points above it.', 'Copy the file into the folder «NewFiles» of the Edge: it announces the places and shows an arrow before each turn.'],
  since: [],
  de: {
    'Send any tour to the Edge': 'Jede Tour an den Edge schicken',
    'A FIT course with the places to eat and the turns, on the suggestion page and on every round.': 'Ein FIT-Kurs mit Einkehr-Orten und Abbiegepunkten, auf der Vorschlags-Seite und bei jeder Runde.',
    'On the page of a suggestion, of your own route and under «Places to eat», «Send to the Edge» saves the tour as a FIT course with the places to eat and the turns as course points': 'Auf der Seite eines Vorschlags und deiner eigenen Route speichert «An den Edge schicken» die Tour als FIT-Kurs, mit den Einkehr-Orten und den Abbiegepunkten als Kurspunkte.',
    'Trip suggestions › a tour › Places to eat › Send to the Edge.': 'Tourenvorschläge › eine Tour › Einkehr › An den Edge schicken.',
    'Every card of «Round for me» has the same button': 'Jede Karte von «Runde für mich» hat denselben Knopf.',
    'Trip suggestions › Round for me › a round › Send to the Edge.': 'Tourenvorschläge › Runde für mich › eine Runde › An den Edge schicken.',
    'Open a tour in Trip suggestions and scroll to the places to eat.': 'Öffne eine Tour in den Tourenvorschlägen und scrolle zur Einkehr.',
    'Tap «Send to the Edge»: a .fit file is saved, with the number of course points above it.': 'Tippe auf «An den Edge schicken»: Eine .fit-Datei wird gespeichert, darunter steht die Zahl der Kurspunkte.',
    'Copy the file into the folder «NewFiles» of the Edge: it announces the places and shows an arrow before each turn.': 'Kopiere die Datei in den Ordner «NewFiles» des Edge: Er meldet die Orte und zeigt vor jeder Abbiegung einen Pfeil.',
  },
};
