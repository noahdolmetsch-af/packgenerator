// «Seen» Schritt 3 (Noah «4b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): unbekannte Seen in der Nähe und die Seen-Runde
export default {
  title: 'Lake round',
  lead: 'Neuland shows the lakes near home you have not reached yet and plans a round past two or three of them.',
  points: [
    { text: 'On Neuland › Lakes the list «Unknown lakes nearby» shows the nearest lakes you have not reached, with the km from home', go: { href: '#/neuland?c=lakes', where: 'under the goal card «Goal: all lakes»' } },
    { text: '«Lake round» asks the free bike router for a round from home past two or three of them; plan it as a trip or take the GPX', go: { href: '#/neuland?c=lakes', where: 'under the goal card «Goal: all lakes»' } },
  ],
  small: [{ box: 'new', text: 'Needs your home place; without one a button sets it' }],
  test: [
    'Open Neuland, choose «Lakes» and look under the goal card: the list «Unknown lakes nearby» names the nearest lakes.',
    'Tap «Lake round»: the window shows km, climb and time of a round past the lakes.',
    'Tap «Plan as a trip»: a new trip with this round opens.',
  ],
  since: ['f.seenrunde'],
  de: {
    'Lake round': 'Seen-Runde',
    'Neuland shows the lakes near home you have not reached yet and plans a round past two or three of them.': 'Neuland zeigt die Seen in der Nähe, an denen du noch nicht warst, und plant eine Runde an zwei oder drei davon vorbei.',
    'On Neuland › Lakes the list «Unknown lakes nearby» shows the nearest lakes you have not reached, with the km from home': 'In Neuland › Seen zeigt die Liste «Unbekannte Seen in der Nähe» die nächsten Seen, an denen du noch nicht warst, mit den km von zuhause',
    'under the goal card «Goal: all lakes»': 'unter der Karte «Ziel: alle Seen»',
    '«Lake round» asks the free bike router for a round from home past two or three of them; plan it as a trip or take the GPX': 'Die «Seen-Runde» fragt den freien Velo-Router nach einer Runde ab Zuhause an zwei oder drei davon vorbei; plane sie als Tour oder nimm die GPX',
    'Needs your home place; without one a button sets it': 'Braucht deinen Heimatort; ohne ihn gibt es einen Knopf, um ihn zu setzen',
    'Open Neuland, choose «Lakes» and look under the goal card: the list «Unknown lakes nearby» names the nearest lakes.': 'Öffne Neuland, wähle «Seen» und schau unter die Ziel-Karte: die Liste «Unbekannte Seen in der Nähe» nennt die nächsten Seen.',
    'Tap «Lake round»: the window shows km, climb and time of a round past the lakes.': 'Tippe «Seen-Runde»: das Fenster zeigt km, Höhenmeter und Zeit einer Runde an den Seen vorbei.',
    'Tap «Plan as a trip»: a new trip with this round opens.': 'Tippe «Als Tour planen»: eine neue Tour mit dieser Runde öffnet sich.',
  },
};
