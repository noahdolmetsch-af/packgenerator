// «Hören» › Radio: alle Sender mit Filtern (Noah 21.12.2026, Karte «Radio» «Alle + Sendungen nachhören», Paket C).
export default {
  title: 'Radio: all stations and shows to catch up on',
  lead: 'The whole open station directory in Radio, filtered by country, language and kind, and shows of SRF and Deutschlandfunk to catch up on.',
  points: [
    { text: '«All stations»: every station of the open directory, Swiss ones first, 24 at a time with «Load more»', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio, at the bottom.' } },
    { text: 'Filters for country, language, kind and order (on the phone behind the line «Filter»); a search word works together with them', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio › All stations.' } },
    { text: '«Catch up on shows»: shows of SRF and Deutschlandfunk as podcasts, opened with all their episodes', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio › Catch up on shows.' } },
  ],
  small: [],
  test: [
    'Me › Listen › Radio: at the bottom «All stations» shows Swiss stations; «Load more» adds 24.',
    'Open «Filter», choose Germany and Jazz: two chips appear and the list shows German jazz stations.',
    'Under «Catch up on shows» choose Deutschlandfunk Kultur and tap a show: its window lists the episodes.',
    'Search «Radio 24»: the list stands under the search field; «Show all» goes back.',
  ],
  since: [],
  de: {
    'Radio: all stations and shows to catch up on': 'Radio: alle Sender und Sendungen zum Nachhören',
    'The whole open station directory in Radio, filtered by country, language and kind, and shows of SRF and Deutschlandfunk to catch up on.': 'Das ganze offene Senderverzeichnis im Radio, gefiltert nach Land, Sprache und Art, und Sendungen von SRF und Deutschlandfunk zum Nachhören.',
    '«All stations»: every station of the open directory, Swiss ones first, 24 at a time with «Load more»': '«Alle Sender»: jeder Sender des offenen Verzeichnisses, Schweizer zuerst, je 24 mit «Mehr laden»',
    'Me › Listen › Radio, at the bottom.': 'Ich › Hören › Radio, ganz unten.',
    'Filters for country, language, kind and order (on the phone behind the line «Filter»); a search word works together with them': 'Filter für Land, Sprache, Art und Reihenfolge (am Handy hinter der Zeile «Filter»); ein Suchwort wirkt zusammen mit ihnen',
    'Me › Listen › Radio › All stations.': 'Ich › Hören › Radio › Alle Sender.',
    'Me › Listen › Radio › Catch up on shows.': 'Ich › Hören › Radio › Sendungen nachhören.',
    '«Catch up on shows»: shows of SRF and Deutschlandfunk as podcasts, opened with all their episodes': '«Sendungen nachhören»: Sendungen von SRF und Deutschlandfunk als Podcast, mit allen Folgen',
    'Under «Catch up on shows» choose Deutschlandfunk Kultur and tap a show: its window lists the episodes.': 'Unter «Sendungen nachhören» «Deutschlandfunk Kultur» wählen und eine Sendung tippen: Ihr Fenster zeigt die Folgen.',
    'Me › Listen › Radio: at the bottom «All stations» shows Swiss stations; «Load more» adds 24.': 'Ich › Hören › Radio: ganz unten zeigt «Alle Sender» Schweizer Sender; «Mehr laden» bringt 24 weitere.',
    'Open «Filter», choose Germany and Jazz: two chips appear and the list shows German jazz stations.': '«Filter» öffnen, Deutschland und Jazz wählen: Zwei Chips erscheinen und die Liste zeigt deutsche Jazz-Sender.',
    'Search «Radio 24»: the list stands under the search field; «Show all» goes back.': '«Radio 24» suchen: Die Liste steht unter dem Suchfeld; «Alle zeigen» geht zurück.',
  },
};
