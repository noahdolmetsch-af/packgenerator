// Packen lernt (Noah 30.11.2026 «1a 2a 3a 4a 5a»; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Packing learns',
  lead: 'At the top of the packing list a card suggests what to leave out and what to take along, learned from your last trips of the same kind.',
  points: [
    { text: 'What was not used on 3 trips of the same kind in a row can be left out, from 20 g, with the reason and the weight; «Leave out» or «Keep»', go: { href: '#/pack' } },
    { text: 'What was missing on 2 of the last 3 trips of the same kind can be taken along with one tap; «No» hides it', go: { href: '#/pack' } },
    { text: 'Nothing changes by itself, and every change offers «Undo» for 8 seconds. The old «Ballast» line under Plan is part of the card now', go: { href: '#/pack' } },
  ],
  test: ['Open a trip whose last three trips of the same kind did not use the same item (for example one day long): the card «Packing learns» stands at the top of the packing list.', 'Tap «Leave out»: the item leaves the list and the line says how much lighter it is; «Undo» brings it back.'],
  de: {
    'Packing learns': 'Packen lernt',
    'At the top of the packing list a card suggests what to leave out and what to take along, learned from your last trips of the same kind.': 'Oben in der Packliste schlägt eine Karte vor, was du weglassen und was du mitnehmen kannst, gelernt aus deinen letzten Touren der gleichen Art.',
    'What was not used on 3 trips of the same kind in a row can be left out, from 20 g, with the reason and the weight; «Leave out» or «Keep»': 'Was auf 3 gleichartigen Touren hintereinander nicht gebraucht wurde, kannst du weglassen, ab 20 g, mit Grund und Gewicht; «Weglassen» oder «Behalten»',
    'What was missing on 2 of the last 3 trips of the same kind can be taken along with one tap; «No» hides it': 'Was auf 2 der letzten 3 gleichartigen Touren gefehlt hat, nimmst du mit einem Tipp dazu; «Nein» blendet es aus',
    'Nothing changes by itself, and every change offers «Undo» for 8 seconds. The old «Ballast» line under Plan is part of the card now': 'Nichts ändert sich von selbst, und jede Änderung bietet 8 Sekunden lang «Rückgängig» an. Die alte Zeile «Ballast» unter Planen ist jetzt Teil der Karte',
    'Open a trip whose last three trips of the same kind did not use the same item (for example one day long): the card «Packing learns» stands at the top of the packing list.': 'Öffne eine Tour, bei der die letzten drei gleichartigen Touren dasselbe Teil nicht gebraucht haben (zum Beispiel eintägige): Oben in der Packliste steht die Karte «Packen lernt».',
    'Tap «Leave out»: the item leaves the list and the line says how much lighter it is; «Undo» brings it back.': 'Tippe «Weglassen»: Das Teil verlässt die Liste, die Zeile sagt, wie viel leichter es wird; «Rückgängig» holt es zurück.',
  },
};
