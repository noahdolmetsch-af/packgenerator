// «Kursblick» Analysen (Noah «1a» 19.12.2026, thread «Kursblick mit vielen neuen Ideen ausbauen», Paket 3): grösster Rückschlag, Franken-Effekt, gleiches Geld im Index, Treue zur Regel
export default {
  title: 'Kursblick: analyses from your prices',
  lead: 'How deep a title fell and how long it took to be back, what the franc made of it, your portfolio against the index and how often you followed your rule.',
  points: [
    {
      text: 'On the page of a title: the biggest setback in 5, 10 or 20 years and, in another currency, the franc effect over 12 months',
      go: { href: '#/kurse/titel/gold', steps: [{ sel: '[data-analysen]' }], where: 'In Kursblick, tap a row of the list' },
    },
    {
      text: 'Under a portfolio: the same money on the same days in the SMI and in a world fund',
      go: { href: '#/kurse/anlagen/depot', steps: [{ sel: '[data-depot-index]' }], where: 'In Kursblick › My investments › Portfolio' },
    },
    {
      text: 'In the decision for gold: how often you bought about what your own rule said',
      go: { href: '#/kurse/gold', steps: [{ sel: '[data-treue]' }], where: 'In Kursblick › Gold, at the end' },
    },
  ],
  test: [
    'Open Kursblick and tap Gold: under the price history stands «Analyses: Gold» with «Biggest setback»; choose «20 years» and the number changes.',
    'Open My investments › Portfolio: under the positions stands «The same money in the index».',
    'Open Gold and scroll to the decision: with an amount a month, «Did you follow your rule?» stands under «Looking back».',
  ],
  since: [],
  ohneBild: 'Kursblick needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Kursblick: analyses from your prices': 'Kursblick: Analysen aus deinen Kursen',
    'How deep a title fell and how long it took to be back, what the franc made of it, your portfolio against the index and how often you followed your rule.': 'Wie tief ein Titel fiel und wie lange er zurück brauchte, was der Franken daraus machte, dein Depot gegen den Index und wie oft du deiner Regel gefolgt bist.',
    'On the page of a title: the biggest setback in 5, 10 or 20 years and, in another currency, the franc effect over 12 months': 'Auf der Seite eines Titels: der grösste Rückschlag in 5, 10 oder 20 Jahren und, bei fremder Währung, der Franken-Effekt in 12 Monaten',
    'In Kursblick, tap a row of the list': 'Im Kursblick eine Zeile der Liste antippen',
    'Under a portfolio: the same money on the same days in the SMI and in a world fund': 'Unter einem Depot: das gleiche Geld an denselben Tagen im SMI und in einem Welt-ETF',
    'In Kursblick › My investments › Portfolio': 'Im Kursblick › Meine Anlagen › Depot',
    'In the decision for gold: how often you bought about what your own rule said': 'In der Entscheidung für Gold: wie oft du ungefähr gekauft hast, was deine eigene Regel sagte',
    'In Kursblick › Gold, at the end': 'Im Kursblick › Gold, ganz unten',
    'Open Kursblick and tap Gold: under the price history stands «Analyses: Gold» with «Biggest setback»; choose «20 years» and the number changes.': 'Öffne Kursblick und tippe auf Gold: Unter dem Kursverlauf steht «Analysen: Gold» mit «Grösster Rückschlag»; wähle «20 Jahre», die Zahl ändert sich.',
    'Open My investments › Portfolio: under the positions stands «The same money in the index».': 'Öffne Meine Anlagen › Depot: Unter den Positionen steht «Das gleiche Geld im Index».',
    'Open Gold and scroll to the decision: with an amount a month, «Did you follow your rule?» stands under «Looking back».': 'Öffne Gold und scrolle zur Entscheidung: Mit einem Betrag pro Monat steht unter «Rückblick» «Hast du dich an deine Regel gehalten?».',
  },
};
