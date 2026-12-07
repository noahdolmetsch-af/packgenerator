// «Touren: eine Liste» (Noah «4a» 07.12.2026, Browser-Rundgang): die Touren stehen einmal, der Knopf sagt den nächsten Schritt.
export default {
  title: 'Trips: one list',
  lead: 'Your trips now stand once on the Trips page, in «Planned», each with one button for its next step.',
  points: [
    { text: 'The cards «Packing» on top are gone; each planned trip with a start day has its button «Go on with …» in its row of «Planned»', go: { href: '#/trips', where: 'Trips › Overview › Planned.' } },
    { text: '«Open debriefs» shows only while a trip waits for its debrief', go: { href: '#/trips', where: 'Trips › Overview › Open debriefs.' } },
  ],
  test: ['Open Touren › Overview: your planned trips stand once, in «Planned», not again as cards above.', 'Tap the button «Go on with …» in a row: the page of the next step opens.'],
  since: [],
  de: {
    'Trips: one list': 'Touren: eine Liste',
    'Your trips now stand once on the Trips page, in «Planned», each with one button for its next step.': 'Deine Touren stehen jetzt nur einmal auf der Seite Touren, in «Geplant», jede mit einem Knopf für ihren nächsten Schritt.',
    'The cards «Packing» on top are gone; each planned trip with a start day has its button «Go on with …» in its row of «Planned»': 'Die Karten «Packen» oben sind weg; jede geplante Tour mit Starttag hat ihren Knopf «Weiter mit …» in ihrer Zeile von «Geplant».',
    'Trips › Overview › Planned.': 'Touren › Übersicht › Geplant.',
    '«Open debriefs» shows only while a trip waits for its debrief': '«Offene Rückblicke» steht nur da, solange eine Tour auf ihren Rückblick wartet.',
    'Trips › Overview › Open debriefs.': 'Touren › Übersicht › Offene Rückblicke.',
    'Open Touren › Overview: your planned trips stand once, in «Planned», not again as cards above.': 'Öffne Touren › Übersicht: Deine geplanten Touren stehen einmal, in «Geplant», nicht noch einmal als Karten darüber.',
    'Tap the button «Go on with …» in a row: the page of the next step opens.': 'Tippe in einer Zeile auf den Knopf «Weiter mit …»: Die Seite des nächsten Schritts öffnet.',
  },
};
