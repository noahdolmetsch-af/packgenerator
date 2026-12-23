// «Seen» Schritte 2 und 3 (Noah «2b» und «4b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): neue Seen am Weg und der Filter «Mit neuem See» in den Tourenvorschlägen; unbekannte Seen in der Nähe und die Seen-Runde in Neuland
export default {
  title: 'New lakes on the way and the lake round',
  lead: 'Tour suggestions name the lakes on the way that you have not reached yet, and Neuland plans a round past unknown lakes near home.',
  points: [
    { text: 'A tour card says «New lakes on the way», the tour page lists the lakes with the km, and the new filter «With a new lake» keeps only tours with a lake you have not reached', go: { href: '#/trips/vorschlaege', where: 'on a tour card under the title' } },
    { text: 'On Neuland › Lakes the list «Unknown lakes nearby» shows the nearest lakes you have not reached, with the km from home', go: { href: '#/neuland?c=lakes', where: 'under the goal card «Goal: all lakes»' } },
    { text: '«Lake round» asks the free bike router for a round from home past two or three of them; plan it as a trip or take the GPX', go: { href: '#/neuland?c=lakes', where: 'under the goal card «Goal: all lakes»' } },
  ],
  small: [{ box: 'new', text: 'A lake counts as reached when a ride comes within 300 m of its shore, the same rule as in Neuland; the round needs your home place' }],
  test: [
    'Open Trips › Tour suggestions and look at the cards: a tour that passes a lake you have not reached says «New lakes on the way».',
    'Open the filters and choose «With a new lake»: only tours with such a lake stay.',
    'Open Neuland, choose «Lakes» and look under the goal card: the list «Unknown lakes nearby» names the nearest lakes.',
    'Tap «Lake round»: the window shows km, climb and time of a round past the lakes.',
  ],
  since: ['f.seenrunde'],
  de: {
    'New lakes on the way and the lake round': 'Neue Seen am Weg und die Seen-Runde',
    'Tour suggestions name the lakes on the way that you have not reached yet, and Neuland plans a round past unknown lakes near home.': 'Die Tourenvorschläge nennen die Seen am Weg, an denen du noch nicht warst, und Neuland plant eine Runde an unbekannten Seen in der Nähe vorbei.',
    'A tour card says «New lakes on the way», the tour page lists the lakes with the km, and the new filter «With a new lake» keeps only tours with a lake you have not reached': 'Eine Tourenkarte sagt «Neue Seen am Weg», die Tourseite listet die Seen mit den km, und der neue Filter «Mit neuem See» zeigt nur Touren mit einem See, an dem du noch nicht warst',
    'on a tour card under the title': 'auf einer Tourenkarte unter dem Titel',
    'On Neuland › Lakes the list «Unknown lakes nearby» shows the nearest lakes you have not reached, with the km from home': 'In Neuland › Seen zeigt die Liste «Unbekannte Seen in der Nähe» die nächsten Seen, an denen du noch nicht warst, mit den km von zuhause',
    'under the goal card «Goal: all lakes»': 'unter der Karte «Ziel: alle Seen»',
    '«Lake round» asks the free bike router for a round from home past two or three of them; plan it as a trip or take the GPX': 'Die «Seen-Runde» fragt den freien Velo-Router nach einer Runde ab Zuhause an zwei oder drei davon vorbei; plane sie als Tour oder nimm die GPX',
    'A lake counts as reached when a ride comes within 300 m of its shore, the same rule as in Neuland; the round needs your home place': 'Ein See gilt als erreicht, wenn eine Fahrt bis auf 300 m an sein Ufer kommt, wie in Neuland; die Runde braucht deinen Heimatort',
    'Open Trips › Tour suggestions and look at the cards: a tour that passes a lake you have not reached says «New lakes on the way».': 'Öffne Touren › Tourenvorschläge und schau die Karten an: eine Tour an einem See, an dem du noch nicht warst, sagt «Neue Seen am Weg».',
    'Open the filters and choose «With a new lake»: only tours with such a lake stay.': 'Öffne die Filter und wähle «Mit neuem See»: es bleiben nur Touren mit so einem See.',
    'Open Neuland, choose «Lakes» and look under the goal card: the list «Unknown lakes nearby» names the nearest lakes.': 'Öffne Neuland, wähle «Seen» und schau unter die Ziel-Karte: die Liste «Unbekannte Seen in der Nähe» nennt die nächsten Seen.',
    'Tap «Lake round»: the window shows km, climb and time of a round past the lakes.': 'Tippe «Seen-Runde»: das Fenster zeigt km, Höhenmeter und Zeit einer Runde an den Seen vorbei.',
  },
};
