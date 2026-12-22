// Reparatur: eine abgeschlossene Tour lädt nicht zu einem GPX-Upload ein, der nicht da ist (Noah 21.12.2026)
export default {
  title: 'A finished tour says why no route can be added',
  lead: 'On a finished tour the page no longer invites you to upload a route that cannot be uploaded, and «Back to Trips» is shown once.',
  points: [
    { text: 'A finished tour without a route says it is finished and where to open it again', go: { href: '#/trips', where: 'A finished tour, step Plan, section «Route».' } },
  ],
  small: [{ box: 'fixed', text: '«Back to Trips» no longer stands twice at the bottom of a finished tour' }],
  test: ['Open a finished tour without a route (step Plan): the section «Route» says «This tour is finished …» and the bottom bar has one «Back to Trips».', 'Tap «Change debrief» on that tour: the section «Route» now offers «Choose a GPX file» again.'],
  since: [],
  ohneBild: 'The spot needs a finished tour without a route; the fictional data set of the picture tool has none. The picture with real data went to Noah in the thread.',
  de: {
    'A finished tour says why no route can be added': 'Eine abgeschlossene Tour sagt, warum keine Strecke hinzukommt',
    'On a finished tour the page no longer invites you to upload a route that cannot be uploaded, and «Back to Trips» is shown once.': 'Auf einer abgeschlossenen Tour lädt die Seite nicht mehr zu einem Upload ein, der nicht geht, und «Zurück zu Touren» steht nur einmal.',
    'A finished tour without a route says it is finished and where to open it again': 'Eine abgeschlossene Tour ohne Strecke sagt, dass sie abgeschlossen ist und wo man sie wieder öffnet',
    'A finished tour, step Plan, section «Route».': 'Eine abgeschlossene Tour, Schritt Planen, Abschnitt «Strecke».',
    'Tap «Change debrief» on that tour: the section «Route» now offers «Choose a GPX file» again.': 'Tippe bei dieser Tour auf «Rückblick ändern»: Der Abschnitt «Strecke» bietet «GPX-Datei wählen» wieder an.',
    '«Back to Trips» no longer stands twice at the bottom of a finished tour': '«Zurück zu Touren» steht unten bei einer abgeschlossenen Tour nicht mehr zweimal',
    'Open a finished tour without a route (step Plan): the section «Route» says «This tour is finished …» and the bottom bar has one «Back to Trips».': 'Öffne eine abgeschlossene Tour ohne Strecke (Schritt Planen): Der Abschnitt «Strecke» sagt «Diese Tour ist abgeschlossen …», und die untere Leiste hat nur ein «Zurück zu Touren».',
  },
};
