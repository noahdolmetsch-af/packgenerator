// «Favoriten besser sichtbar» (Noah «1-5a» 13.12.2026, Thread «Lieblingsinhalte besser sichtbar machen»): ein Thema, ein PR
export default {
  title: 'Favourites you see at once',
  lead: 'Your six most used favourites stand on top of the page, in the sidebar and behind a star in the top bar of the phone.',
  points: [
    { text: 'The page Favourites starts with «Often used»: the six you open most, then the whole list', go: { href: '#/quick', steps: [{ sel: '[data-fav-top]' }], where: 'Favourites, at the top: «Often used» stands there once you opened some favourites; before that «Lately pinned» or nothing.' } },
    { text: 'The chips are the areas of the app with their icon (Tours, Week …); your own groups stand behind «Groups»', go: { href: '#/quick', steps: [{ sel: '[data-fav-areas]' }] } },
    { text: 'On a computer the favourites stand in the sidebar; on a phone a star next to the search opens them', go: { href: '#/quick', where: 'Sidebar under the places on a computer; the star at the top, next to the search, on a phone.' } },
  ],
  small: [{ box: 'nicer', text: 'A favourite tour says when it is; the note after a star has «View»' }],
  test: [
    'Open Favourites: «Often used» stands on top with up to six tiles. Tap a chip such as «Tours»: only favourites of that area show. Tap «All».',
    'On a computer look under the places in the sidebar: the heading «Favourites» and some favourites. On a phone tap the star next to the search.',
    'Tap the star at the title of a page. The note says «View»; tapping it opens Favourites.',
  ],
  since: [],
  de: {
    'Favourites you see at once': 'Favoriten, die du sofort siehst',
    'Your six most used favourites stand on top of the page, in the sidebar and behind a star in the top bar of the phone.': 'Deine sechs meistgebrauchten Favoriten stehen oben auf der Seite, in der Seitenleiste und am Handy hinter einem Stern in der Kopfzeile.',
    'The page Favourites starts with «Often used»: the six you open most, then the whole list': 'Die Seite Favoriten beginnt mit «Oft gebraucht»: die sechs, die du am meisten öffnest, darunter die ganze Liste',
    'Favourites, at the top: «Often used» stands there once you opened some favourites; before that «Lately pinned» or nothing.': 'Favoriten, ganz oben: «Oft gebraucht» steht dort, sobald du einige Favoriten geöffnet hast; vorher «Zuletzt gemerkt» oder nichts.',
    'The chips are the areas of the app with their icon (Tours, Week …); your own groups stand behind «Groups»': 'Die Chips sind die Bereiche der App mit ihrem Symbol (Touren, Woche …); deine eigenen Gruppen stehen hinter «Gruppen»',
    'On a computer the favourites stand in the sidebar; on a phone a star next to the search opens them': 'Am Computer stehen die Favoriten in der Seitenleiste; am Handy öffnet ein Stern neben der Suche sie',
    'Sidebar under the places on a computer; the star at the top, next to the search, on a phone.': 'Seitenleiste unter den Orten am Computer; der Stern oben, neben der Suche, am Handy.',
    'A favourite tour says when it is; the note after a star has «View»': 'Eine Favoriten-Tour sagt, wann sie ist; die Notiz nach einem Stern hat «Ansehen»',
    'Open Favourites: «Often used» stands on top with up to six tiles. Tap a chip such as «Tours»: only favourites of that area show. Tap «All».': 'Öffne Favoriten: oben steht «Oft gebraucht» mit bis zu sechs Kacheln. Tippe einen Chip wie «Touren»: nur Favoriten dieses Bereichs zeigen sich. Tippe «Alle».',
    'On a computer look under the places in the sidebar: the heading «Favourites» and some favourites. On a phone tap the star next to the search.': 'Am Computer: unter den Orten in der Seitenleiste stehen die Überschrift «Favoriten» und einige Favoriten. Am Handy: tippe den Stern neben der Suche.',
    'Tap the star at the title of a page. The note says «View»; tapping it opens Favourites.': 'Tippe den Stern am Titel einer Seite. Die Notiz hat «Ansehen»; ein Tipp darauf öffnet Favoriten.',
  },
};
