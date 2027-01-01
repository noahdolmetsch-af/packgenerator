// Impeccable-Test Auswerten 01.01.2027 (Noah «alles lösen»): Wochenblick, Stand, Verlauf, Gut tut klarer
export default {
  title: 'Analysis is clearer',
  lead: 'Week in review, Status, Course and «Good for me» say more exactly what a number is and where it comes from.',
  points: [
    { text: 'Week in review: the cards stand apart on a big screen, the page builds up in one go, and the arrows say «vs. week before»', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-wr="five"]' }], where: 'Analysis › Week in review: «Your week in 5 numbers».' } },
    { text: '«I see it differently» under the answer of the day asks in three taps how today really is, and «For today» learns from it', go: { href: '#/auswerten', steps: [{ sel: '[data-heute-differ]' }], where: 'Analysis › Status: under the answer of the day.' } },
    { text: 'Course: HRV values above 150 ms are named as a possible measuring error and not ranked; the bars start at 0', go: { href: '#/auswerten/verlauf', steps: [{ sel: '[data-verlauf-hfv]' }], where: 'Analysis › Course: «Your highest HRV days».' } },
  ],
  small: [{ box: 'nicer', text: 'Good for me shows how many days stand behind a line, and its switch looks like the other switches' }, { box: 'nicer', text: 'Questions say «Observation, not a cause» once under the title, and the reward no longer offers repair parts as a wish' }],
  test: ['Open Analysis › Week in review on a computer: the cards have a gap, and each arrow says «vs. week before».', 'Open Analysis › Status and tap «I see it differently»: a small window asks «Better than shown», «As shown» or «Worse than shown».', 'Open Analysis › Course: the bars of «HRV by the hour you went to bed» start at zero.'],
  de: {
    'Analysis is clearer': 'Auswerten ist klarer',
    'Week in review, Status, Course and «Good for me» say more exactly what a number is and where it comes from.': 'Wochenblick, Stand, Verlauf und «Was mir gut tut» sagen genauer, was eine Zahl ist und woher sie kommt.',
    'Week in review: the cards stand apart on a big screen, the page builds up in one go, and the arrows say «vs. week before»': 'Wochenblick: Die Karten haben am grossen Bildschirm Abstand, die Seite baut sich in einem Zug auf, und die Pfeile sagen «gegen Vorwoche»',
    'Analysis › Week in review: «Your week in 5 numbers».': 'Auswerten › Wochenblick: «Deine Woche in 5 Zahlen».',
    '«I see it differently» under the answer of the day asks in three taps how today really is, and «For today» learns from it': '«Ich sehe das anders» unter der Antwort des Tages fragt in drei Tippern, wie der Tag wirklich ist, und «Für heute» lernt daraus',
    'Analysis › Status: under the answer of the day.': 'Auswerten › Stand: unter der Antwort des Tages.',
    'Course: HRV values above 150 ms are named as a possible measuring error and not ranked; the bars start at 0': 'Verlauf: HFV-Werte über 150 ms werden als möglicher Messfehler genannt und nicht gereiht; die Balken beginnen bei 0',
    'Analysis › Course: «Your highest HRV days».': 'Auswerten › Verlauf: «Deine höchsten HFV-Tage».',
    'Questions say «Observation, not a cause» once under the title, and the reward no longer offers repair parts as a wish': 'Fragen sagen «Beobachtung, keine Ursache» einmal unter dem Titel, und die Belohnung bietet Reparaturteile nicht mehr als Wunsch an',
    'Good for me shows how many days stand behind a line, and its switch looks like the other switches': '«Was mir gut tut» zeigt, wie viele Tage hinter einer Zeile stehen, und sein Schalter sieht aus wie die anderen Schalter',
    'Open Analysis › Week in review on a computer: the cards have a gap, and each arrow says «vs. week before».': 'Öffne Auswerten › Wochenblick am Computer: Die Karten haben Abstand, und jeder Pfeil sagt «gegen Vorwoche».',
    'Open Analysis › Status and tap «I see it differently»: a small window asks «Better than shown», «As shown» or «Worse than shown».': 'Öffne Auswerten › Stand und tippe «Ich sehe das anders»: Ein kleines Fenster fragt «Besser als angezeigt», «Stimmt so» oder «Schlechter als angezeigt».',
    'Open Analysis › Course: the bars of «HRV by the hour you went to bed» start at zero.': 'Öffne Auswerten › Verlauf: Die Balken von «HFV nach Bettzeit» beginnen bei null.',
  },
};
