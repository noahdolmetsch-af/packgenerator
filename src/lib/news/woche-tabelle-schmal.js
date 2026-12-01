// «Ältere Wochen» passt auf ein 320-px-Handy (Befund des Nachtlaufs 01.12.2026, Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Older weeks fit a narrow phone',
  lead: 'The table «Older weeks» in the week in review no longer pushes the page wider on a very narrow phone: it scrolls inside its card.',
  points: [
    { text: 'On a very narrow phone the table of the older weeks scrolls sideways inside its card, so the whole page stays in place', go: { href: '#/auswerten/woche', where: 'Auswerten › Week › Week in review: scroll down to «Older weeks».' } },
  ],
  small: [],
  test: [
    'On a very narrow phone open the week in review and scroll to «Older weeks»: the page does not move sideways. Swipe the table: all six columns can be reached.',
    'On a normal phone and on the computer the table looks as before.',
  ],
  since: [],
  de: {
    'Older weeks fit a narrow phone': 'Ältere Wochen passen auf ein schmales Handy',
    'The table «Older weeks» in the week in review no longer pushes the page wider on a very narrow phone: it scrolls inside its card.': 'Die Tabelle «Ältere Wochen» im Wochenrückblick macht die Seite auf einem sehr schmalen Handy nicht mehr breiter: sie scrollt in ihrer Karte.',
    'On a very narrow phone the table of the older weeks scrolls sideways inside its card, so the whole page stays in place': 'Auf einem sehr schmalen Handy scrollt die Tabelle der älteren Wochen in ihrer Karte zur Seite, die ganze Seite bleibt an ihrem Platz',
    'Auswerten › Week › Week in review: scroll down to «Older weeks».': 'Auswerten › Woche › Wochenrückblick: scrolle zu «Ältere Wochen».',
    'On a very narrow phone open the week in review and scroll to «Older weeks»: the page does not move sideways. Swipe the table: all six columns can be reached.': 'Öffne auf einem sehr schmalen Handy den Wochenrückblick und scrolle zu «Ältere Wochen»: die Seite bewegt sich nicht zur Seite. Wische über die Tabelle: alle sechs Spalten sind erreichbar.',
    'On a normal phone and on the computer the table looks as before.': 'Auf einem normalen Handy und am Computer sieht die Tabelle aus wie vorher.',
  },
};
