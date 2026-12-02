// «Alle Auswertungen» (Noah «a» 01.12.2026, Vereinfachungen, Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Auswerten: one start for all evaluations',
  lead: 'At the top of Auswerten one line opens everything the app evaluates, in five areas. Nothing is moved.',
  points: [
    { text: 'The line «All analyses» under the title of Auswerten opens five areas with a few ways in each: training, body and feeling, trips, bikes, today and everyday', go: { href: '#/auswerten', steps: [{ sel: '[data-card-line="au:alle"]' }], where: 'Analysis › Today, under the title: the line «All analyses».' } },
    { text: 'An evaluation outside Auswerten, for example the training or the wear of a bike, ends with the line «More in Auswerten», so you never get stuck', go: { href: '#/flow/act/meditation/log', steps: [{ sel: '[data-mehr-auswerten]' }] } },
  ],
  small: [{ box: 'new', text: 'Nothing was removed: every evaluation stays where you use it, and the search finds each one by its name or by «Auswertung».' }],
  test: [
    'Open Auswerten and tap the line «All analyses»: five areas open. Tap a way in, for example «Meditation log»: its page opens.',
    'At the end of that page the line «More in Auswerten» stands; tap «All analyses» there: you are back at the top of Auswerten.',
  ],
  since: [],
  de: {
    'Analysis › Today, under the title: the line «All analyses».': 'Auswerten › Heute, unter dem Titel: die Zeile «Alle Auswertungen».',
    'Auswerten: one start for all evaluations': 'Auswerten: ein Einstieg für alle Auswertungen',
    'At the top of Auswerten one line opens everything the app evaluates, in five areas. Nothing is moved.': 'Oben in Auswerten öffnet eine Zeile alles, was die App auswertet, in fünf Bereichen. Nichts wird umgezogen.',
    'The line «All analyses» under the title of Auswerten opens five areas with a few ways in each: training, body and feeling, trips, bikes, today and everyday': 'Die Zeile «Alle Auswertungen» unter dem Titel von Auswerten öffnet fünf Bereiche mit je einigen Wegen hinein: Training, Körper und Gefühl, Touren, Velos, Heute und Alltag',
    'An evaluation outside Auswerten, for example the training or the wear of a bike, ends with the line «More in Auswerten», so you never get stuck': 'Eine Auswertung ausserhalb von Auswerten, zum Beispiel das Training oder der Verschleiss eines Velos, endet mit der Zeile «Mehr in Auswerten», damit du nie stecken bleibst',
    'Nothing was removed: every evaluation stays where you use it, and the search finds each one by its name or by «Auswertung».': 'Nichts ist weggefallen: jede Auswertung bleibt dort, wo du sie brauchst, und die Suche findet jede unter ihrem Namen oder unter «Auswertung».',
    'Open Auswerten and tap the line «All analyses»: five areas open. Tap a way in, for example «Meditation log»: its page opens.': 'Öffne Auswerten und tippe auf die Zeile «Alle Auswertungen»: fünf Bereiche öffnen sich. Tippe einen Weg an, zum Beispiel «Meditationsprotokoll»: seine Seite öffnet sich.',
    'At the end of that page the line «More in Auswerten» stands; tap «All analyses» there: you are back at the top of Auswerten.': 'Am Ende dieser Seite steht die Zeile «Mehr in Auswerten»; tippe dort auf «Alle Auswertungen»: du bist wieder oben in Auswerten.',
  },
};
