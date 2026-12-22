// «Eingeschlafen und Lesezeichen» (Noah 22.12.2026, Idee 3 von «Hörbücher ausbauen»: «Schlaf-Timer lief ab», «5 Minuten fest», «Knopf im Player, Liste im Buch», «Hörbücher und Podcasts», «Eine Zeile im Player»).
export default {
  title: 'Fell asleep? It goes on earlier',
  lead: 'When the sleep timer stops an audiobook or a podcast, it goes on 5 minutes earlier, and bookmarks keep a place.',
  points: [
    { text: 'After the sleep timer: «You probably fell asleep: on from …», with «From … after all»', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › the player card, after the sleep timer stopped it.' } },
    { text: '«Bookmark» in the player keeps the place of a chapter or an episode', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › the player card, next to the speed.' } },
    { text: 'The bookmarks stand in the window of the book and under Favourites; a tap plays from there', go: { href: '#/hoeren?tab=favoriten', where: 'Me › Listen › Favourites › «Bookmarks».' } },
  ],
  test: [
    'Play an audiobook, set the sleep timer to 5 minutes and wait: the player says it goes on 5 minutes earlier.',
    'Tap «Bookmark», then Favourites: the bookmark is there; a tap plays from that place.',
  ],
  since: [],
  de: {
    'Fell asleep? It goes on earlier': 'Eingeschlafen? Es geht früher weiter',
    'When the sleep timer stops an audiobook or a podcast, it goes on 5 minutes earlier, and bookmarks keep a place.': 'Stoppt der Schlaf-Timer ein Hörbuch oder einen Podcast, geht es 5 Minuten früher weiter, und Lesezeichen behalten eine Stelle.',
    'After the sleep timer: «You probably fell asleep: on from …», with «From … after all»': 'Nach dem Schlaf-Timer: «Du bist wohl eingeschlafen: weiter ab …», mit «Doch ab …»',
    'Me › Listen › the player card, after the sleep timer stopped it.': 'Ich › Hören › die Player-Karte, nachdem der Schlaf-Timer gestoppt hat.',
    '«Bookmark» in the player keeps the place of a chapter or an episode': '«Lesezeichen» im Player behält die Stelle eines Kapitels oder einer Folge',
    'Me › Listen › the player card, next to the speed.': 'Ich › Hören › die Player-Karte, neben dem Tempo.',
    'The bookmarks stand in the window of the book and under Favourites; a tap plays from there': 'Die Lesezeichen stehen im Fenster des Buchs und unter Favoriten; ein Tipp spielt ab dort',
    'Me › Listen › Favourites › «Bookmarks».': 'Ich › Hören › Favoriten › «Lesezeichen».',
    'Play an audiobook, set the sleep timer to 5 minutes and wait: the player says it goes on 5 minutes earlier.': 'Ein Hörbuch abspielen, den Schlaf-Timer auf 5 Minuten stellen und warten: Der Player sagt, dass es 5 Minuten früher weitergeht.',
    'Tap «Bookmark», then Favourites: the bookmark is there; a tap plays from that place.': '«Lesezeichen» tippen, dann Favoriten: Das Lesezeichen ist da; ein Tipp spielt ab dieser Stelle.',
  },
};
