// «Training klarer» (Noah «alle befunde lösen» 29.12.2026, Thread «Training-Seite mit impeccable testen»)
export default {
  title: 'Training: clearer numbers, shorter on the phone',
  lead: 'The week card says first what you did against your goal, the plan stands under it. On the phone the past days of the week fold away and the analyses have a jump row.',
  points: [
    { text: 'The week card: «Done 58 min of 6 h goal» with the bar, then «Planned» with what the plan holds', go: { href: '#/flow/training' } },
    { text: 'On the phone the days before today fold into one line, so today stands at the top', go: { href: '#/flow/training' } },
    { text: 'Analyses: «2 of 9 open» tells how many are shown, and a row of chips jumps to each one on the phone', go: { href: '#/flow/training?view=ana' } },
    { text: 'The FTP card says why it shows a different number than your set FTP', go: { href: '#/flow/training?view=ana' } },
  ],
  small: [
    { box: 'new', text: 'Hours read «7 h 05», never «6.7 h»; a goal that ended is called «Goal that ended»', go: { href: '#/flow/training' } },
    { box: 'new', text: '«Adjust the plan» is called «Wochenplan anpassen», like the page it opens', go: { href: '#/flow/wochenplan' } },
  ],
  test: [
    'Open Training › Week and read the card «This week»: the first row says Done against the goal, the second row Planned.',
    'Make the window narrow like a phone: the days before today are one line «Mon–Mon: 1 of 3 done», a tap opens them.',
    'Open Analyses: the line under the title says how many of the analyses are open and a chip row jumps to each one.',
  ],
  since: [],
  de: {
    'Training: clearer numbers, shorter on the phone': 'Training: klarere Zahlen, am Handy kürzer',
    'The week card says first what you did against your goal, the plan stands under it. On the phone the past days of the week fold away and the analyses have a jump row.': 'Die Wochenkarte sagt zuerst, was du gegen dein Ziel gemacht hast, darunter steht der Plan. Am Handy klappen die vergangenen Tage der Woche zu, und die Analysen haben eine Sprungzeile.',
    'The week card: «Done 58 min of 6 h goal» with the bar, then «Planned» with what the plan holds': 'Die Wochenkarte: «Erledigt 58 min von 6 h Ziel» mit dem Balken, darunter «Geplant» mit dem, was der Plan hält',
    'On the phone the days before today fold into one line, so today stands at the top': 'Am Handy klappen die Tage vor heute in eine Zeile zusammen, so steht heute oben',
    'Analyses: «2 of 9 open» tells how many are shown, and a row of chips jumps to each one on the phone': 'Analysen: «2 von 9 offen» sagt, wie viele gezeigt werden, und am Handy springt eine Chip-Zeile zu jeder',
    'The FTP card says why it shows a different number than your set FTP': 'Die FTP-Karte sagt, warum sie eine andere Zahl zeigt als deine eingestellte FTP',
    'Hours read «7 h 05», never «6.7 h»; a goal that ended is called «Goal that ended»': 'Stunden lesen sich «7 h 05», nie «6.7 h»; ein abgelaufenes Ziel heisst «Beendetes Ziel»',
    '«Adjust the plan» is called «Wochenplan anpassen», like the page it opens': '«Plan anpassen» heisst jetzt «Wochenplan anpassen», wie die Seite, die sich öffnet',
    'Open Training › Week and read the card «This week»: the first row says Done against the goal, the second row Planned.': 'Öffne Training › Woche und lies die Karte «Diese Woche»: Die erste Zeile sagt Erledigt gegen das Ziel, die zweite Geplant.',
    'Make the window narrow like a phone: the days before today are one line «Mon–Mon: 1 of 3 done», a tap opens them.': 'Mach das Fenster schmal wie ein Handy: Die Tage vor heute sind eine Zeile «Mo–Mo: 1 von 3 erledigt», ein Tipp öffnet sie.',
    'Open Analyses: the line under the title says how many of the analyses are open and a chip row jumps to each one.': 'Öffne Analysen: Die Zeile unter dem Titel sagt, wie viele Analysen offen sind, und eine Chip-Zeile springt zu jeder.',
  },
};
