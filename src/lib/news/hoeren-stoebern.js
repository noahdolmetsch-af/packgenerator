// «Stöbern» auf Hören (Noah 19.12.2026 «ich möchte links zu noch viel mehr podcast sammlungen haben. noch viel viel mehr auswahl», Antwort «1b 2a 3b 4a 5a»)
export default {
  title: 'Browse many more podcasts',
  lead: 'Listen has a new part «Browse» under the topics: links to big free podcast collections.',
  points: [
    { text: 'Apple Podcasts categories and top charts for Switzerland, Germany, Austria, the USA and Great Britain, one tap each', go: { href: '#/hoeren', where: 'Me › Listen: the closed row «Browse» under the topics.' } },
    { text: 'Lists made by people (fyyd, Listen Notes) and the podcasts of SRF, ARD Sounds and Deutschlandfunk', go: { href: '#/hoeren', where: 'Me › Listen › Browse: the groups «Lists made by people» and «Public broadcasters».' } },
    { text: 'Add your own links; hide a link you do not need (with Undo)', go: { href: '#/hoeren', where: 'Me › Listen › Browse: «Add your own link» at the end.' } },
  ],
  test: [
    'Open Me › Listen and open the row «Browse» under the topics: four groups of links appear.',
    'Tap «Sports»: the Apple Podcasts category opens in a new tab.',
    'Tap «Add your own link», type fyyd.de: the link stands under «Your links»; its «…» renames or deletes it.',
  ],
  since: [],
  de: {
    'Browse many more podcasts': 'Viel mehr Podcasts zum Stöbern',
    'Listen has a new part «Browse» under the topics: links to big free podcast collections.': 'Hören hat unter den Themen einen neuen Teil «Stöbern»: Links zu grossen kostenlosen Podcast-Sammlungen.',
    'Apple Podcasts categories and top charts for Switzerland, Germany, Austria, the USA and Great Britain, one tap each': 'Rubriken und Hitlisten von Apple Podcasts für die Schweiz, Deutschland, Österreich, die USA und Grossbritannien, je ein Tipp',
    'Me › Listen: the closed row «Browse» under the topics.': 'Ich › Hören: die zugeklappte Zeile «Stöbern» unter den Themen.',
    'Lists made by people (fyyd, Listen Notes) and the podcasts of SRF, ARD Sounds and Deutschlandfunk': 'Von Menschen zusammengestellte Listen (fyyd, Listen Notes) und die Podcasts von SRF, ARD Sounds und Deutschlandfunk',
    'Me › Listen › Browse: the groups «Lists made by people» and «Public broadcasters».': 'Ich › Hören › Stöbern: die Gruppen «Von Menschen zusammengestellt» und «Sender».',
    'Add your own links; hide a link you do not need (with Undo)': 'Eigene Links hinzufügen; einen Link, den du nicht brauchst, ausblenden (mit Rückgängig)',
    'Me › Listen › Browse: «Add your own link» at the end.': 'Ich › Hören › Stöbern: «Eigenen Link hinzufügen» am Ende.',
    'Open Me › Listen and open the row «Browse» under the topics: four groups of links appear.': 'Öffne Ich › Hören und klappe die Zeile «Stöbern» unter den Themen auf: Vier Gruppen mit Links erscheinen.',
    'Tap «Sports»: the Apple Podcasts category opens in a new tab.': 'Tippe auf «Sport»: Die Rubrik von Apple Podcasts öffnet sich in einem neuen Tab.',
    'Tap «Add your own link», type fyyd.de: the link stands under «Your links»; its «…» renames or deletes it.': 'Tippe auf «Eigenen Link hinzufügen» und schreibe fyyd.de: Der Link steht unter «Deine Links»; sein «…» benennt ihn um oder löscht ihn.',
  },
};
