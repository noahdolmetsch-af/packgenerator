/**
 * «Weitere Orte» (Noah «2b» 13.12.2026, kompletter Navigationstest, Vorschlag 7, docs/decisions/weitere-orte-offen.md): ONE list of the places that
 * have no tab in the bar. It stands open under Ich (src/pages/Me.svelte) and in the Menu window of a phone (MenuSheet.svelte), the same rows in
 * the same order. Before, «Mehr» under Ich was a closed fold and the menu showed another choice.
 * Labels and lines are English keys for t() (the names of docs/namen.md). key: the name for tests and for the row's attribute.
 *   ich: false   the row stays out of the list under Ich (the group «Help» there holds it already).
 *   lit: false   the page does not light the menu button (it belongs to Ich or to Touren, the other buttons say where you are).
 */
export const MENU_MORE = [
  { key: 'quick', href: '#/quick', label: 'Favourites', sub: 'The pages and places you starred, in one list', icon: 'star' },
  { key: 'kurse', href: '#/kurse', label: 'Kursblick', sub: 'Gold and the SMI, with the close of the day before', icon: 'trend' },
  { key: 'hoeren', href: '#/hoeren', label: 'Listen|place', sub: 'New podcast episodes for the topics of your app', icon: 'headphones' },
  { key: 'gemeinden', href: '#/trips/gemeinden', label: 'New municipalities', sub: 'Tours that tick off municipalities you have not seen', icon: 'map', lit: false },
  { key: 'ideen', href: '#/me/ideen', label: 'Dreams, wishlist, ideas', sub: 'Everything you wish for and think of, in three words', icon: 'bulb', lit: false },
  { key: 'tennis', href: '#/me/tennis', label: 'Offers and requests', sub: 'Free times, link for parents, requests, customers', icon: 'clock', lit: false },
  { key: 'next', href: '#/me/next', label: 'Project shelf', sub: 'Ideas, the way, what waits for you', icon: 'folder', lit: false },
  { key: 'aiprojects', href: '#/me/ki-projekte', label: 'My AI projects', sub: 'Your own links to projects, threads and chats', icon: 'chat', lit: false },
  { key: 'apps', href: '#/me/apps', label: 'Small apps', sub: 'Own icon on the phone, same data', icon: 'grid', lit: false },
  { key: 'selten', href: '#/me/selten', label: 'Rarely used', sub: 'What you have not opened for a long time', icon: 'hourglass', lit: false },
  { key: 'features', href: '#/features', label: 'Help and functions', sub: 'Everything the app can do', icon: 'help', ich: false },
];

/** The rows of the list under Ich: the same list without the rows Ich holds in another group. */
export const ICH_ORTE = MENU_MORE.filter((m) => m.ich !== false);

/**
 * «Menü-Symbol markiert die Seite» (Noah «2a» 09.12.2026, Navigations-Test): on a phone the pages that are only reached through the Menu window
 * (Wetter, Favoriten, Kursblick, Hören, Hilfe) light the menu button, like the bar lights the place you are in. true = the open page is one of them.
 */
export function menuHere(place, hash) {
  if (place === 'weather') return true;
  const path = String(hash || '').split('?')[0].replace(/\/$/, '');
  return MENU_MORE.some((m) => m.lit !== false && (path === m.href || path.startsWith(m.href + '/')));
}
