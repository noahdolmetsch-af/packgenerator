// «Bücherregal» (Noah 22.12.2026, Idee 2 von «Hörbücher ausbauen»: «Drei Fächer», «Nur Daumen», «Am Ende, still», «Eine Zeile oben», «Oben im Reiter Hörbücher»).
export default {
  title: 'Your bookshelf',
  lead: 'Audiobooks now has a shelf on top with three compartments, and a book you finished moves to «Heard» by itself.',
  points: [
    { text: '«My bookshelf» with «Listening», «Want to hear» and «Heard», each with its number', go: { href: '#/hoeren?tab=buecher', steps: [{ sel: '[data-books-regal]' }], where: 'The shelf shows up in Audiobooks as soon as you keep a book with the star or start one.' } },
    { text: 'After the last chapter the book stands under «Heard», without a question; a thumb up or down is all it needs', go: { href: '#/hoeren?tab=buecher', steps: [{ sel: '[data-books-fach]' }], where: 'The shelf shows up in Audiobooks as soon as you keep a book with the star or start one.' } },
    { text: 'One line counts your year: «2026: 4 books heard · 31 h»', go: { href: '#/hoeren?tab=buecher', steps: [{ sel: '[data-books-regal]' }], where: 'The shelf shows up in Audiobooks as soon as you keep a book with the star or start one.' } },
  ],
  test: [
    'Me › Listen › Audiobooks: tap the star of a book; it stands under «Want to hear».',
    'Its ⋯ › Move: it stands under «Heard» and the line says «2026: 1 book heard»; tap the thumb up.',
  ],
  since: [],
  de: {
    'Your bookshelf': 'Dein Bücherregal',
    'Audiobooks now has a shelf on top with three compartments, and a book you finished moves to «Heard» by itself.': 'Hörbücher hat oben ein Regal mit drei Fächern, und ein fertig gehörtes Buch kommt von selbst zu «Gehört».',
    '«My bookshelf» with «Listening», «Want to hear» and «Heard», each with its number': '«Mein Bücherregal» mit «Am Hören», «Will ich» und «Gehört», je mit Zahl',
    'The shelf shows up in Audiobooks as soon as you keep a book with the star or start one.': 'Das Regal erscheint unter Hörbücher, sobald du ein Buch mit dem Stern merkst oder eins anfängst.',
    'After the last chapter the book stands under «Heard», without a question; a thumb up or down is all it needs': 'Nach dem letzten Kapitel steht das Buch ohne Frage unter «Gehört»; ein Daumen hoch oder runter genügt',
    'One line counts your year: «2026: 4 books heard · 31 h»': 'Eine Zeile zählt dein Jahr: «2026: 4 Bücher gehört · 31 h»',
    'Me › Listen › Audiobooks: tap the star of a book; it stands under «Want to hear».': 'Ich › Hören › Hörbücher: bei einem Buch den Stern tippen; es steht unter «Will ich».',
    'Its ⋯ › Move: it stands under «Heard» and the line says «2026: 1 book heard»; tap the thumb up.': 'Sein ⋯ › Verschieben: es steht unter «Gehört», und die Zeile sagt «2026: 1 Buch gehört»; Daumen hoch tippen.',
  },
};
