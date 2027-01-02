// «Puls und Körper klarer» (Noah «alle lösen mit deinen vorschlägen» 02.01.2027, Impeccable-Test der Puls- und Körperdiagramme)
export default {
  title: 'Pulse and body charts, clearer',
  lead: 'The HRV hint speaks on about one day in ten, the charts use round steps, and the patterns wait behind one line.',
  points: [
    { text: 'The HRV hint on Today speaks from the highest tenth of your own year, not from a fixed 80 ms (your own limit still wins)', go: { href: '#/flow/form', where: 'Form and recovery › «How it is counted» › «Hint from (ms)».' } },
    { text: 'Course: the charts stay open, all patterns of your data wait behind «More patterns»; the last 4 weeks are the mean, like on Stand', go: { href: '#/auswerten/verlauf', steps: [{ text: 'More patterns' }] } },
    { text: 'A pulse curve breaks at a pause, body values without data say so, and «point at» is «tap» on a phone everywhere', go: { href: '#/flow/stats/hr' } },
  ],
  test: [
    'Open Analysis › Course: the three charts have whole steps (2 h, 4 h … for sleep) and «More patterns» is closed; open it.',
    'Open Body values › Heart rate: today, while the day is not over, is not in the line and the mean and says «day not over» in the list.',
    'Open a ride that had a stop of more than 4 minutes and a watch pulse: the curve has a grey stretch there.',
  ],
  since: [],
  ohneBild: 'The line «More patterns» only appears with enough days of your own data; it is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Pulse and body charts, clearer': 'Puls- und Körperdiagramme, klarer',
    'The HRV hint speaks on about one day in ten, the charts use round steps, and the patterns wait behind one line.': 'Der HFV-Hinweis meldet sich an etwa einem Tag von zehn, die Diagramme haben runde Schritte, und die Muster warten hinter einer Zeile.',
    'The HRV hint on Today speaks from the highest tenth of your own year, not from a fixed 80 ms (your own limit still wins)': 'Der HFV-Hinweis auf Heute meldet sich ab dem höchsten Zehntel deines eigenen Jahres, nicht ab festen 80 ms (deine eigene Grenze gilt weiter)',
    'Form and recovery › «How it is counted» › «Hint from (ms)».': 'Form und Erholung › «So gerechnet» › «Hinweis ab (ms)».',
    'Course: the charts stay open, all patterns of your data wait behind «More patterns»; the last 4 weeks are the mean, like on Stand': 'Verlauf: Die Diagramme bleiben offen, alle Muster deiner Daten warten hinter «Mehr Muster»; die letzten 4 Wochen sind der Schnitt, wie auf Stand',
    'More patterns': 'Mehr Muster',
    'A pulse curve breaks at a pause, body values without data say so, and «point at» is «tap» on a phone everywhere': 'Eine Pulskurve bricht bei einer Pause ab, Körperwerte ohne Daten sagen es, und «Zeig auf» heisst am Handy überall «Tippe auf»',
    'Open Analysis › Course: the three charts have whole steps (2 h, 4 h … for sleep) and «More patterns» is closed; open it.': 'Öffne Auswerten › Verlauf: Die drei Diagramme haben ganze Schritte (beim Schlaf 2 h, 4 h …) und «Mehr Muster» ist zu; öffne es.',
    'Open Body values › Heart rate: today, while the day is not over, is not in the line and the mean and says «day not over» in the list.': 'Öffne Körperwerte › Puls: Heute zählt, solange der Tag nicht vorbei ist, nicht in der Linie und im Schnitt und heisst in der Liste «Tag läuft noch».',
    'Open a ride that had a stop of more than 4 minutes and a watch pulse: the curve has a grey stretch there.': 'Öffne eine Fahrt mit einem Halt von über 4 Minuten und dem Puls der Uhr: Die Kurve hat dort eine graue Strecke.',
  },
};
