// «Anrufe im Routenbuch» (Noah 13.12.2026 «jetzt»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Calls».' };
export default {
  ohneBild: 'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.',
  title: 'Calls in the route book',
  lead: 'The book has a new tab «Calls»: whom to phone before the race, and in which order.',
  points: [
    { text: 'The 10 most important calls with the reason and a phone button, in route order', go: WHERE },
    { text: 'A slip with the six questions to ask a hotel', go: WHERE },
    { text: '«Key stops»: places with a long stretch without food, huts, campsites and the top hotels; tick what you have called', go: WHERE },
  ],
  test: [
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Calls».',
    'Tap a phone button at one of the 10 calls: the phone app opens with the number.',
    'Tick a key stop, close the page and open it again: the tick is still there.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Route book», with your book file loaded: tab «Calls».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Routenbuch», mit geladener Buchdatei: Reiter «Anrufe».',
    'The route book lives inside a single race and needs a book file, which the picture tool cannot choose.': 'Das Routenbuch liegt in einem einzelnen Rennen und braucht eine Buchdatei, die das Bilder-Werkzeug nicht wählen kann.',
    'Calls in the route book': 'Anrufe im Routenbuch',
    'The book has a new tab «Calls»: whom to phone before the race, and in which order.': 'Das Buch hat einen neuen Reiter «Anrufe»: wen du vor dem Rennen anrufst, und in welcher Reihenfolge.',
    'The 10 most important calls with the reason and a phone button, in route order': 'Die 10 wichtigsten Anrufe mit Grund und Telefon-Knopf, nach Kilometern',
    'A slip with the six questions to ask a hotel': 'Ein Zettel mit den sechs Fragen an ein Hotel',
    '«Key stops»: places with a long stretch without food, huts, campsites and the top hotels; tick what you have called': '«Schlüsselstopps»: Orte mit langer Strecke ohne Essen, Hütten, Campings und die Top-Hotels; hake ab, was du angerufen hast',
    'Open a race with your book file loaded under Trips › Races, tab «Route book», then the tab «Calls».': 'Öffne unter Touren › Rennen ein Rennen mit geladener Buchdatei, Reiter «Routenbuch», dann den Reiter «Anrufe».',
    'Tap a phone button at one of the 10 calls: the phone app opens with the number.': 'Tippe bei einem der 10 Anrufe auf den Telefon-Knopf: die Telefon-App öffnet sich mit der Nummer.',
    'Tick a key stop, close the page and open it again: the tick is still there.': 'Hake einen Schlüsselstopp ab, schliesse die Seite und öffne sie neu: der Haken ist noch da.',
  },
};
