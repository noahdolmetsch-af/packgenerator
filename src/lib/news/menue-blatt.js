// «Menü klarer machen, Handy und Computer gleich» (Noah «1-5a» 07.12.2026, «1a 2a 3a 4a» 07.12.2026): das Menü-Blatt am Handy
export default {
  title: 'One menu list on the phone, like on the computer',
  lead: 'A new button «Menu» next to «PG» opens every place with its pages, as the sidebar does on a computer.',
  points: [
    { text: 'Tap «Menu» in the top bar: all places in your order, the pages of the place you are in, «Weather» and «Me»', go: { href: '#/week', steps: [{ sel: '[data-menu-button]' }], where: 'On the phone: the button «Menu» in the top bar.' } },
    { text: 'Under «More»: Favourites, Kursblick, Listen, New municipalities and Help and functions have a fixed place', go: { href: '#/week', steps: [{ sel: '[data-menu-button]' }, { sel: '[data-menu-more-list]' }], where: 'On the phone: «Menu» in the top bar › «More».' } },
  ],
  small: [{ box: 'new', text: 'The bar at the bottom stays as it was' }],
  test: [
    'On the phone open Plan and tap «Menu» (next to «PG»): the list shows Today, Plan, Trips, Bikes and gear, Analysis, Weather and Me; Plan is lit with its tabs.',
    'Tap «Weather»: the weather page opens and the window closes.',
    'Open «Menu» again and tap «Kursblick» under «More»: it opens.',
  ],
  ohneBild: 'The window is new and opens only after a tap on the new «Menu» button; the pictures of the pull request (phone, laptop, computer) show it.',
  since: [],
  de: {
    'One menu list on the phone, like on the computer': 'Eine Menü-Liste am Handy, wie am Computer',
    'A new button «Menu» next to «PG» opens every place with its pages, as the sidebar does on a computer.': 'Ein neuer Knopf «Menü» neben «PG» öffnet alle Orte mit ihren Seiten, so wie die Seitenleiste am Computer.',
    'Tap «Menu» in the top bar: all places in your order, the pages of the place you are in, «Weather» and «Me»': 'Tippe oben auf «Menü»: alle Orte in deiner Reihenfolge, die Seiten des Ortes, in dem du bist, «Wetter» und «Ich»',
    'Under «More»: Favourites, Kursblick, Listen, New municipalities and Help and functions have a fixed place': 'Unter «Mehr»: Favoriten, Kursblick, Hören, Neue Gemeinden und Hilfe und Funktionen haben einen festen Platz',
    'On the phone: the button «Menu» in the top bar.': 'Am Handy: der Knopf «Menü» in der oberen Leiste.',
    'On the phone: «Menu» in the top bar › «More».': 'Am Handy: «Menü» in der oberen Leiste › «Mehr».',
    'The bar at the bottom stays as it was': 'Die Leiste unten bleibt, wie sie war',
    'On the phone open Plan and tap «Menu» (next to «PG»): the list shows Today, Plan, Trips, Bikes and gear, Analysis, Weather and Me; Plan is lit with its tabs.': 'Öffne am Handy Woche und tippe auf «Menü» (neben «PG»): Die Liste zeigt Heute, Woche, Touren, Velos und Material, Auswerten, Wetter und Ich; Woche ist hervorgehoben, mit ihren Reitern.',
    'Tap «Weather»: the weather page opens and the window closes.': 'Tippe auf «Wetter»: Die Wetter-Seite öffnet sich und das Fenster schliesst.',
    'Open «Menu» again and tap «Kursblick» under «More»: it opens.': 'Öffne «Menü» noch einmal und tippe unter «Mehr» auf «Kursblick»: Es öffnet sich.',
  },
};
