// «Tasche lernen» (Noah 23.11.2026 «3a», Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'Learn the usual bag',
  lead: 'When you keep putting a thing into another bag, the app offers to make that bag its usual one.',
  points: [{ text: 'In the card «Ready to go?» the line «Usual bag» names a thing you often pack elsewhere; a tap opens a window with «In future in …» and «Do not ask again»', go: { href: '#/pack' } }],
  test: ['Pack the same thing into another bag than its usual one on three trips and finish their debriefs.', 'Open the packing list of a planned tour with that thing and open the card «Ready to go?»: the line «Usual bag: … packst du oft woanders hin» shows.', 'Tap it, then «In future in …»: the usual bag of the thing is changed; «Undo» in the message brings the old one back.'],
  de: {
    'Learn the usual bag': 'Die übliche Tasche lernen',
    'When you keep putting a thing into another bag, the app offers to make that bag its usual one.': 'Wenn du ein Teil immer wieder in eine andere Tasche legst, schlägt die App vor, diese Tasche zur üblichen zu machen.',
    'In the card «Ready to go?» the line «Usual bag» names a thing you often pack elsewhere; a tap opens a window with «In future in …» and «Do not ask again»': 'In der Karte «Bereit zur Abfahrt?» nennt die Zeile «Übliche Tasche» ein Teil, das du oft woanders hinpackst; ein Tipp öffnet ein Fenster mit «Künftig in: …» und «Nicht mehr fragen»',
    'Pack the same thing into another bag than its usual one on three trips and finish their debriefs.': 'Packe dasselbe Teil auf drei Touren in eine andere als die übliche Tasche und schliesse deren Rückblicke ab.',
    'Open the packing list of a planned tour with that thing and open the card «Ready to go?»: the line «Usual bag: … packst du oft woanders hin» shows.': 'Öffne die Packliste einer geplanten Tour mit diesem Teil und die Karte «Bereit zur Abfahrt?»: die Zeile «Übliche Tasche: … packst du oft woanders hin» erscheint.',
    'Tap it, then «In future in …»: the usual bag of the thing is changed; «Undo» in the message brings the old one back.': 'Tippe darauf, dann auf «Künftig in: …»: die übliche Tasche des Teils ist geändert; «Rückgängig» in der Meldung bringt die alte zurück.',
  },
};
