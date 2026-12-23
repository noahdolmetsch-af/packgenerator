// «Meine Filme» und mehr Film-Sammlungen (Noah 23.12.2026 «D», Folge von «Mehr Videos und freie Filme»).
export default {
  title: 'My films and more film collections',
  lead: 'A star keeps a free film under «My films» and in Favourites. Four new hand-picked collections: Nature, Mountains, Travel and Documentaries.',
  points: [
    { text: 'Star at a free film: it stays under «My films» (the last chip, also without a connection) and in the tab Favourites', go: { href: '#/hoeren?tab=videos&src=filme', where: 'Me › Listen › Videos › «Free films» › ☆ at a film.' } },
    { text: 'A kept film has the ⋯ menu: change the name or delete it, with Undo', go: { href: '#/hoeren?tab=videos&src=filme', where: 'Me › Listen › Videos › «Free films» › «My films» › ⋯.' } },
    { text: 'New collections in «Free films»: Nature, Mountains, Travel, Documentaries; each film was looked at one by one', go: { href: '#/hoeren?tab=videos&src=filme', where: 'Me › Listen › Videos › «Free films» › the row of places.' } },
  ],
  small: [{ box: 'new', text: 'The tab Favourites has a group «Films»; a tap plays the film in the tab Videos' }],
  test: [
    'Open Me › Listen › Videos › «Free films» › «Nature»: eight films show; tap ☆ at one: «… is now under My films» with Undo appears.',
    'Tap the last chip «My films»: the film stands there; its ⋯ › Change the name works, and ⋯ › Delete removes it with Undo.',
    'Open the tab Favourites: the group «Films» has the film; «Watch» opens it in the tab Videos and plays it.',
  ],
  since: [],
  de: {
    'My films and more film collections': 'Meine Filme und mehr Film-Sammlungen',
    'A star keeps a free film under «My films» and in Favourites. Four new hand-picked collections: Nature, Mountains, Travel and Documentaries.': 'Ein Stern behält einen freien Film unter «Meine Filme» und in den Favoriten. Vier neue, von Hand ausgesuchte Sammlungen: Natur, Berge, Reisen und Dokumentarfilme.',
    'Star at a free film: it stays under «My films» (the last chip, also without a connection) and in the tab Favourites': 'Stern bei einem freien Film: Er bleibt unter «Meine Filme» (letzter Chip, auch ohne Verbindung) und im Reiter Favoriten',
    'Me › Listen › Videos › «Free films» › ☆ at a film.': 'Ich › Hören › Videos › «Freie Filme» › ☆ bei einem Film.',
    'A kept film has the ⋯ menu: change the name or delete it, with Undo': 'Ein behaltener Film hat das ⋯-Menü: Namen ändern oder löschen, mit Rückgängig',
    'Me › Listen › Videos › «Free films» › «My films» › ⋯.': 'Ich › Hören › Videos › «Freie Filme» › «Meine Filme» › ⋯.',
    'New collections in «Free films»: Nature, Mountains, Travel, Documentaries; each film was looked at one by one': 'Neue Sammlungen in «Freie Filme»: Natur, Berge, Reisen, Dokumentarfilme; jeder Film wurde einzeln angesehen',
    'Me › Listen › Videos › «Free films» › the row of places.': 'Ich › Hören › Videos › «Freie Filme» › die Reihe der Auswahlen.',
    'The tab Favourites has a group «Films»; a tap plays the film in the tab Videos': 'Im Reiter Favoriten steht eine Gruppe «Filme»; ein Tipp spielt den Film im Reiter Videos',
    'Open Me › Listen › Videos › «Free films» › «Nature»: eight films show; tap ☆ at one: «… is now under My films» with Undo appears.': 'Öffne Ich › Hören › Videos › «Freie Filme» › «Natur»: Acht Filme erscheinen; tippe bei einem auf ☆: «… ist jetzt unter Meine Filme» mit Rückgängig erscheint.',
    'Tap the last chip «My films»: the film stands there; its ⋯ › Change the name works, and ⋯ › Delete removes it with Undo.': 'Tippe auf den letzten Chip «Meine Filme»: Der Film steht dort; ⋯ › Namen ändern geht, ⋯ › Löschen entfernt ihn mit Rückgängig.',
    'Open the tab Favourites: the group «Films» has the film; «Watch» opens it in the tab Videos and plays it.': 'Öffne den Reiter Favoriten: Die Gruppe «Filme» enthält den Film; «Ansehen» öffnet ihn im Reiter Videos und spielt ihn.',
  },
};
