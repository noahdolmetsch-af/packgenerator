// «Kursblick» zweite Quellen (Noah 06.12.2026 «4b»): Dollarkurs von der EZB, Bitcoin und Ether von CoinGecko, Teuerung monatlich vom BFS
export default {
  title: 'Kursblick: more sources for the prices',
  lead: 'If one price service does not answer, Kursblick now has more to turn to, and the consumer prices come in months instead of years.',
  ohneBild: 'The change sits in the server and in one line of text on the Sources tab; the price services cannot be reached from the test machine, so a picture would only show invented numbers.',
  points: [
    { text: 'The dollar rate has the European Central Bank as a third source, and Bitcoin and Ether have CoinGecko as a second one, so a price is missing less often', go: { href: '#/kurse/quellen', steps: [{ sel: '[data-quellen]' }], where: 'In Kursblick, tab «Sources»' } },
    { text: 'For «Gold after inflation» the Federal Statistical Office gives the consumer prices one value a month instead of one a year; if it does not answer, the World Bank takes over', go: { href: '#/kurse/gold', steps: [{ sel: '[data-gold-real]' }], where: 'In Kursblick, tab «Gold», card «Gold after inflation»' } },
  ],
  small: [
    { box: 'nicer', text: 'Under every price on the Sources tab stands which source answered' },
  ],
  test: ['Open Kursblick, tab «Sources»: the text names the European Central Bank and CoinGecko, and under every price stands the source that answered.', 'Open tab «Gold» and scroll to «Gold after inflation»: pick a year; the last line names the source of the index and says if it has one value a month or a year.'],
  since: [],
  de: {
    'Kursblick: more sources for the prices': 'Kursblick: mehr Quellen für die Preise',
    'If one price service does not answer, Kursblick now has more to turn to, and the consumer prices come in months instead of years.': 'Wenn ein Preisdienst nicht antwortet, hat Kursblick jetzt mehr, woran es sich halten kann, und die Konsumentenpreise kommen in Monaten statt in Jahren.',
    'The change sits in the server and in one line of text on the Sources tab; the price services cannot be reached from the test machine, so a picture would only show invented numbers.': 'Die Änderung steckt im Server und in einer Textzeile im Reiter Quellen; die Preisdienste sind von der Testmaschine nicht erreichbar, ein Bild zeigte nur erfundene Zahlen.',
    'The dollar rate has the European Central Bank as a third source, and Bitcoin and Ether have CoinGecko as a second one, so a price is missing less often': 'Der Dollarkurs hat die Europäische Zentralbank als dritte Quelle, Bitcoin und Ether haben CoinGecko als zweite, darum fehlt ein Preis seltener',
    'In Kursblick, tab «Sources»': 'In Kursblick, Reiter «Quellen»',
    'For «Gold after inflation» the Federal Statistical Office gives the consumer prices one value a month instead of one a year; if it does not answer, the World Bank takes over': 'Für «Gold nach Teuerung» gibt das Bundesamt für Statistik die Konsumentenpreise mit einem Wert pro Monat statt einem pro Jahr; antwortet es nicht, springt die Weltbank ein',
    'In Kursblick, tab «Gold», card «Gold after inflation»': 'In Kursblick, Reiter «Gold», Karte «Gold nach Teuerung»',
    'Under every price on the Sources tab stands which source answered': 'Unter jedem Preis im Reiter Quellen steht, welche Quelle geantwortet hat',
    'Open Kursblick, tab «Sources»: the text names the European Central Bank and CoinGecko, and under every price stands the source that answered.': 'Öffne Kursblick, Reiter «Quellen»: Der Text nennt die Europäische Zentralbank und CoinGecko, und unter jedem Preis steht die Quelle, die geantwortet hat.',
    'Open tab «Gold» and scroll to «Gold after inflation»: pick a year; the last line names the source of the index and says if it has one value a month or a year.': 'Öffne den Reiter «Gold» und scrolle zu «Gold nach Teuerung»: Wähle ein Jahr; die letzte Zeile nennt die Quelle des Index und sagt, ob er einen Wert pro Monat oder pro Jahr hat.',
  },
};
