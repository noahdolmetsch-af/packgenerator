// Durchklick Etappe 6 (Noah 06.11.2026 «3a»): keyboard users reach the page with one key
export default {
  title: 'Skip to content with the keyboard',
  lead: 'The first Tab key shows a button «Zum Inhalt springen» at the top.',
  points: [
    { text: 'Press Tab once and a button «Zum Inhalt springen» appears at the top; Enter moves you straight into the page, past the menu and the top bar', go: { href: '#/' } },
  ],
  small: [],
  test: [
    'Open the app on a computer and press the Tab key once: a button «Zum Inhalt springen» appears at the top left.',
    'Press Enter: the page content is focused and the next Tab goes into the page, not the menu.',
  ],
  since: [],
  de: {
    'Skip to content with the keyboard': 'Mit der Tastatur zum Inhalt springen',
    'The first Tab key shows a button «Zum Inhalt springen» at the top.': 'Die erste Tab-Taste zeigt oben einen Knopf «Zum Inhalt springen».',
    'Press Tab once and a button «Zum Inhalt springen» appears at the top; Enter moves you straight into the page, past the menu and the top bar': 'Drücke einmal Tab: Oben erscheint ein Knopf «Zum Inhalt springen»; mit Enter gehst du direkt in die Seite, am Menü und an der oberen Leiste vorbei',
    'Open the app on a computer and press the Tab key once: a button «Zum Inhalt springen» appears at the top left.': 'Öffne die App am Computer und drücke einmal die Tab-Taste: Oben links erscheint ein Knopf «Zum Inhalt springen».',
    'Press Enter: the page content is focused and the next Tab goes into the page, not the menu.': 'Drücke Enter: Der Seiteninhalt hat den Fokus, und das nächste Tab geht in die Seite, nicht ins Menü.',
  },
};
