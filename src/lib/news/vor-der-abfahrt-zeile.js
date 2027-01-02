// «Vor der Abfahrt» im Tour-Stand (Noah «1-5a» 02.01.2027, Thread «Optimalen Ablauf der Tourenplanung skizzieren»)
// Ohne Bild: die Zeile steht in der geschlossenen Zeile «Schritt n von 4» der Tour-Seite und braucht eine geplante Tour.
export default {
  title: 'The tour page leads to «Before you leave»',
  lead: 'Under «Preparing» on the tour page there is now a quiet line «Before you leave». It opens the one sheet for the tour day.',
  points: [
    { text: 'On a planned tour, open «Step n of 4» and look under «Preparing»: «Before you leave» opens the sheet with route, tickets and emergency numbers', go: { href: '#/trips', where: 'Trips › a planned tour › the closed line «Step n of 4» › Preparing.' } },
  ],
  test: [
    'Open a planned bike tour with a start day and tap the line «Step n of 4».',
    'Under «Preparing» tap «Before you leave»: the sheet for the tour day opens with this tour.',
  ],
  since: [],
  de: {
    'The tour page leads to «Before you leave»': 'Die Tour-Seite führt zu «Vor der Abfahrt»',
    'Under «Preparing» on the tour page there is now a quiet line «Before you leave». It opens the one sheet for the tour day.': 'Unter «Vorbereiten» steht auf der Tour-Seite jetzt eine ruhige Zeile «Vor der Abfahrt». Sie öffnet das eine Blatt für den Tourtag.',
    'On a planned tour, open «Step n of 4» and look under «Preparing»: «Before you leave» opens the sheet with route, tickets and emergency numbers': 'Öffne bei einer geplanten Tour «Schritt n von 4» und sieh unter «Vorbereiten» nach: «Vor der Abfahrt» öffnet das Blatt mit Route, Tickets und Notfallnummern',
    'Trips › a planned tour › the closed line «Step n of 4» › Preparing.': 'Touren › eine geplante Tour › die geschlossene Zeile «Schritt n von 4» › Vorbereiten.',
    'Open a planned bike tour with a start day and tap the line «Step n of 4».': 'Öffne eine geplante Velotour mit Starttag und tippe die Zeile «Schritt n von 4».',
    'Under «Preparing» tap «Before you leave»: the sheet for the tour day opens with this tour.': 'Tippe unter «Vorbereiten» auf «Vor der Abfahrt»: Das Blatt für den Tourtag öffnet sich mit dieser Tour.',
  },
};
