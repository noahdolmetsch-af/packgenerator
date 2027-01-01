// «Mein Jahr» (Noah «1-5a» 01.01.2027, Idee a): eine Seite mit dem Rückblick auf das Velo-Jahr und drei Vorschlägen für die Ziele des nächsten Jahres
export default {
  title: 'My year',
  lead: 'A new page looks back on your bike year and offers goals for the next one.',
  points: [
    { text: 'Kilometres, metres climbed, riding time and rides of the year, with the year before beside them, and the months as bars', go: { href: '#/flow/jahr', where: 'Auswerten › Reached › My year.' } },
    { text: 'The longest ride and the one with the most climbing, a card for your Sports year and one for the summit book of the year', go: { href: '#/flow/jahr', where: 'Auswerten › Reached › My year.' } },
    { text: 'At the end up to three goals for the next year, each with «Take over»; a tap saves it as a year goal in Aktiv › Goals, Undo takes it back', go: { href: '#/flow/jahr', where: 'Auswerten › Reached › My year, the last block, in January after a year with rides.' } },
  ],
  small: [{ box: 'new', text: 'Year goals have a new goal: at least so many km in every summer month (April to October)' }],
  test: [
    'Open Auswerten › Reached › My year: the numbers of the year stand on top, the months as bars under them.',
    'Tap a year chip: the page shows that year.',
    'In the last block tap «Take over» on an offer: the goal is saved; open Aktiv › Goals and find it there, then tap «Undo» in the note after saving.',
  ],
  since: ['f.meinjahr'],
  ohneBild: 'The new page is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'The new page is shown in the pictures of the pull request (390, 1440×800 and 1440×900).': 'Die neue Seite steht in den Bildern des Pull Requests (390, 1440×800 und 1440×900).',
    'My year': 'Mein Jahr',
    'A new page looks back on your bike year and offers goals for the next one.': 'Eine neue Seite blickt auf dein Velo-Jahr zurück und bietet Ziele für das nächste an.',
    'Kilometres, metres climbed, riding time and rides of the year, with the year before beside them, and the months as bars': 'Kilometer, Höhenmeter, Fahrzeit und Fahrten des Jahres, mit dem Vorjahr daneben, und die Monate als Balken',
    'Auswerten › Reached › My year.': 'Auswerten › Erreicht › Mein Jahr.',
    'The longest ride and the one with the most climbing, a card for your Sports year and one for the summit book of the year': 'Die längste Fahrt und die mit den meisten Höhenmetern, eine Karte für dein Sportjahr und eine für das Gipfelbuch des Jahres',
    'At the end up to three goals for the next year, each with «Take over»; a tap saves it as a year goal in Aktiv › Goals, Undo takes it back': 'Am Ende bis zu drei Ziele für das nächste Jahr, je mit «Übernehmen»; ein Tipp speichert es als Jahresziel in Aktiv › Ziele, «Rückgängig» nimmt es zurück',
    'Auswerten › Reached › My year, the last block, in January after a year with rides.': 'Auswerten › Erreicht › Mein Jahr, der letzte Block, im Januar nach einem Jahr mit Fahrten.',
    'Year goals have a new goal: at least so many km in every summer month (April to October)': 'Die Jahresziele haben ein neues Ziel: mindestens so viele km in jedem Sommermonat (April bis Oktober)',
    'Open Auswerten › Reached › My year: the numbers of the year stand on top, the months as bars under them.': 'Öffne Auswerten › Erreicht › Mein Jahr: Oben stehen die Zahlen des Jahres, darunter die Monate als Balken.',
    'Tap a year chip: the page shows that year.': 'Tippe auf einen Jahres-Chip: Die Seite zeigt dieses Jahr.',
    'In the last block tap «Take over» on an offer: the goal is saved; open Aktiv › Goals and find it there, then tap «Undo» in the note after saving.': 'Tippe im letzten Block bei einem Vorschlag auf «Übernehmen»: Das Ziel wird gespeichert; öffne Aktiv › Ziele und finde es dort; «Rückgängig» in der Meldung nach dem Speichern nimmt es zurück.',
  },
};
