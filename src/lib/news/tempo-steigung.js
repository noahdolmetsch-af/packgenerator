// «Tempo nach Steigung» (Noah 07.12.2026 «1a», Lernprojekt): your speed per kind of slope, with a fair test against the old rule
export default {
  title: 'Your pace by slope',
  lead: 'The app now knows how fast you ride downhill, on the flat and uphill, each on its own.',
  points: [
    { text: 'In «Your pace» a new card shows your speed on seven kinds of slope and tests whether that guesses your rides better than the two numbers', go: { href: '#/debrief/pace', where: 'Your pace, below the small charts, once you have saved rides.' } },
    { text: '«Add the slopes to your rides» reads files of older rides again, on this device', go: { href: '#/debrief/pace', where: 'Your pace, in the card «Pace by slope».' } },
  ],
  small: [{ box: 'new', text: 'New rides you upload keep their slopes by themselves' }],
  test: [
    'Open Your pace and scroll to «Pace by slope».',
    'Tap «Add the slopes to your rides» and choose the GPX files of rides you saved before.',
    'With 5 rides the card shows a speed for every slope and a test line: how far off the two numbers and the slope guess were.',
  ],
  since: [],
  de: {
    'Your pace by slope': 'Dein Tempo nach Steigung',
    'The app now knows how fast you ride downhill, on the flat and uphill, each on its own.': 'Die App weiss jetzt, wie schnell du bergab, im Flachen und bergauf fährst, jedes für sich.',
    'In «Your pace» a new card shows your speed on seven kinds of slope and tests whether that guesses your rides better than the two numbers': 'In «Dein Tempo» zeigt eine neue Karte dein Tempo auf sieben Arten von Steigung und prüft, ob das deine Fahrten besser schätzt als die zwei Zahlen',
    'Your pace, below the small charts, once you have saved rides.': 'Dein Tempo, unter den kleinen Diagrammen, sobald du Fahrten gespeichert hast.',
    '«Add the slopes to your rides» reads files of older rides again, on this device': '«Steigungen zu deinen Fahrten ergänzen» liest Dateien älterer Fahrten noch einmal, auf diesem Gerät',
    'Your pace, in the card «Pace by slope».': 'Dein Tempo, in der Karte «Tempo nach Steigung».',
    'New rides you upload keep their slopes by themselves': 'Neue Fahrten, die du hochlädst, behalten ihre Steigungen von selbst',
    'Open Your pace and scroll to «Pace by slope».': 'Öffne Dein Tempo und scrolle zu «Tempo nach Steigung».',
    'Tap «Add the slopes to your rides» and choose the GPX files of rides you saved before.': 'Tippe auf «Steigungen zu deinen Fahrten ergänzen» und wähle die GPX-Dateien von Fahrten, die du früher gespeichert hast.',
    'With 5 rides the card shows a speed for every slope and a test line: how far off the two numbers and the slope guess were.': 'Mit 5 Fahrten zeigt die Karte ein Tempo für jede Steigung und eine Zeile mit der Probe: wie weit die zwei Zahlen und die Schätzung nach Steigung daneben lagen.',
  },
};
