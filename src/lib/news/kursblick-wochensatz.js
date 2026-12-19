// «Kursblick» ruhiger Wochensatz (Noah «1a 2a 3a 4a 5b» 19.12.2026, thread «Kursblick mit ruhigem Wochensatz»): oben im Kursblick ein Satz der Woche
export default {
  title: 'Kursblick: one calm sentence a week',
  lead: 'At the top of Kursblick one sentence now says what moved in the week, Friday to Friday, and a quieter one says how your own things stand.',
  points: [
    {
      text: 'At the top of Kursblick stands «The week to Friday, …» with one sentence: a big move, a year high or low, a run of weeks, or simply a calm week; it stays the same from Saturday to Friday',
      go: { href: '#/kurse', steps: [{ sel: '[data-wochensatz]' }], where: 'In Kursblick, on «Today», at the very top' },
    },
    {
      text: 'Below it a quieter sentence about your own things: a goal that is reached or nearly reached, else gold against your reference day; it is worked out only on this device',
      go: { href: '#/kurse', steps: [{ sel: '[data-wochensatz]' }], where: 'In Kursblick, on «Today», at the very top' },
    },
    {
      text: '«Earlier weeks» opens the sentences of the eight weeks before; the card «The week in numbers» now counts the same Friday-to-Friday week',
      go: { href: '#/kurse', steps: [{ sel: '[data-wochensatz-frueher] summary' }], where: 'In Kursblick, on «Today», in the sentence of the week' },
    },
  ],
  small: [{ box: 'nicer', text: 'Fixed rules, no AI, no message to the phone; only observations, no advice' }],
  test: [
    'Open Kursblick: at the very top stands «The week to Friday, …» with one sentence about the markets and, smaller, one about your gold or your goals.',
    'Tap «Earlier weeks»: eight earlier weeks open, newest first, each with its own sentence.',
    'Scroll to «The week in numbers»: the card counts the same week, Friday against the Friday before.',
  ],
  since: [],
  ohneBild: 'The sentence needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Kursblick: one calm sentence a week': 'Kursblick: ein ruhiger Satz pro Woche',
    'At the top of Kursblick one sentence now says what moved in the week, Friday to Friday, and a quieter one says how your own things stand.': 'Oben im Kursblick sagt jetzt ein Satz, was sich in der Woche bewegt hat, von Freitag bis Freitag, und ein leiserer, wie es bei deinen eigenen Sachen steht.',
    'At the top of Kursblick stands «The week to Friday, …» with one sentence: a big move, a year high or low, a run of weeks, or simply a calm week; it stays the same from Saturday to Friday': 'Ganz oben im Kursblick steht «Die Woche bis Freitag, …» mit einem Satz: eine grosse Bewegung, ein Hoch oder Tief seit einem Jahr, mehrere Wochen in Folge oder einfach eine ruhige Woche; er bleibt von Samstag bis Freitag gleich',
    'In Kursblick, on «Today», at the very top': 'Im Kursblick auf «Tageskurse», ganz oben',
    'Below it a quieter sentence about your own things: a goal that is reached or nearly reached, else gold against your reference day; it is worked out only on this device': 'Darunter ein leiserer Satz zu deinen eigenen Sachen: ein Ziel, das erreicht oder fast erreicht ist, sonst Gold gegenüber deinem Referenztag; gerechnet wird nur auf diesem Gerät',
    '«Earlier weeks» opens the sentences of the eight weeks before; the card «The week in numbers» now counts the same Friday-to-Friday week': '«Frühere Wochen» öffnet die Sätze der acht Wochen davor; die Karte «Die Woche in Zahlen» zählt jetzt dieselbe Woche von Freitag bis Freitag',
    'In Kursblick, on «Today», in the sentence of the week': 'Im Kursblick auf «Tageskurse», im Satz der Woche',
    'Fixed rules, no AI, no message to the phone; only observations, no advice': 'Feste Regeln, keine KI, keine Mitteilung aufs Handy; nur Beobachtungen, keine Beratung',
    'Open Kursblick: at the very top stands «The week to Friday, …» with one sentence about the markets and, smaller, one about your gold or your goals.': 'Öffne Kursblick: Ganz oben steht «Die Woche bis Freitag, …» mit einem Satz zu den Märkten und, kleiner, einem zu deinem Gold oder deinen Zielen.',
    'Tap «Earlier weeks»: eight earlier weeks open, newest first, each with its own sentence.': 'Tippe auf «Frühere Wochen»: Acht frühere Wochen gehen auf, die neuste zuerst, jede mit ihrem eigenen Satz.',
    'Scroll to «The week in numbers»: the card counts the same week, Friday against the Friday before.': 'Scrolle zu «Die Woche in Zahlen»: Die Karte zählt dieselbe Woche, Freitag gegen den Freitag davor.',
  },
};
