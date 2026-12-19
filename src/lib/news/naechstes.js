// Ein «Als Nächstes» pro Tour (Noah 30.11.2026 «1a», Gesamttest; Thread «Packen nach Taschen am Bike ausbauen»)
export default {
  title: 'One next step for each tour',
  lead: 'Heute, Tours and the tour page now say the same thing about what comes next.',
  points: [
    { text: 'The button on the tour page and on the cards of Tours says «Go on with …» and names the next open step of the tour path, like «My tour» on Heute', go: { href: '#/trips' } },
    { text: 'The step opens its own place: route, weather and the other rows of the tour page jump to their card, packing opens the packing list', go: { href: '#/trips' } },
  ],
  test: ['Open Tours: the card of a planned tour says «Go on with …» and names the same step as the card «My tour» on Heute.', 'Open the same tour: the main button below the title says the same words; a tap leads to the card or the page of that step.'],
  de: {
    'One next step for each tour': 'Ein «Als Nächstes» pro Tour',
    'Heute, Tours and the tour page now say the same thing about what comes next.': 'Heute, Touren und die Tour-Seite sagen jetzt dasselbe, was als Nächstes kommt.',
    'The button on the tour page and on the cards of Tours says «Go on with …» and names the next open step of the tour path, like «My tour» on Heute': 'Der Knopf auf der Tour-Seite und auf den Karten bei Touren sagt «Weiter mit …» und nennt den nächsten offenen Schritt des Tour-Pfads, wie «Meine Tour» auf Heute',
    'The step opens its own place: route, weather and the other rows of the tour page jump to their card, packing opens the packing list': 'Der Schritt öffnet seinen eigenen Ort: Route, Wetter und die anderen Zeilen der Tour-Seite springen zu ihrer Karte, Packen öffnet die Packliste',
    'Open Tours: the card of a planned tour says «Go on with …» and names the same step as the card «My tour» on Heute.': 'Öffne Touren: Die Karte einer geplanten Tour sagt «Weiter mit …» und nennt denselben Schritt wie die Karte «Meine Tour» auf Heute.',
    'Open the same tour: the main button below the title says the same words; a tap leads to the card or the page of that step.': 'Öffne dieselbe Tour: Der Hauptknopf unter dem Titel sagt dasselbe; ein Tipp führt zur Karte oder Seite dieses Schritts.',
  },
};
