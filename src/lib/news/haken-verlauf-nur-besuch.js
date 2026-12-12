// Fund F-16 (impeccable-Test 10.12.2026): the link «Tick history» left the cards open for good
export default {
  title: 'Tick history opens only for this visit',
  lead: 'The link «Tick history» after a tick no longer leaves Auswerten › Woche open for good.',
  points: [
    { text: 'After the jump to «Tick history» the cards fold again when you leave the page, so the page is as short as before', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-wochenrueckblick]' }] } },
  ],
  small: [],
  test: [
    'On Heute tick an activity and tap «Tick history» in the message: the card is open.',
    'Go back to Heute and open Auswerten › Woche again: «More» and the card are folded again, as before.',
  ],
  since: [],
  ohneBild: 'The state comes back to what it was; nothing new to look at. Test AN-4 (tests/e2e/abhaken-naechstes.spec.js) checks it.',
  de: {
    'Tick history opens only for this visit': 'Der Haken-Verlauf öffnet sich nur für diesen Besuch',
    'The link «Tick history» after a tick no longer leaves Auswerten › Woche open for good.': 'Der Link «Haken-Verlauf» nach dem Abhaken lässt Auswerten › Woche nicht mehr dauerhaft offen.',
    'After the jump to «Tick history» the cards fold again when you leave the page, so the page is as short as before': 'Nach dem Sprung zum «Haken-Verlauf» klappen die Karten wieder zu, sobald du die Seite verlässt: die Seite ist so kurz wie vorher',
    'On Heute tick an activity and tap «Tick history» in the message: the card is open.': 'Hake auf Heute eine Aktivität ab und tippe in der Meldung auf «Haken-Verlauf»: die Karte ist offen.',
    'Go back to Heute and open Auswerten › Woche again: «More» and the card are folded again, as before.': 'Geh zurück auf Heute und öffne Auswerten › Woche neu: «Mehr dazu» und die Karte sind wieder zu, wie vorher.',
  },
};
