// «Kursblick» Depot wie bei der Bank (Noah 27.12.2026 «1:1 in kursblick abbilden mit noch vielen weiteren analysen», «1c 2a 3abc 4a 5abcd»)
export default {
  title: 'Kursblick: your portfolio like at the bank, and more',
  lead: 'Paste the buys from your bank app as they are, see your positions in a table like the bank’s, the real profit after fees, what a buy would change, and more.',
  points: [
    {
      text: '«Read in a list» now takes the transactions of your bank app as they are, with the real day of each buy; each bank name gets its symbol once and Kursblick remembers it. The positions stand in a table like the bank’s, with a tap on a heading to see what the column means',
      go: { href: '#/kurse/anlagen/depot' },
    },
    {
      text: '«Real profit» shows the profit after the fees of the buys and what selling everything today would cost (stamp duty and your fee table); «What if I buy …» shows how the shares of your whole picture would look after a buy and which amount reaches a goal',
      go: { href: '#/kurse/anlagen/depot' },
    },
    {
      text: '«The same money in the index» now has a chart: your portfolio and the same money in the SMI and a world fund day by day, with a numbered mark on each day of a buy or a sale',
      go: { href: '#/kurse/anlagen/depot' },
    },
    {
      text: 'On Today, one quiet line appears when your portfolio moved 2 % or more at the last close; on a calm day Today stays as it is',
      go: { href: '#/' },
    },
    {
      text: '«Your portfolio, looked at closer» shows the biggest position and the currencies, how much the portfolio swung in 12 months, and what the funds cost per year',
      go: { href: '#/kurse/anlagen/depot' },
    },
  ],
  small: [
    { box: 'new', text: 'A list can have a fifth column with the day of the purchase (for example 23.12.2026)' },
    { box: 'new', text: 'Everything is counted on your device; nothing is bought and nothing is advice' },
  ],
  test: [
    'Open Kursblick › My investments › Portfolio, tap «Read in a list» and paste the transactions of your bank app: Kursblick asks for one symbol per name and shows the buys with their real days.',
    'Look at the table «Positions»: tap «Cost price» and a line says what the column means.',
    'Look at «Real profit» and «What if I buy …»: write an amount and see the shares before and after.',
    'Look at «The same money in the index»: below the numbers the chart shows your portfolio and the index, and a number marks each day of a buy or a sale.',
  ],
  since: [],
  de: {
    'Kursblick: your portfolio like at the bank, and more': 'Kursblick: dein Depot wie bei der Bank, und mehr',
    'Paste the buys from your bank app as they are, see your positions in a table like the bank’s, the real profit after fees, what a buy would change, and more.': 'Füge die Käufe aus deiner Bank-App so ein, wie sie sind, und sieh deine Posten in einer Tabelle wie bei der Bank, den echten Gewinn nach Gebühren, was ein Kauf verändern würde, und mehr.',
    '«Read in a list» now takes the transactions of your bank app as they are, with the real day of each buy; each bank name gets its symbol once and Kursblick remembers it. The positions stand in a table like the bank’s, with a tap on a heading to see what the column means': '«Liste einlesen» nimmt jetzt die Transaktionen deiner Bank-App so, wie sie sind, mit dem echten Tag jedes Kaufs; jeder Name der Bank bekommt einmal sein Symbol und Kursblick merkt es sich. Die Posten stehen in einer Tabelle wie bei der Bank, ein Tipp auf eine Überschrift sagt, was die Spalte bedeutet',
    '«Real profit» shows the profit after the fees of the buys and what selling everything today would cost (stamp duty and your fee table); «What if I buy …» shows how the shares of your whole picture would look after a buy and which amount reaches a goal': '«Echter Gewinn» zeigt den Gewinn nach den Gebühren der Käufe und was alles heute zu verkaufen kosten würde (Stempelsteuer und deine Gebührentabelle); «Was wäre, wenn ich kaufe …» zeigt, wie die Anteile deines Gesamtbilds nach einem Kauf aussähen und welcher Betrag ein Ziel erreicht',
    '«The same money in the index» now has a chart: your portfolio and the same money in the SMI and a world fund day by day, with a numbered mark on each day of a buy or a sale': '«Das gleiche Geld im Index» hat jetzt ein Diagramm: dein Depot und das gleiche Geld im SMI und in einem Welt-Fonds, Tag für Tag, mit einer nummerierten Marke an jedem Tag eines Kaufs oder Verkaufs',
    'On Today, one quiet line appears when your portfolio moved 2 % or more at the last close; on a calm day Today stays as it is': 'Auf Heute erscheint eine ruhige Zeile, wenn sich dein Depot beim letzten Schluss um 2 % oder mehr bewegt hat; an einem ruhigen Tag bleibt Heute, wie es ist',
    'Look at «The same money in the index»: below the numbers the chart shows your portfolio and the index, and a number marks each day of a buy or a sale.': 'Schau «Das gleiche Geld im Index» an: unter den Zahlen zeigt das Diagramm dein Depot und den Index, und eine Zahl markiert jeden Tag eines Kaufs oder Verkaufs.',
    '«Your portfolio, looked at closer» shows the biggest position and the currencies, how much the portfolio swung in 12 months, and what the funds cost per year': '«Dein Depot genauer angeschaut» zeigt den grössten Posten und die Währungen, wie stark das Depot in 12 Monaten geschwankt hat und was die Fonds pro Jahr kosten',
    'A list can have a fifth column with the day of the purchase (for example 23.12.2026)': 'Eine Liste kann eine fünfte Spalte mit dem Kauftag haben (zum Beispiel 23.12.2026)',
    'Everything is counted on your device; nothing is bought and nothing is advice': 'Alles wird auf deinem Gerät gerechnet; nichts wird gekauft und nichts ist ein Rat',
    'Open Kursblick › My investments › Portfolio, tap «Read in a list» and paste the transactions of your bank app: Kursblick asks for one symbol per name and shows the buys with their real days.': 'Öffne Kursblick › Meine Anlagen › Depot, tippe auf «Liste einlesen» und füge die Transaktionen deiner Bank-App ein: Kursblick fragt nach einem Symbol je Name und zeigt die Käufe mit ihren echten Tagen.',
    'Look at the table «Positions»: tap «Cost price» and a line says what the column means.': 'Schau die Tabelle «Posten» an: Tippe auf «Einstandskurs», dann steht eine Zeile da, was die Spalte bedeutet.',
    'Look at «Real profit» and «What if I buy …»: write an amount and see the shares before and after.': 'Schau «Echter Gewinn» und «Was wäre, wenn ich kaufe …» an: Schreibe einen Betrag und sieh die Anteile vorher und nachher.',
  },
};
