// «Demnächst» on the page Workshop (Noah «1 a b c» 01.01.2027, Idee b): what falls due soon and about what it costs
export default {
  title: 'What comes next, and what it costs',
  lead: 'Under the order on the page Workshop a closed line «Coming up» shows what falls due on your bikes in the next weeks and about what the shop will charge, from your own receipts.',
  points: [
    { text: '«Coming up» lists the jobs that are close (a fork service in three weeks, sealant in ten days) per bike, with the date and how many days are left', go: { href: '#/bikes?tab=shop', where: 'Workshop, under «Order for the bike shop»: «Coming up».' } },
    { text: 'Every job shows what the shop charged you last time and when; without a receipt it says «no price yet». The line adds it up: «about CHF …»', go: { href: '#/bikes?tab=shop', where: 'Workshop › Coming up, open the line.' } },
    { text: 'What you do yourself at home, the waxing of the chain and what is already in the order do not appear. A row opens the care page of the bike', go: { href: '#/bikes?tab=shop', where: 'Workshop › Coming up › a row.' } },
  ],
  test: [
    'Open Workshop: under the order there is a closed line «Demnächst» with a number (only if something is close).',
    'Open the line: per job the date, the days left and «etwa CHF …, zuletzt …».',
    'Tap a row: the care page of the bike opens.',
  ],
  since: [],
  de: {
    'What comes next, and what it costs': 'Was als Nächstes kommt und was es kostet',
    'Under the order on the page Workshop a closed line «Coming up» shows what falls due on your bikes in the next weeks and about what the shop will charge, from your own receipts.': 'Unter dem Auftrag auf der Seite Werkstatt zeigt eine geschlossene Zeile «Demnächst», was in den nächsten Wochen an deinen Velos fällig wird und was die Werkstatt etwa verlangt, aus deinen eigenen Quittungen.',
    '«Coming up» lists the jobs that are close (a fork service in three weeks, sealant in ten days) per bike, with the date and how many days are left': '«Demnächst» führt die Arbeiten auf, die nah sind (Gabel-Service in drei Wochen, Dichtmilch in zehn Tagen), je Velo, mit Datum und den Tagen, die noch bleiben',
    'Workshop, under «Order for the bike shop»: «Coming up».': 'Werkstatt, unter «Auftrag für den Velomech»: «Demnächst».',
    'Every job shows what the shop charged you last time and when; without a receipt it says «no price yet». The line adds it up: «about CHF …»': 'Jede Arbeit zeigt, was die Werkstatt dir letztes Mal berechnet hat und wann; ohne Quittung steht «noch kein Preis». Die Zeile rechnet es zusammen: «etwa CHF …»',
    'Workshop › Coming up, open the line.': 'Werkstatt › Demnächst, die Zeile öffnen.',
    'What you do yourself at home, the waxing of the chain and what is already in the order do not appear. A row opens the care page of the bike': 'Was du selbst zu Hause machst, das Wachsen der Kette und was schon im Auftrag steht, kommt nicht vor. Eine Zeile öffnet die Pflegeseite des Velos',
    'Workshop › Coming up › a row.': 'Werkstatt › Demnächst › eine Zeile.',
    'Open Workshop: under the order there is a closed line «Demnächst» with a number (only if something is close).': 'Öffne Werkstatt: unter dem Auftrag steht eine geschlossene Zeile «Demnächst» mit einer Zahl (nur wenn etwas nah ist).',
    'Open the line: per job the date, the days left and «etwa CHF …, zuletzt …».': 'Öffne die Zeile: je Arbeit das Datum, die Tage, die bleiben, und «etwa CHF …, zuletzt …».',
    'Tap a row: the care page of the bike opens.': 'Tippe eine Zeile an: die Pflegeseite des Velos öffnet sich.',
  },
};
