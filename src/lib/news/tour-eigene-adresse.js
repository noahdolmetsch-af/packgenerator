// «Jede Tour, eine eigene Adresse» (Noah 27.12.2026, Thread «Planungsseite zeigt falsche Tour reparieren»): Tour-Pfad, Mitteilungen und Notizen öffnen die Seite der richtigen Tour
export default {
  title: 'Every tour opens its own page',
  lead: 'A row of the tour path, a reminder or a note linked to a tour now opens the page of that tour, not the one you opened last.',
  points: [
    { text: 'In the tour path every row (goal, route, weather, arrival and stay, stages, food and drink, packing) opens the page of this tour', go: { href: '#/trips/pfad', where: 'On the tour path of a tour you did not open last: tap «Arrival and stay».' } },
    { text: 'A reminder (rain, weather, light) and a note linked to a tour open that tour', go: { href: '#/pack', where: 'Tap a reminder of a tour on the phone, or the tour chip in a note.' } },
  ],
  small: [],
  test: [
    'Plan two tours. Open the first one, then the tour path of the second.',
    'Tap «Arrival and stay»: the page shows the second tour, with its route and date.',
  ],
  since: [],
  de: {
    'Every tour opens its own page': 'Jede Tour öffnet ihre eigene Seite',
    'A row of the tour path, a reminder or a note linked to a tour now opens the page of that tour, not the one you opened last.': 'Eine Zeile des Tour-Pfads, eine Erinnerung oder eine Notiz, die zu einer Tour gehört, öffnet jetzt die Seite dieser Tour und nicht die zuletzt geöffnete.',
    'In the tour path every row (goal, route, weather, arrival and stay, stages, food and drink, packing) opens the page of this tour': 'Im Tour-Pfad öffnet jede Zeile (Ziel, Route, Wetter, Anreise und Unterkunft, Etappen, Essen und Trinken, Packen) die Seite dieser Tour',
    'On the tour path of a tour you did not open last: tap «Arrival and stay».': 'Im Tour-Pfad einer Tour, die du nicht zuletzt geöffnet hast: Tippe auf «Anreise und Unterkunft».',
    'A reminder (rain, weather, light) and a note linked to a tour open that tour': 'Eine Erinnerung (Regen, Wetter, Licht) und eine mit einer Tour verbundene Notiz öffnen diese Tour',
    'Tap a reminder of a tour on the phone, or the tour chip in a note.': 'Tippe am Handy auf eine Erinnerung zu einer Tour oder in einer Notiz auf den Chip der Tour.',
    'Plan two tours. Open the first one, then the tour path of the second.': 'Plane zwei Touren. Öffne die erste, dann den Tour-Pfad der zweiten.',
    'Tap «Arrival and stay»: the page shows the second tour, with its route and date.': 'Tippe auf «Anreise und Unterkunft»: Die Seite zeigt die zweite Tour mit ihrer Route und ihrem Datum.',
  },
};
