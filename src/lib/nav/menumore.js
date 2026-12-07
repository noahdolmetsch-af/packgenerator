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
