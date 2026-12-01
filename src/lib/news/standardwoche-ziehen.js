// «Ziehen: Funde der Live-Prüfung» (Noah 30.11.2026 «fortfahren», Thread «Ziehen und Verschieben live prüfen»): Standardwoche am Handy ziehen, Namen in «Woche planen» brechen nicht mehr mitten im Wort
export default {
  title: 'Standard week: pull a place on the phone',
  lead: 'On a phone you can now press and hold a place of the standard week and pull it onto another day. In «Plan the week» names no longer break inside a word.',
  points: [
    { text: 'In the standard week press and hold a place for half a second, then pull it onto the row of another day; «Undo» puts it back', go: { href: '#/flow/wochenplan?view=std', where: 'Training › Adjust the plan › Standard week: press and hold a place and pull it onto another day.' } },
    { text: 'In «Plan the week» on a computer the name of an entry has the whole width of its day, the box and the buttons stand above it', go: { href: '#/week', where: 'Planen › Plan the week on a computer: the entries in the seven day columns.' } },
  ],
  small: [],
  test: [
    'On a phone open «Adjust the plan», choose «Standard week», press a place for half a second and pull it onto the row of another day.',
    'Tap «Undo» in the line above the standard week: the place stands on its first day again.',
    'On a computer open «Plan the week» with a to-do of a long name: the name stays whole beside no button.',
  ],
  since: [],
  de: {
    'Standard week: pull a place on the phone': 'Standardwoche: am Handy einen Platz ziehen',
    'On a phone you can now press and hold a place of the standard week and pull it onto another day. In «Plan the week» names no longer break inside a word.': 'Am Handy drückst du jetzt einen Platz der Standardwoche lange und ziehst ihn auf einen anderen Tag. In «Woche planen» brechen Namen nicht mehr mitten im Wort.',
    'In the standard week press and hold a place for half a second, then pull it onto the row of another day; «Undo» puts it back': 'Drück in der Standardwoche einen Platz eine halbe Sekunde lang und zieh ihn auf die Zeile eines anderen Tages; «Rückgängig» holt ihn zurück',
    'Training › Adjust the plan › Standard week: press and hold a place and pull it onto another day.': 'Training › Plan anpassen › Standardwoche: Drück einen Platz lange und zieh ihn auf einen anderen Tag.',
    'In «Plan the week» on a computer the name of an entry has the whole width of its day, the box and the buttons stand above it': 'In «Woche planen» hat der Name eines Eintrags am Computer die ganze Breite seines Tages, Kästchen und Knöpfe stehen darüber',
    'Planen › Plan the week on a computer: the entries in the seven day columns.': 'Planen › Woche planen am Computer: die Einträge in den sieben Tagesspalten.',
    'On a phone open «Adjust the plan», choose «Standard week», press a place for half a second and pull it onto the row of another day.': 'Öffne am Handy «Plan anpassen», wähle «Standardwoche», drück einen Platz eine halbe Sekunde lang und zieh ihn auf die Zeile eines anderen Tages.',
    'Tap «Undo» in the line above the standard week: the place stands on its first day again.': 'Tippe über der Standardwoche auf «Rückgängig»: Der Platz steht wieder auf seinem ersten Tag.',
    'On a computer open «Plan the week» with a to-do of a long name: the name stays whole beside no button.': 'Öffne am Computer «Woche planen» mit einem To-do mit langem Namen: Der Name steht ganz da und neben keinem Knopf.',
  },
};
