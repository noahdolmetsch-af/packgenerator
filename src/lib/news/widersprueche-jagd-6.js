// «Widersprüche-Jagd» Runde 6 (Noah 28.12.2026 «fortfahren mit anderen bereichen der app»): Velos, Material, Auswerten, Körper
export default {
  title: 'Two numbers that did not agree now do',
  lead: 'The ride book says what its km are made of, and «your normal» for sleep and HRV is the same number on every page.',
  points: [
    {
      text: 'The ride book of a bike says «The km are the sum of the rides and the counter entries» and counts them: a counter set or changed by hand or by the sync adds km that are no ride',
      go: { href: '#/bikes?tab=care&view=km' },
    },
    {
      text: '«Your normal» for sleep, resting pulse and HRV on Recovery and in the values card is the middle of your last 12 months, the same number as on Check and Evaluate',
      go: { href: '#/flow/rest' },
    },
  ],
  test: [
    'Open the ride book of a bike (Care, then the bike): under the km the sentence names the rides and, if there are any, the counter entries.',
    'Open Training › Recovery and Check › Morning: «your normal» for sleep, resting pulse and HRV is the same number on both.',
  ],
  since: [],
  de: {
    'Two numbers that did not agree now do': 'Zwei Zahlen, die nicht zusammenpassten, stimmen jetzt überein',
    'The ride book says what its km are made of, and «your normal» for sleep and HRV is the same number on every page.': 'Das Fahrten-Buch sagt, woraus seine km bestehen, und «dein Normal» für Schlaf und HFV ist auf jeder Seite dieselbe Zahl.',
    'The ride book of a bike says «The km are the sum of the rides and the counter entries» and counts them: a counter set or changed by hand or by the sync adds km that are no ride': 'Das Fahrten-Buch eines Velos sagt «Die km sind die Summe der Fahrten und der Zähler-Einträge» und zählt sie: Ein von Hand oder vom Abgleich gesetzter Zähler bringt km dazu, die keine Fahrt sind',
    '«Your normal» for sleep, resting pulse and HRV on Recovery and in the values card is the middle of your last 12 months, the same number as on Check and Evaluate': '«Dein Normal» für Schlaf, Ruhepuls und HFV auf Erholung und in der Werte-Karte ist die Mitte deiner letzten 12 Monate, dieselbe Zahl wie in Check und Auswerten',
    'Open the ride book of a bike (Care, then the bike): under the km the sentence names the rides and, if there are any, the counter entries.': 'Öffne Velos › Pflege › dein Velo › Fahrten-Buch: Unter den km nennt der Satz die Fahrten und, falls es welche gibt, die Zähler-Einträge.',
    'Open Training › Recovery and Check › Morning: «your normal» for sleep, resting pulse and HRV is the same number on both.': 'Öffne Training › Erholung und Check › Morgen: «Dein Normal» für Schlaf, Ruhepuls und HFV ist auf beiden dieselbe Zahl.',
  },
};
