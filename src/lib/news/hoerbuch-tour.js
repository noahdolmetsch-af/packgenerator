// «Hörbuch für die Tour» (Noah 21.12.2026, Idee 1 von «Hörbücher ausbauen», Antworten «1b 2c 3b 4a 5b»).
export default {
  title: 'An audiobook for your tour',
  lead: 'When a tour starts within a week, Audiobooks shows books that fit the ride on top, and one tap keeps the chapters for the ride on your phone.',
  points: [
    { text: 'Shelf «Fits your tour …» on top: books about as long as the ride first, long ones say «Enough for 3 rides»', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › on top, with a tour within 7 days.' } },
    { text: 'In the book\'s window: «Save for the tour» keeps as many chapters on the phone as the ride lasts', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › a cover on the tour shelf.' } },
    { text: 'The card «Ready for today?» suggests an audiobook for the ride when none is going on', go: { href: '#/ride', where: 'Tour day › card «Ready for today?».' } },
  ],
  test: [
    'Plan a tour for the day after tomorrow, then Me › Listen › Audiobooks: on top «Fits your tour on …».',
    'Tap a cover there: the window says «For your tour on …»; tap «Save for the tour»: the chapters are on the phone.',
  ],
  since: [],
  de: {
    'An audiobook for your tour': 'Ein Hörbuch für deine Tour',
    'When a tour starts within a week, Audiobooks shows books that fit the ride on top, and one tap keeps the chapters for the ride on your phone.': 'Startet eine Tour in der nächsten Woche, zeigt Hörbücher oben die Bücher, die zur Fahrt passen, und ein Tipp lädt die Kapitel für die Fahrt aufs Handy.',
    'Shelf «Fits your tour …» on top: books about as long as the ride first, long ones say «Enough for 3 rides»': 'Regal «Passt zu deiner Tour …» oben: Bücher etwa so lang wie die Fahrt zuerst, lange sagen «Reicht für 3 Fahrten»',
    'Me › Listen › Audiobooks › on top, with a tour within 7 days.': 'Ich › Hören › Hörbücher › oben, mit einer Tour in den nächsten 7 Tagen.',
    "In the book's window: «Save for the tour» keeps as many chapters on the phone as the ride lasts": 'Im Fenster des Buchs: «Für die Tour aufs Handy laden» lädt so viele Kapitel, wie die Fahrt dauert',
    'Me › Listen › Audiobooks › a cover on the tour shelf.': 'Ich › Hören › Hörbücher › ein Titelbild im Regal der Tour.',
    'The card «Ready for today?» suggests an audiobook for the ride when none is going on': 'Die Karte «Bereit für heute?» schlägt ein Hörbuch für die Fahrt vor, wenn keines läuft',
    'Tour day › card «Ready for today?».': 'Tourtag › Karte «Bereit für heute?».',
    'Plan a tour for the day after tomorrow, then Me › Listen › Audiobooks: on top «Fits your tour on …».': 'Eine Tour für übermorgen planen, dann Ich › Hören › Hörbücher: oben «Passt zu deiner Tour am …».',
    'Tap a cover there: the window says «For your tour on …»; tap «Save for the tour»: the chapters are on the phone.': 'Dort ein Titelbild tippen: Das Fenster sagt «Für deine Tour am …»; «Für die Tour aufs Handy laden» tippen: Die Kapitel sind auf dem Handy.',
  },
};
