// «Sportart, erste Tage, Das fällt der App bei dir auf» (Noah «1a 2a 3a» 01.01.2027, Thread «Ersten Start der App für neue Nutzer verbessern»)
export default {
  title: 'Sport first, the first days, what the app noticed',
  lead: 'The first window asks for your sport, Start here says what the first days bring, and after a few trips the app tells you what it noticed.',
  points: [
    { text: 'The first window asks «Which sport first?» (cycling, ski touring, hiking; optional); your first new trip then opens in that sport', go: { href: '#/', where: 'Only in the first window of a new app.' } },
    { text: '«Start here» ends with a closed line «What to expect in the first days»', go: { href: '#/' } },
    { text: 'After three finished trips of your own, 14 days or 10 trips: one calm card «What the app noticed about you», once', go: { href: '#/', where: 'Shows on Today under the greeting when it fits.' } },
  ],
  test: ['Open the first window of a new app: under «What brings you here?» three sport chips stand; pick «Ski touring» and finish.', 'On Today open «Start here› What to expect in the first days»: four short lines.'],
  de: {
    'Sport first, the first days, what the app noticed': 'Sportart zuerst, die ersten Tage, was der App auffällt',
    'The first window asks for your sport, Start here says what the first days bring, and after a few trips the app tells you what it noticed.': 'Das erste Fenster fragt nach deiner Sportart, «Starte hier» sagt, was die ersten Tage bringen, und nach ein paar Touren sagt dir die App, was ihr auffällt.',
    'The first window asks «Which sport first?» (cycling, ski touring, hiking; optional); your first new trip then opens in that sport': 'Das erste Fenster fragt «Welche Sportart zuerst?» (Fahrrad, Skitour, Wandern; freiwillig); deine erste neue Tour geht dann in dieser Sportart auf',
    'Only in the first window of a new app.': 'Nur im ersten Fenster einer neuen App.',
    '«Start here» ends with a closed line «What to expect in the first days»': '«Starte hier» endet mit einer geschlossenen Zeile «Was dich in den ersten Tagen erwartet»',
    'After three finished trips of your own, 14 days or 10 trips: one calm card «What the app noticed about you», once': 'Nach drei abgeschlossenen eigenen Touren, 14 Tagen oder 10 Touren: eine ruhige Karte «Das fällt der App bei dir auf», einmal',
    'Shows on Today under the greeting when it fits.': 'Steht auf Heute unter dem Gruss, wenn es passt.',
    'Open the first window of a new app: under «What brings you here?» three sport chips stand; pick «Ski touring» and finish.': 'Öffne das erste Fenster einer neuen App: unter «Wofür kommst du?» stehen drei Sport-Chips; wähle «Skitour» und mach fertig.',
    'On Today open «Start here› What to expect in the first days»: four short lines.': 'Öffne auf Heute «Starte hier › Was dich in den ersten Tagen erwartet»: vier kurze Zeilen.',
  },
};
