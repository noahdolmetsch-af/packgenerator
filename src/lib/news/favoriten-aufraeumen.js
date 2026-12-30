// «Favoriten aufräumen» (Noah «alle Befunde lösen» 29.12.2026, Impeccable-Test der Seite Favoriten): nichts doppelt, am Handy kürzer, gleiche Namen unterscheidbar
export default {
  title: 'Favourites, tidied up',
  lead: 'Nothing is shown twice any more, a phone starts with ten rows, and favourites with the same name tell themselves apart.',
  points: [
    { text: 'The tiles on top show only when they say something other than the first rows of the list', go: { href: '#/quick' } },
    { text: 'On a phone the list shows ten rows first, «Show all» opens the rest', go: { href: '#/quick', where: 'On the page Favourites, once you have more than twelve favourites.' } },
    { text: 'Two favourites with the same name get a word behind it, for example «Training · List»', go: { href: '#/quick' } },
  ],
  small: [
    { box: 'new', text: '«Order groups» stands in the row of your groups' },
    { box: 'new', text: 'The switch «Stars on the cards» looks like the other switches of the app' },
    { box: 'new', text: 'On a phone the star in the top bar is filled on the page Favourites itself and takes you to the top' },
  ],
  test: [
    'Open Favourites on a phone: the list shows ten rows and «Show all …» below them.',
    'Tap «Show all …»: every row shows; «Show fewer» goes back.',
    'Open the group chips: «Order groups» stands in the same row.',
  ],
  since: [],
  de: {
    'Favourites, tidied up': 'Favoriten, aufgeräumt',
    'Nothing is shown twice any more, a phone starts with ten rows, and favourites with the same name tell themselves apart.': 'Nichts steht mehr doppelt, am Handy beginnt die Liste mit zehn Zeilen, und Favoriten mit gleichem Namen lassen sich unterscheiden.',
    'The tiles on top show only when they say something other than the first rows of the list': 'Die Kacheln oben stehen nur, wenn sie etwas anderes sagen als die ersten Zeilen der Liste',
    'On a phone the list shows ten rows first, «Show all» opens the rest': 'Am Handy zeigt die Liste zuerst zehn Zeilen, «Alle zeigen» öffnet den Rest',
    'On the page Favourites, once you have more than twelve favourites.': 'Auf der Seite Favoriten, sobald du mehr als zwölf Favoriten hast.',
    'Two favourites with the same name get a word behind it, for example «Training · List»': 'Zwei Favoriten mit gleichem Namen bekommen ein Wort dahinter, zum Beispiel «Training · Liste»',
    '«Order groups» stands in the row of your groups': '«Gruppen ordnen» steht in der Zeile deiner Gruppen',
    'The switch «Stars on the cards» looks like the other switches of the app': 'Der Schalter «Sterne auf den Karten» sieht aus wie die anderen Schalter der App',
    'On a phone the star in the top bar is filled on the page Favourites itself and takes you to the top': 'Am Handy ist der Stern in der Kopfzeile auf der Seite Favoriten selbst gefüllt und bringt dich nach oben',
    'Open Favourites on a phone: the list shows ten rows and «Show all …» below them.': 'Öffne Favoriten am Handy: Die Liste zeigt zehn Zeilen und darunter «Alle … zeigen».',
    'Tap «Show all …»: every row shows; «Show fewer» goes back.': 'Tippe auf «Alle … zeigen»: Jede Zeile erscheint; «Weniger zeigen» geht zurück.',
    'Open the group chips: «Order groups» stands in the same row.': 'Öffne die Gruppen-Chips: «Gruppen ordnen» steht in derselben Zeile.',
  },
};
