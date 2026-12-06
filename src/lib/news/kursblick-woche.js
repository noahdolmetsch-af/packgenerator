// «Kursblick» Wochenrückblick, Teil Zahlen (Noah 01.12.2026 «jeden Samstag … in der App», 06.12.2026 «2b»)
export default {
  title: 'Kursblick: the week in numbers',
  lead: 'Kursblick shows what the SMI, a world ETF, gold, silver, platinum, palladium and the dollar did in the last week.',
  points: [
    { text: 'On the start page of Kursblick the card «The week in numbers» shows the change of each value against a week earlier; a move of more than 5 % is named on top', go: { href: '#/kurse', steps: [{ sel: '[data-wochenblick]' }], where: 'In Kursblick, on «Today», below the list' } },
  ],
  small: [
    { box: 'new', text: 'Silver, platinum and palladium each have their own row; the prices stay on the device for offline use' },
  ],
  test: ['Open Kursblick: below the list stands «The week in numbers» with seven rows, each with a percent and a small line.', 'A value that moved by more than 5 % in the week is named in the sentence at the top of the card.'],
  since: [],
  ohneBild: 'The card needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the project chat.',
  de: {
    'Kursblick: the week in numbers': 'Kursblick: die Woche in Zahlen',
    'Kursblick shows what the SMI, a world ETF, gold, silver, platinum, palladium and the dollar did in the last week.': 'Kursblick zeigt, was der SMI, ein Welt-ETF, Gold, Silber, Platin, Palladium und der Dollar in der letzten Woche gemacht haben.',
    'On the start page of Kursblick the card «The week in numbers» shows the change of each value against a week earlier; a move of more than 5 % is named on top': 'Auf der Startseite von Kursblick zeigt die Karte «Die Woche in Zahlen» die Veränderung jedes Werts gegenüber einer Woche davor; eine Bewegung von mehr als 5 % steht oben im Satz',
    'In Kursblick, on «Today», below the list': 'In Kursblick auf «Heute», unter der Liste',
    'Silver, platinum and palladium each have their own row; the prices stay on the device for offline use': 'Silber, Platin und Palladium haben je eine eigene Zeile; die Kurse bleiben auf dem Gerät und sind auch offline da',
    'Open Kursblick: below the list stands «The week in numbers» with seven rows, each with a percent and a small line.': 'Öffne Kursblick: Unter der Liste steht «Die Woche in Zahlen» mit sieben Zeilen, je mit einem Prozentwert und einer kleinen Linie.',
    'A value that moved by more than 5 % in the week is named in the sentence at the top of the card.': 'Ein Wert, der sich in der Woche um mehr als 5 % bewegt hat, steht im Satz oben auf der Karte.',
  },
};
