// «Kursblick» aufräumen (Noah «1a» 19.12.2026, thread «Kursblick mit vielen neuen Ideen ausbauen», Paket 1): kürzerer Start, zwei Spalten am Computer, vier Reiter
export default {
  title: 'Kursblick: tidier, and wide on the computer',
  lead: 'Kursblick is shorter on the phone and uses the whole width on the computer: the list on the left, the week in numbers on the right.',
  points: [
    {
      text: 'On the computer the start and Gold stand in two columns; the reference value now stands only on the Gold tab, on the start the sentence of the week names it',
      go: { href: '#/kurse', steps: [{ sel: '[data-spalten]' }], where: 'In Kursblick, on «Today»' },
    },
    {
      text: 'Four tabs instead of five: the sources open with the line «Fetched … · Sources» at the end of every view; the line at the end of the start begins with a year',
      go: { href: '#/kurse', steps: [{ sel: '[data-stand-zeit]' }], where: 'In Kursblick, at the end of the page' },
    },
    {
      text: 'The page of a title is called by its name («Gold», «Nestlé»), and the list says the day of its prices',
      go: { href: '#/kurse/titel/gold', where: 'In Kursblick, tap a row of the list' },
    },
  ],
  test: [
    'Open Kursblick on the computer: on the left the sentence of the week and the list, on the right «The week in numbers» and the line.',
    'Tap the row «Gold»: the big title says «Gold».',
    'At the end of the page tap «Sources»: the page of the sources opens; there are four tabs.',
  ],
  since: [],
  ohneBild: 'Kursblick needs prices from the price service, which the picture run cannot reach, so no place lights up. Noah gets the pictures with invented prices in the thread.',
  de: {
    'Kursblick: tidier, and wide on the computer': 'Kursblick: aufgeräumt und breit am Computer',
    'Kursblick is shorter on the phone and uses the whole width on the computer: the list on the left, the week in numbers on the right.': 'Kursblick ist am Handy kürzer und nutzt am Computer die ganze Breite: links die Liste, rechts die Woche in Zahlen.',
    'On the computer the start and Gold stand in two columns; the reference value now stands only on the Gold tab, on the start the sentence of the week names it': 'Am Computer stehen Start und Gold in zwei Spalten; der Referenzwert steht jetzt nur noch auf dem Reiter Gold, auf dem Start nennt ihn der Satz der Woche',
    'In Kursblick, on «Today»': 'Im Kursblick auf «Tageskurse»',
    'Four tabs instead of five: the sources open with the line «Fetched … · Sources» at the end of every view; the line at the end of the start begins with a year': 'Vier Reiter statt fünf: die Quellen öffnet die Zeile «Geholt … · Quellen» am Ende jeder Ansicht; die Linie am Ende des Starts beginnt mit einem Jahr',
    'In Kursblick, at the end of the page': 'Im Kursblick, am Ende der Seite',
    'The page of a title is called by its name («Gold», «Nestlé»), and the list says the day of its prices': 'Die Seite eines Titels heisst wie er («Gold», «Nestlé»), und die Liste nennt den Tag ihrer Kurse',
    'In Kursblick, tap a row of the list': 'Im Kursblick eine Zeile der Liste antippen',
    'Open Kursblick on the computer: on the left the sentence of the week and the list, on the right «The week in numbers» and the line.': 'Öffne Kursblick am Computer: Links stehen der Satz der Woche und die Liste, rechts «Die Woche in Zahlen» und die Linie.',
    'Tap the row «Gold»: the big title says «Gold».': 'Tippe auf die Zeile «Gold»: Der grosse Titel heisst «Gold».',
    'At the end of the page tap «Sources»: the page of the sources opens; there are four tabs.': 'Tippe am Ende der Seite auf «Quellen»: Die Seite der Quellen geht auf; es gibt vier Reiter.',
  },
};
