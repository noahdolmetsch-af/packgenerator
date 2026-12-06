// «Auf Kurs» only when the forecast reaches (Noah 06.12.2026 «Weiter», Gesamtklicktest B4)
export default {
  title: 'On course only when the pace reaches',
  lead: 'A challenge says «On course» only when the pace of the days so far reaches all days. Otherwise it says «A little behind», calmly, never red.',
  points: [
    { text: 'Outdoors and your own challenges say «On course» only when the forecast reaches all days; Goals at a glance says the same word', go: { href: '#/', steps: [{ sel: '[data-outdoor-card]' }], where: 'Today, the card Outdoors, the quiet line under the days.' } },
  ],
  small: [{ box: 'new', text: '«A little behind» comes with the sentence «Every day that counts helps»' }],
  test: [
    'On Today open the card Outdoors of a running challenge with missed days: the line says «A little behind», in amber, with the forecast under it.',
    'Open Training › Goals: Outdoors shows the same word.',
  ],
  since: [],
  de: {
    'On course only when the pace reaches': 'Auf Kurs nur, wenn das Tempo reicht',
    'A challenge says «On course» only when the pace of the days so far reaches all days. Otherwise it says «A little behind», calmly, never red.': 'Eine Challenge sagt «Auf Kurs» nur, wenn das Tempo der bisherigen Tage alle Tage erreicht. Sonst sagt sie «Etwas dahinter», ruhig und nie rot.',
    'Outdoors and your own challenges say «On course» only when the forecast reaches all days; Goals at a glance says the same word': 'Draussen und deine eigenen Challenges sagen «Auf Kurs» nur, wenn die Hochrechnung alle Tage erreicht; Ziele im Blick sagt dasselbe Wort',
    'Today, the card Outdoors, the quiet line under the days.': 'Heute, die Karte Draussen, die ruhige Zeile unter den Tagen.',
    '«A little behind» comes with the sentence «Every day that counts helps»': '«Etwas dahinter» kommt mit dem Satz «Jeder Tag, der zählt, hilft»',
    'On Today open the card Outdoors of a running challenge with missed days: the line says «A little behind», in amber, with the forecast under it.': 'Öffne auf Heute die Karte Draussen einer laufenden Challenge mit verpassten Tagen: Die Zeile sagt «Etwas dahinter», in Bernstein, mit der Hochrechnung darunter.',
    'Open Training › Goals: Outdoors shows the same word.': 'Öffne Training › Ziele: Draussen zeigt dasselbe Wort.',
  },
};
