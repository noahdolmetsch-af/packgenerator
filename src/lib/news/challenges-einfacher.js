// «Challenges einfacher» (Noah «1a 2a 3a 4a» und «Kleinigkeiten lösen» 01.01.2027, Thread «Abgeschlossene und neue Challenges vereinfachen»)
export default {
  title: 'Challenges made simpler',
  lead: 'A challenge that is over is one line and goes by itself, the meditation challenge stands once, and a new one starts with one tap.',
  points: [
    { text: 'A challenge that is over is one line for 7 days, then it is only under Challenges › Over; nobody has to close it', go: { href: '#/flow/challenges', where: 'Challenges, «Over» (one closed line); on Today and Activity as a line for a week.' } },
    { text: 'The meditation challenge says «Day 2 of 30» on the tile «Meditation» in «Tick off today» instead of a card of its own', go: { href: '#/', where: 'Today, «Tick off today», the tile «Meditation» (the card stays on Meditation and Challenges).' } },
    { text: 'Challenges: what runs first, then «Over», then one card «New challenge»; a tap on an idea starts it today, with Undo', go: { href: '#/flow/challenges', where: 'Challenges, the card «New challenge», the ideas under the button; «More ways» holds the sentence, week challenges and Draussen.' } },
  ],
  small: [{ box: 'new', text: 'Days before the start of a challenge are a faint dash, not an empty circle, and the message after «End the challenge» says where it went' }],
  test: [
    'Open Challenges: under «Running now» only what runs; «Over (n)» is one closed line; tap it to see the ones that are over.',
    'Tap an idea, for example «Stretching»: it runs from today; tap «Undo» in the message and it is gone again.',
    'On Today look at the tile «Meditation» in «Tick off today»: it says «Day n of m» while a meditation challenge runs.',
  ],
  since: [],
  de: {
    'Challenges made simpler': 'Challenges einfacher',
    'A challenge that is over is one line and goes by itself, the meditation challenge stands once, and a new one starts with one tap.': 'Eine vorbeigegangene Challenge ist eine Zeile und geht von selbst, die Meditations-Challenge steht nur einmal, und eine neue startet mit einem Tipp.',
    'A challenge that is over is one line for 7 days, then it is only under Challenges › Over; nobody has to close it': 'Eine vorbeigegangene Challenge ist 7 Tage lang eine Zeile, danach steht sie nur noch unter Challenges › Vorbei; niemand muss sie schliessen',
    'Challenges, «Over» (one closed line); on Today and Activity as a line for a week.': 'Challenges, «Vorbei» (eine zugeklappte Zeile); auf Heute und Aktiv eine Woche lang als Zeile.',
    'The meditation challenge says «Day 2 of 30» on the tile «Meditation» in «Tick off today» instead of a card of its own': 'Die Meditations-Challenge sagt «Tag 2 von 30» auf der Kachel «Meditation» in «Heute abhaken», statt eine eigene Karte zu haben',
    'Today, «Tick off today», the tile «Meditation» (the card stays on Meditation and Challenges).': 'Heute, «Heute abhaken», die Kachel «Meditation» (die Karte bleibt auf Meditation und Challenges).',
    'Challenges: what runs first, then «Over», then one card «New challenge»; a tap on an idea starts it today, with Undo': 'Challenges: zuerst, was läuft, dann «Vorbei», dann eine Karte «Neue Challenge»; ein Tipp auf eine Idee startet sie heute, mit Rückgängig',
    'Challenges, the card «New challenge», the ideas under the button; «More ways» holds the sentence, week challenges and Draussen.': 'Challenges, die Karte «Neue Challenge», die Ideen unter dem Knopf; «Mehr Wege» hält den Satz, die Wochen-Challenges und Draussen.',
    'Days before the start of a challenge are a faint dash, not an empty circle, and the message after «End the challenge» says where it went': 'Tage vor dem Start einer Challenge sind ein blasser Strich statt eines leeren Kreises, und die Meldung nach «Challenge beenden» sagt, wohin sie gegangen ist',
    'Open Challenges: under «Running now» only what runs; «Over (n)» is one closed line; tap it to see the ones that are over.': 'Öffne Challenges: Unter «Läuft jetzt» steht nur, was läuft; «Vorbei (n)» ist eine zugeklappte Zeile; tippe darauf, um die vorbeigegangenen zu sehen.',
    'Tap an idea, for example «Stretching»: it runs from today; tap «Undo» in the message and it is gone again.': 'Tippe auf eine Idee, zum Beispiel «Dehnen»: Sie läuft ab heute; tippe in der Meldung auf «Rückgängig», und sie ist wieder weg.',
    'On Today look at the tile «Meditation» in «Tick off today»: it says «Day n of m» while a meditation challenge runs.': 'Schau auf Heute die Kachel «Meditation» in «Heute abhaken» an: Sie sagt «Tag n von m», solange eine Meditations-Challenge läuft.',
  },
};
