// «Woche: Meditation hakt ab, Stunden einheitlich» (Noah «1a 2a 3a» 04.12.2026)
export default {
  title: 'Meditation ticks the habit, hours read the same',
  lead: 'A meditation in the app ticks «Meditation» in your week, and hours on Training › Week are written as 1:20.',
  points: [
    { text: 'When you meditate in the app, the habit «Meditation» of that day is ticked in «My week» by itself. Take the tick away if you like: it stays away', go: { href: '#/flow/training', where: 'Training › Week.' } },
    { text: 'Hours on Training › Week and «My training plan» are written one way: 1:20 Std (no more «17.3 Std», «12 h 30 min» or «90 min»)', go: { href: '#/flow/training', where: 'Training › Week.' } },
  ],
  small: [
    { box: 'new', text: 'The goal shows as «Goal 15:00 Std» in the card «This week»; the stepper of the weekly plan keeps whole hours' },
  ],
  test: [
    'Start a meditation in the app and finish it. Then look at Training › Week: the habit «Meditation» of today is ticked.',
    'Look at the card «This week» and at «My training plan»: planned, done and goal all read like 1:20 Std.',
  ],
  since: [],
  de: {
    'Meditation ticks the habit, hours read the same': 'Meditation hakt ab, Stunden gleich geschrieben',
    'A meditation in the app ticks «Meditation» in your week, and hours on Training › Week are written as 1:20.': 'Eine Meditation in der App hakt «Meditation» in deiner Woche ab, und Stunden auf Training › Woche stehen als 1:20.',
    'When you meditate in the app, the habit «Meditation» of that day is ticked in «My week» by itself. Take the tick away if you like: it stays away': 'Wenn du in der App meditierst, ist die Gewohnheit «Meditation» dieses Tages in «Meine Woche» von selbst abgehakt. Nimm den Haken weg, wenn du willst: er bleibt dann weg.',
    'Training › Week.': 'Training › Woche.',
    'Hours on Training › Week and «My training plan» are written one way: 1:20 Std (no more «17.3 Std», «12 h 30 min» or «90 min»)': 'Stunden auf Training › Woche und «Mein Trainingsplan» stehen auf eine Art: 1:20 Std (nicht mehr «17.3 Std», «12 Std 30 Min» oder «90 Min»).',
    'The goal shows as «Goal 15:00 Std» in the card «This week»; the stepper of the weekly plan keeps whole hours': 'Das Ziel steht als «Ziel 15:00 Std» in der Karte «Diese Woche»; der Schalter im Wochenplan bleibt bei ganzen Stunden.',
    'Start a meditation in the app and finish it. Then look at Training › Week: the habit «Meditation» of today is ticked.': 'Starte in der App eine Meditation und beende sie. Schau dann auf Training › Woche: Die Gewohnheit «Meditation» von heute ist abgehakt.',
    'Look at the card «This week» and at «My training plan»: planned, done and goal all read like 1:20 Std.': 'Schau die Karte «Diese Woche» und «Mein Trainingsplan» an: Geplant, Erledigt und Ziel stehen alle wie 1:20 Std.',
  },
};
