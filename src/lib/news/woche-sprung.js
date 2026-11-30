// «Auswerten › Woche»: Sprungleiste und klarere Diagramme (Noah 30.11.2026 «5b», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Evaluate › Week: a jump bar and clearer charts',
  lead: 'Under the title of Evaluate › Week a row of chips jumps to the cards, and the dashed lines of the charts are named under the chart.',
  points: [
    { text: 'A row «On this page» under the title jumps to your day, the tick history, the day total, the week volume, what stands out and the report', go: { href: '#/auswerten/woche', steps: [{ sel: '[data-quick-links]' }] } },
    { text: 'The dashed line of the week volume and of the day total is named in the legend under the chart («mean of 12 weeks: 10 h»), not on top of the bars', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: under the charts «Week volume» and «Day total», once you have enough weeks or days.' } },
    { text: 'On a Monday the week volume says «so far (Mon)» instead of «Mon–Mon»', go: { href: '#/auswerten/woche', where: 'Auswerten › Woche: the first number of «Week volume», on a Monday.' } },
  ],
  small: [],
  test: [
    'Open Evaluate › Week and tap «Week volume» in the row under the title: the page jumps to that card.',
    'Look under the chart «Week volume»: the legend names the dashed line.',
  ],
  since: [],
  de: {
    'Evaluate › Week: a jump bar and clearer charts': 'Auswerten › Woche: eine Sprungleiste und klarere Diagramme',
    'Under the title of Evaluate › Week a row of chips jumps to the cards, and the dashed lines of the charts are named under the chart.': 'Unter dem Titel von Auswerten › Woche springt eine Reihe Chips zu den Karten, und die gestrichelten Linien der Diagramme sind unter dem Diagramm benannt.',
    'A row «On this page» under the title jumps to your day, the tick history, the day total, the week volume, what stands out and the report': 'Eine Reihe «Auf dieser Seite» unter dem Titel springt zu deinem Tag, dem Haken-Verlauf, dem Tagestotal, dem Wochenpensum, «Was auffällt» und dem Bericht',
    'The dashed line of the week volume and of the day total is named in the legend under the chart («mean of 12 weeks: 10 h»), not on top of the bars': 'Die gestrichelte Linie von Wochenpensum und Tagestotal steht in der Legende unter dem Diagramm («Mittel der 12 Wochen: 10 Std.»), nicht mehr über den Balken',
    'Auswerten › Woche: under the charts «Week volume» and «Day total», once you have enough weeks or days.': 'Auswerten › Woche: unter den Diagrammen «Wochenpensum» und «Tagestotal», sobald genug Wochen oder Tage da sind.',
    'On a Monday the week volume says «so far (Mon)» instead of «Mon–Mon»': 'Am Montag steht beim Wochenpensum «bisher (Mo)» statt «Mo–Mo»',
    'Auswerten › Woche: the first number of «Week volume», on a Monday.': 'Auswerten › Woche: die erste Zahl von «Wochenpensum», an einem Montag.',
    'Open Evaluate › Week and tap «Week volume» in the row under the title: the page jumps to that card.': 'Öffne Auswerten › Woche und tippe in der Reihe unter dem Titel auf «Wochenpensum»: die Seite springt zu dieser Karte.',
    'Look under the chart «Week volume»: the legend names the dashed line.': 'Schau unter das Diagramm «Wochenpensum»: die Legende nennt die gestrichelte Linie.',
  },
};
