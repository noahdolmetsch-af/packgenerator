// «Gipfelbuch ruhiger» (Impeccable-Test Gipfelbuch 01.01.2027, Noah «ja 1a 2a 3a 4a 5a»): the weather of the place, a short album, one line of numbers
export default {
  title: 'Summit book: truer and calmer',
  lead: 'The cards show the temperature of the place, the album is shorter and the numbers above it take one line on a phone.',
  points: [
    { text: 'A card and the page of a place show the weather of the place; the reading of your bike computer stands beside it, named «Device»', go: { href: '#/flow/gipfelbuch' } },
    { text: 'The album shows the two newest years open; every older year is one line to open', go: { href: '#/flow/gipfelbuch' } },
    { text: 'On a phone the three numbers are one line, and in a new year they are those of the year before until your first visit', go: { href: '#/flow/gipfelbuch' } },
  ],
  small: [
    { box: 'new', text: 'A pass keeps the word «Pass» on a mountain bike, and the lists with your places come first', go: { href: '#/flow/gipfelbuch?view=colls' } },
    { box: 'new', text: 'The cards of a row are equally tall, and the empty book has one button «Enter a place by hand»', go: { href: '#/flow/gipfelbuch' } },
    { box: 'new', text: 'The map says how many places have no position, and the list of four-thousanders no longer says «48»', go: { href: '#/flow/gipfelbuch/karte' } },
  ],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch: in the album the two newest years are open, an older year is one line; tap it to open it.',
    'On a phone the numbers above the album are one line; the first cards are on the first screen.',
    'Open the page of a pass from a long ride: the temperature is the one of the place, the bike computer stands as «Device: …» if it is clearly different.',
  ],
  ohneBild: 'The change is the length and order of the album and a corrected number; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Summit book: truer and calmer': 'Gipfelbuch: wahrer und ruhiger',
    'The cards show the temperature of the place, the album is shorter and the numbers above it take one line on a phone.': 'Die Karten zeigen die Temperatur des Ortes, das Album ist kürzer und die Zahlen darüber brauchen am Handy eine Zeile.',
    'A card and the page of a place show the weather of the place; the reading of your bike computer stands beside it, named «Device»': 'Eine Karte und die Seite eines Ortes zeigen das Wetter des Ortes; der Wert deines Velocomputers steht daneben und heisst «Gerät»',
    'The album shows the two newest years open; every older year is one line to open': 'Das Album zeigt die zwei neusten Jahre offen; jedes ältere Jahr ist eine Zeile zum Öffnen',
    'On a phone the three numbers are one line, and in a new year they are those of the year before until your first visit': 'Am Handy sind die drei Zahlen eine Zeile, und in einem neuen Jahr sind es die Zahlen des Vorjahres bis zu deinem ersten Besuch',
    'A pass keeps the word «Pass» on a mountain bike, and the lists with your places come first': 'Ein Pass heisst auch mit dem Mountainbike «Pass», und die Listen mit deinen Orten stehen zuerst',
    'The cards of a row are equally tall, and the empty book has one button «Enter a place by hand»': 'Die Karten einer Reihe sind gleich hoch, und das leere Buch hat einen Knopf «Ort von Hand eintragen»',
    'The map says how many places have no position, and the list of four-thousanders no longer says «48»': 'Die Karte sagt, wie viele Orte keine Position haben, und die Liste der Viertausender sagt nicht mehr «48»',
    'Open Auswerten › Erreicht › Gipfelbuch: in the album the two newest years are open, an older year is one line; tap it to open it.': 'Öffne Auswerten › Erreicht › Gipfelbuch: Im Album sind die zwei neusten Jahre offen, ein älteres Jahr ist eine Zeile; tippe darauf, um es zu öffnen.',
    'On a phone the numbers above the album are one line; the first cards are on the first screen.': 'Am Handy sind die Zahlen über dem Album eine Zeile; die ersten Karten stehen auf dem ersten Bildschirm.',
    'Open the page of a pass from a long ride: the temperature is the one of the place, the bike computer stands as «Device: …» if it is clearly different.': 'Öffne die Seite eines Passes von einer langen Fahrt: Die Temperatur ist die des Ortes, der Velocomputer steht als «Gerät: …» daneben, wenn er deutlich abweicht.',
    'The change is the length and order of the album and a corrected number; the pictures before and after are in the pull request.': 'Die Änderung ist die Länge und Reihenfolge des Albums und eine korrigierte Zahl; die Bilder vorher und nachher stehen im Pull Request.',
  },
};
