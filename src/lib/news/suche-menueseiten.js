// «Suche findet Menü-Seiten» (Noah «jetzt» 11.12.2026, Navigationstest): Handbuch, Kursblick, Hilfe, Heute und die anderen Menü-Seiten sind Treffer
export default {
  title: 'Search finds the pages of the menu',
  lead: 'Handbook, Kursblick, Help and functions and the other pages of the menu are found by their names.',
  points: [
    { text: 'Type a name such as «Handbook» or «Today» and press Enter: the page opens', go: { href: '#/', where: 'The search, at the top of every page.' } },
  ],
  small: [{ box: 'new', text: 'Enter also opens a function when it is the only hit' }],
  test: [
    'Open the search and type «Handbook»: the page Handbook stands first; Enter opens it.',
    'Type «Today» and press Enter: the start page opens, not Analysis.',
    'Type «Race atlas» and press Enter: the race atlas opens.',
  ],
  since: [],
  de: {
    'Search finds the pages of the menu': 'Die Suche findet die Seiten des Menüs',
    'Handbook, Kursblick, Help and functions and the other pages of the menu are found by their names.': 'Handbuch, Kursblick, Hilfe und Funktionen und die anderen Seiten des Menüs findet die Suche unter ihrem Namen.',
    'Type a name such as «Handbook» or «Today» and press Enter: the page opens': 'Tippe einen Namen wie «Handbuch» oder «Heute» und drücke Enter: Die Seite öffnet sich',
    'The search, at the top of every page.': 'Die Suche, oben auf jeder Seite.',
    'Enter also opens a function when it is the only hit': 'Enter öffnet auch eine Funktion, wenn sie der einzige Treffer ist',
    'Open the search and type «Handbook»: the page Handbook stands first; Enter opens it.': 'Öffne die Suche und tippe «Handbuch»: Die Seite Handbuch steht zuerst; Enter öffnet sie.',
    'Type «Today» and press Enter: the start page opens, not Analysis.': 'Tippe «Heute» und drücke Enter: Die Startseite öffnet sich, nicht Auswerten.',
    'Type «Race atlas» and press Enter: the race atlas opens.': 'Tippe «Rennatlas» und drücke Enter: Der Rennatlas öffnet sich.',
  },
};
