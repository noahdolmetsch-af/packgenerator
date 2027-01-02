// Kursblick klarer (Noah «alles verbesser» 01.01.2027, Thread «Kursblick mit impeccable testen»)
export default {
  title: 'Kursblick: clearer on the phone and in the depot',
  lead: 'The table of positions fits the phone, the depot page puts the value first, one name for each thing, and gold starts with its price.',
  points: [
    { text: 'The table of positions shows product, total value and profit on the phone; «All columns» opens the rest', go: { href: '#/kurse/anlagen/depot', where: 'Kursblick › My investments › Depot › Positions.' } },
    { text: 'The depot page has two small buttons in one row, the value first and two columns on a computer', go: { href: '#/kurse/anlagen/depot' } },
    { text: 'The tab Gold starts with today’s price; the wish list is called «Wish list» everywhere; «My numbers» is now «Holdings by hand»', go: { href: '#/kurse/gold' } },
  ],
  small: [{ box: 'fixed', text: 'A change that rounds to 0.0 % is no longer red' }, { box: 'fixed', text: 'On the phone the chart says «Touch and slide», not «Mouse»' }, { box: 'nicer', text: 'Ideas: numbers no longer stick together; Markets: the tick boxes explain themselves' }],
  ohneBild: true,
  test: [
    'Open Kursblick › My investments › Depot on the phone: the table shows product, total value and profit; «All columns» shows the rest and «Fewer columns» closes it again.',
    'Open the tab Gold: the big price stands first, the table and the sale calculator follow; on a title page of gold a button leads to the same tab.',
    'Look at a depot on a computer: the table is full width, below it two columns; with no depot, «Your whole picture» is one closed row.',
  ],
  since: [],
  de: {
    'Kursblick: clearer on the phone and in the depot': 'Kursblick: klarer am Handy und im Depot',
    'The table of positions fits the phone, the depot page puts the value first, one name for each thing, and gold starts with its price.': 'Die Posten-Tabelle passt aufs Handy, die Depot-Seite zeigt zuerst den Wert, jedes Ding hat einen Namen, und Gold beginnt mit dem Preis.',
    'The table of positions shows product, total value and profit on the phone; «All columns» opens the rest': 'Die Posten-Tabelle zeigt am Handy Produkt, Totalwert und Gewinn; «Alle Spalten» öffnet den Rest',
    'Kursblick › My investments › Depot › Positions.': 'Kursblick › Meine Anlagen › Depot › Posten.',
    'The depot page has two small buttons in one row, the value first and two columns on a computer': 'Die Depot-Seite hat zwei kleine Knöpfe in einer Zeile, den Wert zuerst und am Computer zwei Spalten',
    'The tab Gold starts with today’s price; the wish list is called «Wish list» everywhere; «My numbers» is now «Holdings by hand»': 'Der Reiter Gold beginnt mit dem Preis von heute; die Wunschliste heisst überall «Wunschliste»; «Meine Zahlen» heisst jetzt «Bestand von Hand»',
    'A change that rounds to 0.0 % is no longer red': 'Eine Veränderung, die auf 0.0 % rundet, ist nicht mehr rot',
    'On the phone the chart says «Touch and slide», not «Mouse»': 'Am Handy sagt das Diagramm «Tippe und wische», nicht «Maus»',
    'Ideas: numbers no longer stick together; Markets: the tick boxes explain themselves': 'Ideen: die Zahlen kleben nicht mehr aneinander; Märkte: die Kästchen erklären sich selbst',
    'Open Kursblick › My investments › Depot on the phone: the table shows product, total value and profit; «All columns» shows the rest and «Fewer columns» closes it again.': 'Öffne am Handy Kursblick › Meine Anlagen › Depot: Die Tabelle zeigt Produkt, Totalwert und Gewinn; «Alle Spalten» zeigt den Rest, «Weniger Spalten» schliesst wieder.',
    'Open the tab Gold: the big price stands first, the table and the sale calculator follow; on a title page of gold a button leads to the same tab.': 'Öffne den Reiter Gold: Der grosse Preis steht zuerst, Tabelle und Verkaufsrechner folgen; auf der Titel-Seite von Gold führt ein Knopf zum selben Reiter.',
    'Look at a depot on a computer: the table is full width, below it two columns; with no depot, «Your whole picture» is one closed row.': 'Sieh dir ein Depot am Computer an: Die Tabelle hat die volle Breite, darunter stehen zwei Spalten; ohne Depot ist «Dein Gesamtbild» eine zugeklappte Zeile.',
  },
};
