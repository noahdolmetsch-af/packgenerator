// «Für morgen» zählt Touren (Noah «2a» 08.12.2026)
export default {
  title: 'Tomorrow’s card knows your tour',
  lead: 'In the evening the card «For tomorrow» now names the tour that is on tomorrow, instead of saying that tomorrow is open.',
  points: [
    { text: 'When tomorrow is a day of a tour, the card says «Tomorrow: Alpentour» and «Day 3 of 4», with the button «Open the tour»', go: { href: '#/' } },
    { text: 'A tour comes before the weather and before a training session of the week plan', go: { href: '#/' } },
  ],
  small: [{ box: 'fixed', text: 'The card no longer says «Tomorrow is open» when a tour is planned for tomorrow', go: { href: '#/' } }],
  test: [
    'Plan a tour that covers tomorrow (for example four days, starting yesterday), and open Today after 18:00.',
    'The card «For tomorrow» says «Tomorrow: your tour» and «Day 3 of 4 of your tour.»; «Open the tour» leads to the tour.',
  ],
  since: [],
  de: {
    'Tomorrow’s card knows your tour': 'Die Karte «Für morgen» kennt deine Tour',
    'In the evening the card «For tomorrow» now names the tour that is on tomorrow, instead of saying that tomorrow is open.': 'Am Abend nennt die Karte «Für morgen» jetzt die Tour, die morgen läuft, statt zu sagen, dass morgen offen ist.',
    'When tomorrow is a day of a tour, the card says «Tomorrow: Alpentour» and «Day 3 of 4», with the button «Open the tour»': 'Ist morgen ein Tag einer Tour, steht in der Karte «Morgen: Alpentour» und «Tag 3 von 4», mit dem Knopf «Tour öffnen»',
    'A tour comes before the weather and before a training session of the week plan': 'Eine Tour geht vor dem Wetter und vor einer Trainingseinheit aus dem Wochenplan',
    'The card no longer says «Tomorrow is open» when a tour is planned for tomorrow': 'Die Karte sagt nicht mehr «Morgen ist offen», wenn für morgen eine Tour geplant ist',
    'Plan a tour that covers tomorrow (for example four days, starting yesterday), and open Today after 18:00.': 'Plane eine Tour, die morgen einschliesst (zum Beispiel vier Tage, Start gestern), und öffne Heute nach 18 Uhr.',
    'The card «For tomorrow» says «Tomorrow: your tour» and «Day 3 of 4 of your tour.»; «Open the tour» leads to the tour.': 'Die Karte «Für morgen» sagt «Morgen: deine Tour» und «Tag 3 von 4 deiner Tour.»; «Tour öffnen» führt zur Tour.',
  },
};
