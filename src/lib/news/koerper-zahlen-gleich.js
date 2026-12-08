// «Eine Rechenstelle für «üblich» und «von 100 Tagen»» (Fund B3 des Gesamtklicktests 07.12.2026; Noah 06.12.2026 «ja» zum Zahlen-Wächter)
export default {
  title: 'The same numbers everywhere',
  lead: 'Your HRV and your sleep now say the same thing on Today and in Auswerten.',
  points: [
    { text: '«Higher than on n of 100 days» counts the same 12 months on Today and in Auswerten, and never says 100', go: { href: '#/auswerten', where: 'Auswerten › Today, the card «Your normal»: «n of 100 days were lower».' } },
    { text: '«Usual» is the middle of your last 12 months on every card, also on «Yesterday»', go: { href: '#/', where: 'Today, «Your body today» and «Yesterday»: «usual …» is the same number.' } },
    { text: 'Your sleep in «Your body today» is exact to the minute, not rounded to 5 minutes', go: { href: '#/', where: 'Today, «Your body today»: sleep as «7 h 01».' } },
  ],
  test: ['Open Today and look at «Your body today»: the HRV and sleep stand next to «usual …».', 'Open Auswerten › Today: «Your normal» says «n of 100 days were lower» with the same number as the line on Today (when it speaks).'],
  since: [],
  de: {
    'The same numbers everywhere': 'Überall dieselben Zahlen',
    'Your HRV and your sleep now say the same thing on Today and in Auswerten.': 'Deine HFV und dein Schlaf sagen auf Heute und in Auswerten jetzt dasselbe.',
    '«Higher than on n of 100 days» counts the same 12 months on Today and in Auswerten, and never says 100': '«Höher als an n von 100 Tagen» zählt auf Heute und in Auswerten dieselben 12 Monate und sagt nie 100',
    'Auswerten › Today, the card «Your normal»: «n of 100 days were lower».': 'Auswerten › Heute, die Karte «Dein Normal»: «n von 100 Tagen waren tiefer».',
    '«Usual» is the middle of your last 12 months on every card, also on «Yesterday»': '«Üblich» ist auf jeder Karte die Mitte deiner letzten 12 Monate, auch auf «Gestern»',
    'Today, «Your body today» and «Yesterday»: «usual …» is the same number.': 'Heute, «Dein Körper heute» und «Gestern»: «üblich …» ist dieselbe Zahl.',
    'Your sleep in «Your body today» is exact to the minute, not rounded to 5 minutes': 'Dein Schlaf in «Dein Körper heute» stimmt auf die Minute, nicht auf 5 Minuten gerundet',
    'Today, «Your body today»: sleep as «7 h 01».': 'Heute, «Dein Körper heute»: Schlaf als «7 h 01».',
    'Open Today and look at «Your body today»: the HRV and sleep stand next to «usual …».': 'Öffne Heute und schau «Dein Körper heute» an: HFV und Schlaf stehen neben «üblich …».',
    'Open Auswerten › Today: «Your normal» says «n of 100 days were lower» with the same number as the line on Today (when it speaks).': 'Öffne Auswerten › Heute: «Dein Normal» sagt «n von 100 Tagen waren tiefer» mit derselben Zahl wie die Zeile auf Heute (wenn sie spricht).',
  },
};
