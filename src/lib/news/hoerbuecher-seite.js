// «Hörbücher» als grosse Seite (Noah 21.12.2026 «hörbücher ausbauen … riesige auswahl, filtermöglichkeiten», Antwort «1-5a»).
export default {
  title: 'Audiobooks: the whole free shelf, with filters',
  lead: 'The tab Audiobooks now opens the whole free shelf of LibriVox: more than 22 000 books, 852 of them in German, with covers.',
  points: [
    { text: 'Search by title, author or voice; filter by language, length and kind (adventure, crime, Switzerland and mountains, fairy tales …), order by popular, new or A–Z; «Load more» goes on', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › tab «Audiobooks».' } },
    { text: 'Shelves with covers on top: adventure and travel, Switzerland and mountains, crime, fairy tales; a tap on a cover first shows what the book is about and its chapters; «Listen» plays it from where you stopped', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › shelves on top.' } },
    { text: 'At the end: more free listening at ARD, SRF and Deutschlandfunk', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › at the end.' } },
  ],
  small: [{ box: 'nicer', text: 'The shelves «Popular in German» and «In English: adventure» became the list and the language filter' }],
  test: [
    'Me › Listen › Audiobooks: shelves with covers on top, below «All audiobooks» with the number in German.',
    'Choose the kind «Crime» (phone: open «Filter» first): only crime stories; tap × on the chip: everything again.',
    'Choose the length «Under 1 h», then «Load more»; tap a cover on a shelf: a window shows the text and the chapters, «Listen» plays the book.',
  ],
  since: [],
  de: {
    'Audiobooks: the whole free shelf, with filters': 'Hörbücher: das ganze freie Regal, mit Filtern',
    'The tab Audiobooks now opens the whole free shelf of LibriVox: more than 22 000 books, 852 of them in German, with covers.': 'Der Reiter Hörbücher öffnet jetzt das ganze freie Regal von LibriVox: über 22 000 Bücher, 852 davon auf Deutsch, mit Titelbildern.',
    'Search by title, author or voice; filter by language, length and kind (adventure, crime, Switzerland and mountains, fairy tales …), order by popular, new or A–Z; «Load more» goes on':
      'Suchen nach Titel, Autor oder Stimme; filtern nach Sprache, Länge und Art (Abenteuer, Krimis, Schweiz und Berge, Märchen …), ordnen nach beliebt, neu oder A–Z; «Mehr laden» geht weiter',
    'Me › Listen › tab «Audiobooks».': 'Ich › Hören › Reiter «Hörbücher».',
    'Shelves with covers on top: adventure and travel, Switzerland and mountains, crime, fairy tales; a tap on a cover first shows what the book is about and its chapters; «Listen» plays it from where you stopped':
      'Regale mit Titelbildern oben: Abenteuer und Reisen, Schweiz und Berge, Krimis, Märchen; ein Tipp auf ein Titelbild zeigt zuerst, worum es geht, und die Kapitel; «Anhören» spielt es, dort wo du aufgehört hast',
    'Me › Listen › Audiobooks › shelves on top.': 'Ich › Hören › Hörbücher › Regale oben.',
    'At the end: more free listening at ARD, SRF and Deutschlandfunk': 'Am Ende: mehr kostenlos hören bei ARD, SRF und Deutschlandfunk',
    'Me › Listen › Audiobooks › at the end.': 'Ich › Hören › Hörbücher › am Ende.',
    'The shelves «Popular in German» and «In English: adventure» became the list and the language filter': 'Die Regale «Beliebt auf Deutsch» und «Auf Englisch: Abenteuer» wurden zur Liste und zum Sprachfilter',
    'Me › Listen › Audiobooks: shelves with covers on top, below «All audiobooks» with the number in German.': 'Ich › Hören › Hörbücher: oben Regale mit Titelbildern, darunter «Alle Hörbücher» mit der Zahl auf Deutsch.',
    'Choose the kind «Crime» (phone: open «Filter» first): only crime stories; tap × on the chip: everything again.': 'Die Art «Krimis» wählen (Handy: zuerst «Filter» öffnen): nur Krimis; × am Chip tippen: wieder alles.',
    'Choose the length «Under 1 h», then «Load more»; tap a cover on a shelf: a window shows the text and the chapters, «Listen» plays the book.': 'Die Länge «Unter 1 h» wählen, dann «Mehr laden»; ein Titelbild in einem Regal tippen: Ein Fenster zeigt Text und Kapitel, «Anhören» spielt das Buch.',
  },
};
