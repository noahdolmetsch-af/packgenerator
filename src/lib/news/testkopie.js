// «Testkopie» (Noah 29.11.2026 «a»): a whole play copy of the app at …/packgenerator/?test
export default {
  title: 'Test copy',
  lead: 'A whole copy of the app with made-up data, to play with. Your real data is never touched.',
  points: [
    { text: 'Under «Try it out» a new line opens the test copy in its own tab: made-up trips, bikes, gear and rides, the server and all connections off', go: { href: '#/me', steps: [{ sel: '[data-me-row="play"]' }, { sel: '[data-test-copy]' }] } },
    { text: 'The bar «Test copy» on top says where you are; «Reset» starts again with the made-up data, «To the real app» leaves', go: { href: '#/me', steps: [{ sel: '[data-me-row="play"]' }, { sel: '[data-test-copy]' }] } },
  ],
  test: [
    'Open Me › More › Try it out and tap «Open the test copy»: a new tab opens with the bar «Test copy» and made-up trips on Trips.',
    'Delete a trip there, tap «Reset» in the bar and confirm: the trip is back. Your real app in the other tab is unchanged.',
  ],
  since: [],
  de: {
    'Test copy': 'Testkopie',
    'A whole copy of the app with made-up data, to play with. Your real data is never touched.': 'Eine ganze Kopie der App mit erfundenen Daten zum Spielen. Deine echten Daten bleiben unberührt.',
    'Under «Try it out» a new line opens the test copy in its own tab: made-up trips, bikes, gear and rides, the server and all connections off': 'Unter «Ausprobieren» öffnet eine neue Zeile die Testkopie in einem eigenen Tab: erfundene Touren, Velos, Material und Fahrten, der Server und alle Verbindungen sind aus',
    'The bar «Test copy» on top says where you are; «Reset» starts again with the made-up data, «To the real app» leaves': 'Der Balken «Testkopie» oben sagt, wo du bist; «Zurücksetzen» beginnt mit den erfundenen Daten von vorn, «Zur echten App» verlässt die Kopie',
    'Open Me › More › Try it out and tap «Open the test copy»: a new tab opens with the bar «Test copy» and made-up trips on Trips.': 'Öffne Ich › Mehr › Ausprobieren und tippe «Testkopie öffnen»: Ein neuer Tab öffnet sich mit dem Balken «Testkopie» und erfundenen Touren unter Touren.',
    'Delete a trip there, tap «Reset» in the bar and confirm: the trip is back. Your real app in the other tab is unchanged.': 'Lösche dort eine Tour, tippe im Balken auf «Zurücksetzen» und bestätige: Die Tour ist wieder da. Deine echte App im anderen Tab bleibt unverändert.',
  },
};
