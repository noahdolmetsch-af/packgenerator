// «Einkehr entlang der ganzen Strecke» (Noah 20.12.2026): die Orte kamen vor allem vom Anfang der Strecke; jetzt über die ganze Tour.
export default {
  title: 'Stops along the whole tour, not only at the start',
  lead: 'A stop on the way now finds places over the whole tour and shows them spread along the way, not only the ones near the start.',
  points: [
    { text: 'The short list shows six places spread over the whole tour: one from every part of the way, open ones and your stars first', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
    { text: 'A town at the start no longer pushes out the places further on, and a long tour in a town no longer ends with «no place known»', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour › A stop on the way.' } },
  ],
  test: ['Open Tour suggestions and a tour that starts in a town (for example «Interlaken → Adelboden»), scroll to «A stop on the way»: the six places lie at very different km, up to the end of the tour.', 'Tap «Show all»: every place stands by km, also places after half of the tour.'],
  since: [],
  de: {
    'Stops along the whole tour, not only at the start': 'Einkehr entlang der ganzen Tour, nicht nur am Anfang',
    'A stop on the way now finds places over the whole tour and shows them spread along the way, not only the ones near the start.': '«Eine Einkehr unterwegs» findet jetzt Orte über die ganze Tour und zeigt sie über die Strecke verteilt, nicht nur die beim Start.',
    'The short list shows six places spread over the whole tour: one from every part of the way, open ones and your stars first': 'Die kurze Liste zeigt sechs Orte über die ganze Tour verteilt: einen aus jedem Abschnitt, offene und deine Sterne zuerst.',
    'Tour suggestions › a tour › A stop on the way.': 'Tourenvorschläge › eine Tour › Eine Einkehr unterwegs.',
    'A town at the start no longer pushes out the places further on, and a long tour in a town no longer ends with «no place known»': 'Eine Stadt am Start verdrängt die Orte weiter hinten nicht mehr, und eine lange Tour durch eine Stadt endet nicht mehr mit «kein Ort bekannt».',
    'Open Tour suggestions and a tour that starts in a town (for example «Interlaken → Adelboden»), scroll to «A stop on the way»: the six places lie at very different km, up to the end of the tour.': 'Öffne die Tourenvorschläge und eine Tour, die in einer Stadt beginnt (zum Beispiel «Interlaken → Adelboden»), und scrolle zu «Eine Einkehr unterwegs»: Die sechs Orte liegen bei ganz verschiedenen km, bis zum Ende der Tour.',
    'Tap «Show all»: every place stands by km, also places after half of the tour.': 'Tippe auf «Alle zeigen»: Jeder Ort steht nach km da, auch Orte nach der Hälfte der Tour.',
  },
};
