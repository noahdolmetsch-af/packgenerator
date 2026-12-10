/**
 * «Mehr» im Menü-Blatt (Noah «1a 2a 3a 4a» 07.12.2026, Navigations-Test, docs/decisions/menue-blatt-handy.md): functions that were only reachable
 * through «Ich» or «Karte der App» get a fixed place in the Menu window of a phone. Labels are English keys for t() (the names of docs/namen.md).
 * place: the place whose page it is (for the check that a row is lit when you are there).
 */
export const MENU_MORE = [
  { key: 'quick', href: '#/quick', label: 'Favourites' },
  { key: 'kurse', href: '#/kurse', label: 'Kursblick' },
  { key: 'hoeren', href: '#/hoeren', label: 'Listen|place' },
  { key: 'gemeinden', href: '#/trips/gemeinden', label: 'New municipalities' },
  { key: 'features', href: '#/features', label: 'Help and functions' },
];

/**
 * «Menü-Symbol markiert die Seite» (Noah «2a» 09.12.2026, Navigations-Test): on a phone the pages that are only reached through the Menu window
 * (Wetter, Favoriten, Kursblick, Hören, Hilfe) light the menu button, like the bar lights the place you are in. true = the open page is one of them.
 */
export function menuHere(place, hash) {
  if (place === 'weather') return true;
  const path = String(hash || '').split('?')[0].replace(/\/$/, '');
  return MENU_MORE.some((m) => m.key !== 'gemeinden' && (path === m.href || path.startsWith(m.href + '/')));
}
