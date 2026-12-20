// Roboter-Test 1.11.2026 (Noah «a» on the follow-up): two more stand-alone links get a 44 px tap area
export default {
  title: 'Two small links are easier to tap',
  lead: 'Two links on Me were thinner than a thumb; they now have a full tap area.',
  points: [
    { text: 'The links «Find a date with others» and «More switches by area» are easier to hit', go: { href: '#/me/freunde' } },
  ],
  small: [],
  test: [
    'Open Me › With friends: tap just above or below «Find a date with others: Mini tools». It opens.',
    'Open Me › Quiet › Off: tap just below «More switches by area under Me › Look». It opens.',
  ],
  since: [],
  de: {
    'Two small links are easier to tap': 'Zwei kleine Links sind leichter zu treffen',
    'Two links on Me were thinner than a thumb; they now have a full tap area.': 'Zwei Links auf Ich waren dünner als ein Daumen; jetzt haben sie eine volle Tippfläche.',
    'The links «Find a date with others» and «More switches by area» are easier to hit': 'Die Links «Mit anderen einen Termin finden» und «Weitere Schalter nach Bereich» sind leichter zu treffen',
    'Open Me › With friends: tap just above or below «Find a date with others: Mini tools». It opens.': 'Öffne Ich › Mit Freunden: Tippe knapp über oder unter «Mit anderen einen Termin finden: Mini-Tools». Es öffnet sich.',
    'Open Me › Quiet › Off: tap just below «More switches by area under Me › Look». It opens.': 'Öffne Ich › Ruhig › Aus: Tippe knapp unter «Weitere Schalter nach Bereich unter Ich › Darstellung». Es öffnet sich.',
  },
};
