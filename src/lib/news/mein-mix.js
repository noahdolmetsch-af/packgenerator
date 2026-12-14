// «Trainingswoche jede Woche leicht anpassen» (Noah «1-5a» 13.12.2026), Teil 2a: Mein Mix
export default {
  title: 'My mix: how your week is shared between sports',
  lead: '«Plan the week» now shows your hours by kind of sport in one bar and tells you quietly when the bike gets too much or strength too little.',
  points: [
    { text: 'The card «My mix» under the week line: bike, strength, games, running, calm. Bike at most 40 % and strength at least 15 % are the start limits; you can change both with one tap per step', go: { href: '#/week/plan', where: 'Plan the week, card «My mix».' } },
    { text: 'When a limit is passed, one sentence says so. The app changes nothing by itself. The TrainingPeaks proposal keeps to your bike limit and shortens or leaves out a ride that would pass it', go: { href: '#/week/plan', where: 'Plan the week, block «From TrainingPeaks».' } },
  ],
  small: [],
  test: [
    'Open Plan the week: under the week line stands the card «My mix» with a bar and the shares.',
    'Open «My limits» and tap «Less» at «Bike at most»: the limit changes, the sentence about the bike appears when the week is over it.',
    'Tick or untick a TrainingPeaks workout: the bar moves with it.',
  ],
  since: [],
  de: {
    'My mix: how your week is shared between sports': 'Mein Mix: wie sich deine Woche auf die Sportarten verteilt',
    '«Plan the week» now shows your hours by kind of sport in one bar and tells you quietly when the bike gets too much or strength too little.': '«Woche planen» zeigt deine Stunden nach Sportart in einem Balken und sagt dir leise, wenn das Velo zu viel oder die Kraft zu wenig wird.',
    'The card «My mix» under the week line: bike, strength, games, running, calm. Bike at most 40 % and strength at least 15 % are the start limits; you can change both with one tap per step': 'Die Karte «Mein Mix» unter der Wochenzeile: Velo, Kraft, Spiele, Laufen, Ruhe. Velo höchstens 40 % und Kraft mindestens 15 % sind die Startgrenzen; beide änderst du mit einem Tipp pro Schritt.',
    'Plan the week, card «My mix».': 'Woche planen, Karte «Mein Mix».',
    'When a limit is passed, one sentence says so. The app changes nothing by itself. The TrainingPeaks proposal keeps to your bike limit and shortens or leaves out a ride that would pass it': 'Ist eine Grenze überschritten, sagt es ein Satz. Die App ändert nichts von allein. Der TrainingPeaks-Vorschlag hält sich an dein Velo-Limit und kürzt oder lässt eine Fahrt weg, die es überschreiten würde.',
    'Plan the week, block «From TrainingPeaks».': 'Woche planen, Block «Aus TrainingPeaks».',
    'Open Plan the week: under the week line stands the card «My mix» with a bar and the shares.': 'Öffne Woche planen: unter der Wochenzeile steht die Karte «Mein Mix» mit Balken und Anteilen.',
    'Open «My limits» and tap «Less» at «Bike at most»: the limit changes, the sentence about the bike appears when the week is over it.': 'Öffne «Meine Grenzen» und tippe bei «Velo höchstens» auf «Weniger»: Die Grenze ändert sich, der Satz zum Velo erscheint, wenn die Woche darüber liegt.',
    'Tick or untick a TrainingPeaks workout: the bar moves with it.': 'Hake eine TrainingPeaks-Einheit an oder ab: Der Balken geht mit.',
  },
};
