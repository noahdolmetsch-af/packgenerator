// «Fenster der Woche» (Noah «1-5a» 01.01.2027, Idee C): eine zugeklappte Zeile auf Heute, die Noah selbst öffnet; keine Mitteilung
export default {
  title: 'The window of the week',
  lead: 'One closed line on Today names the best day of the week for a longer ride. You open it yourself.',
  points: [
    { text: 'Under the first cards of the day the line «Window of the week» names the best day of the next seven: dry and light, your body rested, the plan free, no tour on it yet', go: { href: '#/', steps: [{ sel: '[data-fenster-zeile]' }], where: 'Today › under the first cards of the day, once you have a home place and a bike.' } },
    { text: 'Open it to see weather, you, week and a round from home; «Create tour and packing list» makes the tour on that day and opens the packing list, Undo takes it back', go: { href: '#/', steps: [{ sel: '[data-fenster-zeile]' }, { sel: '[data-fenster-anlegen]' }], where: 'Today › «Window of the week» › opened.' } },
  ],
  small: [
    { box: 'new', text: '«Another day» shows the next day that fits, «Not this week» puts the line away until Monday' },
    { box: 'new', text: 'When no day fits, the line only says so and names the nearest thing; no notification comes' },
  ],
  ohneBild: 'The line needs a home place, a bike and a weather answer, which the fictional data set of the picture tool does not bring.',
  test: [
    'Open Today with a home place and a bike: the line «Window of the week» stands under the first cards of the day.',
    'Tap it: four lines show weather, you, week and round, and «Create tour and packing list» makes a tour on that day.',
    'Tap «Another day» and «Not this week»: the next day shows, or the line is gone until Monday.',
  ],
  since: ['f.fensterwoche'],
  de: {
    'The window of the week': 'Das Fenster der Woche',
    'One closed line on Today names the best day of the week for a longer ride. You open it yourself.': 'Eine zugeklappte Zeile auf Heute nennt den besten Tag der Woche für eine längere Fahrt. Du öffnest sie selbst.',
    'Under the first cards of the day the line «Window of the week» names the best day of the next seven: dry and light, your body rested, the plan free, no tour on it yet': 'Unter den Karten des Tages nennt die Zeile «Fenster der Woche» den besten Tag der nächsten sieben: trocken und hell, dein Körper erholt, der Plan frei, noch keine Tour darauf',
    'Today › under the first cards of the day, once you have a home place and a bike.': 'Heute › unter den ersten Karten des Tages, sobald du einen Wohnort und ein Velo hast.',
    'Open it to see weather, you, week and a round from home; «Create tour and packing list» makes the tour on that day and opens the packing list, Undo takes it back': 'Öffne sie und sieh Wetter, dich, die Woche und eine Runde ab Zuhause; «Tour und Packliste anlegen» macht die Tour an diesem Tag und öffnet die Packliste, Rückgängig nimmt sie zurück',
    'Today › «Window of the week» › opened.': 'Heute › «Fenster der Woche» › geöffnet.',
    '«Another day» shows the next day that fits, «Not this week» puts the line away until Monday': '«Anderer Tag» zeigt den nächsten Tag, der passt, «Nicht diese Woche» legt die Zeile bis Montag weg',
    'When no day fits, the line only says so and names the nearest thing; no notification comes': 'Passt kein Tag, sagt die Zeile nur das und nennt das Nächstbeste; es kommt keine Mitteilung',
    'Open Today with a home place and a bike: the line «Window of the week» stands under the first cards of the day.': 'Öffne Heute mit Wohnort und Velo: Die Zeile «Fenster der Woche» steht unter den ersten Karten des Tages.',
    'Tap it: four lines show weather, you, week and round, and «Create tour and packing list» makes a tour on that day.': 'Tippe darauf: Vier Zeilen zeigen Wetter, dich, Woche und Runde, und «Tour und Packliste anlegen» macht eine Tour an diesem Tag.',
    'Tap «Another day» and «Not this week»: the next day shows, or the line is gone until Monday.': 'Tippe auf «Anderer Tag» und «Nicht diese Woche»: Der nächste Tag erscheint, oder die Zeile ist bis Montag weg.',
  },
};
