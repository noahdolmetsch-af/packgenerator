// «Bearbeiten» auf der Seite einer Runde (Noah «2a» 13.12.2026, Thread «Wi gaht's + Datenanalyse»)
export default {
  title: 'Change your questions right on the morning page',
  lead: 'On the morning and the evening page a new «Edit» at the end lets you sort the questions with arrows, change, hide or delete one with its ⋯, add your own question and take more questions onto the page.',
  points: [
    { text: '«Edit» at the end of the page: arrows sort the questions, the ⋯ of a question changes, hides or deletes it (with Undo)', go: { href: '#/check/morning', where: 'Wi gaht\'s, morning page, at the end: «Edit».' } },
    { text: '«Create your own question» in edit mode asks at the time of the round; under «More questions» a question goes onto the page with one tap', go: { href: '#/check/morning', where: 'Wi gaht\'s, morning page, in edit mode.' } },
  ],
  test: [
    'Open the morning page (Wi gaht\'s), tap «Edit» at the end: every question gets arrows and a ⋯. Move the first one down with the arrow; after a reload it is still second.',
    'Tap the ⋯ of a question, «Hide»: it leaves the page. Tap «Create your own question», type a question, «Save»: it stands on the page.',
    'Open «More questions», an area, tap «Ask this every day on this page» under a switched off question: it moves up to the page.',
  ],
  de: {
    'Change your questions right on the morning page': 'Ändere deine Fragen direkt auf der Morgenseite',
    'On the morning and the evening page a new «Edit» at the end lets you sort the questions with arrows, change, hide or delete one with its ⋯, add your own question and take more questions onto the page.': 'Auf der Morgen- und der Abendseite lässt dich ein neues «Bearbeiten» am Ende die Fragen mit Pfeilen ordnen, eine mit ihrem ⋯ ändern, ausblenden oder löschen, eine eigene Frage anlegen und weitere Fragen auf die Seite holen.',
    '«Edit» at the end of the page: arrows sort the questions, the ⋯ of a question changes, hides or deletes it (with Undo)': '«Bearbeiten» am Ende der Seite: Pfeile ordnen die Fragen, das ⋯ einer Frage ändert, blendet aus oder löscht sie (mit Rückgängig)',
    'Wi gaht\'s, morning page, at the end: «Edit».': 'Wi gaht\'s, Morgenseite, am Ende: «Bearbeiten».',
    '«Create your own question» in edit mode asks at the time of the round; under «More questions» a question goes onto the page with one tap': '«Eigene Frage anlegen» im Bearbeiten-Modus fragt zur Zeit der Runde; unter «Weitere Fragen» kommt eine Frage mit einem Tipp auf die Seite',
    'Wi gaht\'s, morning page, in edit mode.': 'Wi gaht\'s, Morgenseite, im Bearbeiten-Modus.',
    'Open the morning page (Wi gaht\'s), tap «Edit» at the end: every question gets arrows and a ⋯. Move the first one down with the arrow; after a reload it is still second.': 'Öffne die Morgenseite (Wi gaht\'s) und tippe am Ende «Bearbeiten»: jede Frage bekommt Pfeile und ein ⋯. Schiebe die erste mit dem Pfeil nach unten; nach dem Neuladen ist sie noch die zweite.',
    'Tap the ⋯ of a question, «Hide»: it leaves the page. Tap «Create your own question», type a question, «Save»: it stands on the page.': 'Tippe das ⋯ einer Frage, «Ausblenden»: sie verlässt die Seite. Tippe «Eigene Frage anlegen», schreibe eine Frage, «Speichern»: sie steht auf der Seite.',
    'Open «More questions», an area, tap «Ask this every day on this page» under a switched off question: it moves up to the page.': 'Öffne «Weitere Fragen», einen Bereich, tippe unter einer ausgeschalteten Frage «Jeden Tag auf dieser Seite fragen»: sie rückt auf die Seite.',
  },
};
