// «Tempo nach Steigung, Teil 2» (Noah 07.12.2026 «damit jetzt fortfahren»): the curve plus the level of the day (bike, surface, long day)
export default {
  title: 'Your pace by slope, with the level of the day',
  lead: 'The test now also tries the curve with the level of the day: your bike on its surface and the slowdown of a long day.',
  points: [
    { text: 'In «Pace by slope» the test shows a third guess: the curve with the level of your bike, its surface and long days', go: { href: '#/debrief/pace', where: 'Your pace, in the card «Pace by slope», once 5 rides have their slopes.' } },
    { text: 'Your next trips are guessed three ways: with the level of the day, by slope and with your rule', go: { href: '#/debrief/pace', where: 'Your pace, in the card «Pace by slope», under «Your next trips».' } },
  ],
  small: [{ box: 'new', text: 'The riding time of your trips stays with your rule' }],
  test: [
    'Open Your pace and scroll to «Pace by slope».',
    'With 5 rides that have their slopes the test line names three misses: your rule, the curve alone and the curve with the level of the day.',
    'Under the test: your level per bike and surface (from 3 rides) and, if there is one, how much longer a day of 80 km or more takes.',
  ],
  since: [],
  de: {
    'Your pace by slope, with the level of the day': 'Dein Tempo nach Steigung, mit dem Niveau des Tages',
    'The test now also tries the curve with the level of the day: your bike on its surface and the slowdown of a long day.': 'Die Probe prüft jetzt auch die Kurve mit dem Niveau des Tages: dein Velo auf seinem Untergrund und die Verlangsamung eines langen Tages.',
    'In «Pace by slope» the test shows a third guess: the curve with the level of your bike, its surface and long days': 'In «Tempo nach Steigung» zeigt die Probe eine dritte Schätzung: die Kurve mit dem Niveau deines Velos, seines Untergrunds und langer Tage',
    'Your pace, in the card «Pace by slope», once 5 rides have their slopes.': 'Dein Tempo, in der Karte «Tempo nach Steigung», sobald 5 Fahrten ihre Steigungen haben.',
    'Your next trips are guessed three ways: with the level of the day, by slope and with your rule': 'Deine nächsten Touren werden auf drei Arten geschätzt: mit dem Niveau des Tages, nach Steigung und mit deiner Regel',
    'Your pace, in the card «Pace by slope», under «Your next trips».': 'Dein Tempo, in der Karte «Tempo nach Steigung», unter «Deine nächsten Touren».',
    'The riding time of your trips stays with your rule': 'Die Fahrzeit deiner Touren bleibt bei deiner Regel',
    'Open Your pace and scroll to «Pace by slope».': 'Öffne Dein Tempo und scrolle zu «Tempo nach Steigung».',
    'With 5 rides that have their slopes the test line names three misses: your rule, the curve alone and the curve with the level of the day.': 'Mit 5 Fahrten, die ihre Steigungen haben, nennt die Probe drei Abweichungen: deine Regel, die Kurve allein und die Kurve mit dem Niveau des Tages.',
    'Under the test: your level per bike and surface (from 3 rides) and, if there is one, how much longer a day of 80 km or more takes.': 'Unter der Probe: dein Niveau pro Velo und Untergrund (ab 3 Fahrten) und, wenn es eine gibt, wie viel länger ein Tag ab 80 km dauert.',
  },
};
