// «Hören» › Radio: alle Sender mit Filtern (Noah 21.12.2026, Karte «Radio» «Alle + Sendungen nachhören», Paket C).
export default {
  title: 'Radio: all stations with filters',
  lead: 'The whole open station directory in Radio, filtered by country, language and kind.',
  points: [
    { text: '«All stations»: every station of the open directory, Swiss ones first, 24 at a time with «Load more»', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio, at the bottom.' } },
    { text: 'Filters for country, language, kind and order; on the phone behind the line «Filter»', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio › All stations.' } },
    { text: 'A search word puts the list right under the search field; chips with × take it away again', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen › Radio, on top.' } },
  ],
  small: [],
  test: [
    'Me › Listen › Radio: at the bottom «All stations» shows Swiss stations; «Load more» adds 24.',
    'Open «Filter», choose Germany and Jazz: two chips appear and the list shows German jazz stations.',
    'Search «Radio 24»: the list stands under the search field; «Show all» goes back.',
  ],
  since: [],
  de: {
    'Radio: all stations with filters': 'Radio: alle Sender mit Filtern',
    'The whole open station directory in Radio, filtered by country, language and kind.': 'Das ganze offene Senderverzeichnis im Radio, gefiltert nach Land, Sprache und Art.',
    '«All stations»: every station of the open directory, Swiss ones first, 24 at a time with «Load more»': '«Alle Sender»: jeder Sender des offenen Verzeichnisses, Schweizer zuerst, je 24 mit «Mehr laden»',
    'Me › Listen › Radio, at the bottom.': 'Ich › Hören › Radio, ganz unten.',
    'Filters for country, language, kind and order; on the phone behind the line «Filter»': 'Filter für Land, Sprache, Art und Reihenfolge; am Handy hinter der Zeile «Filter»',
    'Me › Listen › Radio › All stations.': 'Ich › Hören › Radio › Alle Sender.',
    'A search word puts the list right under the search field; chips with × take it away again': 'Ein Suchwort stellt die Liste direkt unter das Suchfeld; Chips mit × nehmen es wieder weg',
    'Me › Listen › Radio, on top.': 'Ich › Hören › Radio, oben.',
    'Me › Listen › Radio: at the bottom «All stations» shows Swiss stations; «Load more» adds 24.': 'Ich › Hören › Radio: ganz unten zeigt «Alle Sender» Schweizer Sender; «Mehr laden» bringt 24 weitere.',
    'Open «Filter», choose Germany and Jazz: two chips appear and the list shows German jazz stations.': '«Filter» öffnen, Deutschland und Jazz wählen: Zwei Chips erscheinen und die Liste zeigt deutsche Jazz-Sender.',
    'Search «Radio 24»: the list stands under the search field; «Show all» goes back.': '«Radio 24» suchen: Die Liste steht unter dem Suchfeld; «Alle zeigen» geht zurück.',
  },
};
