// «Hören: Hinweis beim Sender und Bücherregal-Zeilen» (Noah 22.12.2026, Foto vom Handy, Reparatur ohne Frage)
export default {
  title: 'Listen: clearer notes for a station and the audiobook shelf',
  lead: 'A station in the player no longer says «where you stopped», and the lines about the bookshelf say what to do instead of a path.',
  points: [
    { text: 'A station that comes back after a new start says «Your last station. Play tunes in again, live.» (a station has no place to go on from)', go: { href: '#/hoeren?tab=radio', where: 'Me › Listen: the player card, after you played a station and opened the app anew.' } },
    { text: 'In Audiobooks the shelf «My bookshelf» glows when it is there; without a book on it, one line says how a book gets onto it', go: { href: '#/hoeren?tab=buecher', steps: [{ sel: '[data-books-regal]' }], where: 'The shelf shows up in Audiobooks as soon as you keep a book with the star or start one.' } },
  ],
  test: [
    'Me › Listen › Radio: play a station, then reload the page; the card says «Your last station» and not «Where you stopped last time».',
    'Me › Listen › Audiobooks: with no book kept, nothing glows and the line says how the shelf appears; keep a book with the star and tap the point again: the shelf glows.',
  ],
  since: [],
  de: {
    'Listen: clearer notes for a station and the audiobook shelf': 'Hören: klarere Hinweise beim Sender und beim Hörbuch-Regal',
    'A station in the player no longer says «where you stopped», and the lines about the bookshelf say what to do instead of a path.': 'Ein Sender im Player sagt nicht mehr «hier hast du aufgehört», und die Zeilen zum Bücherregal sagen, was zu tun ist, statt einen Pfad zu nennen.',
    'A station that comes back after a new start says «Your last station. Play tunes in again, live.» (a station has no place to go on from)': 'Ein Sender, der nach einem Neustart zurückkommt, sagt «Dein letzter Sender. «Abspielen» schaltet ihn wieder live ein.» (ein Sender hat keine Stelle zum Weitermachen)',
    'Me › Listen: the player card, after you played a station and opened the app anew.': 'Ich › Hören: die Player-Karte, nachdem du einen Sender gespielt und die App neu geöffnet hast.',
    'In Audiobooks the shelf «My bookshelf» glows when it is there; without a book on it, one line says how a book gets onto it': 'Unter Hörbücher leuchtet das Regal «Mein Bücherregal», wenn es da ist; ohne Buch sagt eine Zeile, wie ein Buch aufs Regal kommt',
    'Me › Listen › Radio: play a station, then reload the page; the card says «Your last station» and not «Where you stopped last time».': 'Ich › Hören › Radio: einen Sender spielen, dann die Seite neu laden; die Karte sagt «Dein letzter Sender» und nicht «Hier hast du zuletzt aufgehört».',
    'Me › Listen › Audiobooks: with no book kept, nothing glows and the line says how the shelf appears; keep a book with the star and tap the point again: the shelf glows.': 'Ich › Hören › Hörbücher: ohne gemerktes Buch leuchtet nichts, und die Zeile sagt, wie das Regal erscheint; ein Buch mit dem Stern merken und den Punkt noch einmal tippen: das Regal leuchtet.',
  },
};
