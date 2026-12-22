// «Mehr Videos und freie Filme» (Noah 21.12.2026, «mehr Folgen und mehr Quellen», Paket D, Antwort «c»).
export default {
  title: 'More videos and free films',
  lead: 'Under Videos there are now three parts: YouTube with «More videos» that keeps on loading, old free films from the Internet Archive, and video podcasts with their own search.',
  points: [
    { text: 'YouTube: «More videos» asks YouTube for the next page when all shown ones are used up (up to 48 videos per topic)', go: { href: '#/hoeren?tab=videos', where: 'Me › Listen › Videos › a topic › «More videos».' } },
    { text: 'New part «Free films»: Classics, Silent films, Educational films, Cartoons; search, «More films», plays in the archive\'s own player', go: { href: '#/hoeren?tab=videos&src=filme', where: 'Me › Listen › Videos › «Free films».' } },
    { text: 'Video podcasts are their own part now, with a search field of their own and «More videos»', go: { href: '#/hoeren?tab=videos&src=pods', where: 'Me › Listen › Videos › «Video podcasts».' } },
  ],
  small: [{ box: 'new', text: 'The row «YouTube · Free films · Video podcasts» stands under the video; YouTube stays the first part' }],
  test: [
    'Open Me › Listen › Videos: under the video stands a row with three parts; YouTube is chosen.',
    'Tap «More videos» in a topic until all shown ones are used up: the next tap brings further videos.',
    'Tap «Free films», pick «Silent films», tap a picture: the film plays on top; «More films» brings the next twelve.',
    'Tap «Video podcasts» and search «Bikepacking»: the episodes that are videos show, four first.',
  ],
  since: [],
  de: {
    'More videos and free films': 'Mehr Videos und freie Filme',
    'Under Videos there are now three parts: YouTube with «More videos» that keeps on loading, old free films from the Internet Archive, and video podcasts with their own search.': 'Unter Videos gibt es jetzt drei Teile: YouTube mit «Mehr Videos», das weiterlädt, alte freie Filme aus dem Internet Archive und Video-Podcasts mit eigener Suche.',
    'YouTube: «More videos» asks YouTube for the next page when all shown ones are used up (up to 48 videos per topic)': 'YouTube: «Mehr Videos» fragt YouTube nach der nächsten Seite, wenn alle gezeigten aufgebraucht sind (bis zu 48 Videos pro Thema)',
    'Me › Listen › Videos › a topic › «More videos».': 'Ich › Hören › Videos › ein Thema › «Mehr Videos».',
    "New part «Free films»: Classics, Silent films, Educational films, Cartoons; search, «More films», plays in the archive's own player": 'Neuer Teil «Freie Filme»: Klassiker, Stummfilme, Lehrfilme, Trickfilme; Suche, «Mehr Filme», spielt im eigenen Player des Archivs',
    'Me › Listen › Videos › «Free films».': 'Ich › Hören › Videos › «Freie Filme».',
    'Video podcasts are their own part now, with a search field of their own and «More videos»': 'Video-Podcasts sind jetzt ein eigener Teil, mit eigenem Suchfeld und «Mehr Videos»',
    'Me › Listen › Videos › «Video podcasts».': 'Ich › Hören › Videos › «Video-Podcasts».',
    'The row «YouTube · Free films · Video podcasts» stands under the video; YouTube stays the first part': 'Die Zeile «YouTube · Freie Filme · Video-Podcasts» steht unter dem Video; YouTube bleibt der erste Teil',
    'Open Me › Listen › Videos: under the video stands a row with three parts; YouTube is chosen.': 'Öffne Ich › Hören › Videos: Unter dem Video steht eine Zeile mit drei Teilen; YouTube ist gewählt.',
    'Tap «More videos» in a topic until all shown ones are used up: the next tap brings further videos.': 'Tippe in einem Thema auf «Mehr Videos», bis alle gezeigten aufgebraucht sind: Der nächste Tipp bringt weitere Videos.',
    'Tap «Free films», pick «Silent films», tap a picture: the film plays on top; «More films» brings the next twelve.': 'Tippe auf «Freie Filme», wähle «Stummfilme», tippe auf ein Bild: Der Film spielt oben; «Mehr Filme» bringt die nächsten zwölf.',
    'Tap «Video podcasts» and search «Bikepacking»: the episodes that are videos show, four first.': 'Tippe auf «Video-Podcasts» und suche «Bikepacking»: Die Folgen, die Videos sind, erscheinen, zuerst vier.',
  },
};
