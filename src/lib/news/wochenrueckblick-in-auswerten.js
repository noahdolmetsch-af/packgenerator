// «Planen und Rückschau vereinen» 3a (Noah 27.11.2026 «1b 2b 3a 4a 5a», Thread «Abhaken auf einen Blick verbessern», Schritt 1)
export default {
  title: 'The week in review moved to Auswerten',
  lead: 'The week in review now closes Auswerten › Woche, below the analyses of your ticks: one place for looking back.',
  points: [
    { text: 'On Auswerten › Woche, scroll down: the week in review with its own switch for the weeks (‹ ›)', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-wochenrueckblick]' }] } },
    { text: 'The old address and every link to «Week in review» lead there; nothing was removed', go: { href: '#/flow', steps: [{ sel: '[data-to-review]' }] } },
  ],
  small: [{ box: 'new', text: 'The pages with the numbers behind an observation stay where they were.' }],
  test: [
    'On Active under «This week» tap «Week in review»: Auswerten › Woche opens, the week in review is at the end of the page.',
    'In the week in review tap ‹: the week before opens, the report above keeps its own period.',
  ],
  since: [],
  de: {
    'The week in review moved to Auswerten': 'Der Wochenrückblick ist nach Auswerten umgezogen',
    'The week in review now closes Auswerten › Woche, below the analyses of your ticks: one place for looking back.': 'Der Wochenrückblick steht jetzt am Ende von Auswerten › Woche, unter den Auswertungen deiner Haken: ein Ort zum Zurückschauen.',
    'On Auswerten › Woche, scroll down: the week in review with its own switch for the weeks (‹ ›)': 'Scrolle in Auswerten › Woche nach unten: der Wochenrückblick mit eigenem Schalter für die Wochen (‹ ›)',
    'The old address and every link to «Week in review» lead there; nothing was removed': 'Die alte Adresse und jeder Link zum «Wochenrückblick» führen dorthin; nichts wurde entfernt',
    'The pages with the numbers behind an observation stay where they were.': 'Die Seiten mit den Zahlen hinter einer Beobachtung bleiben, wo sie waren.',
    'On Active under «This week» tap «Week in review»: Auswerten › Woche opens, the week in review is at the end of the page.': 'Tippe auf Aktiv unter «Diese Woche» auf «Wochenrückblick»: Auswerten › Woche öffnet sich, der Wochenrückblick steht am Ende der Seite.',
    'In the week in review tap ‹: the week before opens, the report above keeps its own period.': 'Tippe im Wochenrückblick auf ‹: die Woche davor öffnet sich, der Bericht darüber behält seinen eigenen Zeitraum.',
  },
};
