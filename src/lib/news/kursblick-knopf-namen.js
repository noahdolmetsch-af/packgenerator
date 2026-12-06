// «Kursblick» Knopfwörter nach der Regel der Bausteine (Reparatur nach PR 2127): «Übernehmen» statt «Hinzufügen», «Neue Wunschliste» statt «Wunschliste anlegen»
export default {
  title: 'Kursblick: buttons named like everywhere else',
  lead: 'Two buttons in Kursblick now carry the words the rest of the app uses.',
  ohneBild: 'Only the words on two buttons change; the price service cannot be reached from the test machine, so the pictures would show empty lists.',
  points: [
    { text: 'In «Discover new titles» the button on a suggestion is «Take over», and on the empty wish list the button is «New wish list»', go: { href: '#/kurse/wunschliste', steps: [{ sel: '.kseg' }], where: 'In Kursblick, tab «My investments», part «Wish list»' } },
  ],
  small: [],
  test: ['Open Kursblick, tab «My investments», part «Wish list»: the button on the empty page says «New wish list».', 'Open «Markets» and scroll to «Discover new titles»: the button on a suggestion says «Take over».'],
  since: [],
  de: {
    'Kursblick: buttons named like everywhere else': 'Kursblick: Knöpfe heissen wie überall',
    'Two buttons in Kursblick now carry the words the rest of the app uses.': 'Zwei Knöpfe in Kursblick tragen jetzt die Wörter, die die übrige App braucht.',
    'Only the words on two buttons change; the price service cannot be reached from the test machine, so the pictures would show empty lists.': 'Nur die Wörter auf zwei Knöpfen ändern sich; der Kursdienst ist von der Testmaschine nicht erreichbar, die Bilder zeigten leere Listen.',
    'In «Discover new titles» the button on a suggestion is «Take over», and on the empty wish list the button is «New wish list»': 'Bei «Neue Titel entdecken» heisst der Knopf an einem Vorschlag «Übernehmen», und auf der leeren Wunschliste heisst er «Neue Wunschliste»',
    'In Kursblick, tab «My investments», part «Wish list»': 'In Kursblick, Reiter «Meine Anlagen», Teil «Wunschliste»',
    'Open Kursblick, tab «My investments», part «Wish list»: the button on the empty page says «New wish list».': 'Öffne Kursblick, Reiter «Meine Anlagen», Teil «Wunschliste»: Der Knopf auf der leeren Seite heisst «Neue Wunschliste».',
    'Open «Markets» and scroll to «Discover new titles»: the button on a suggestion says «Take over».': 'Öffne «Märkte» und scrolle zu «Neue Titel entdecken»: Der Knopf an einem Vorschlag heisst «Übernehmen».',
  },
};
