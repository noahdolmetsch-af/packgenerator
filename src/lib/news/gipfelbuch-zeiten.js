// «Zeiten als Linie» (Noah «alles umsetzen» 01.01.2027, Idee b «Schneller als letztes Mal»): the times up of a place in one line
export default {
  title: 'Summit book: your times up and the places still missing on a route',
  lead: 'A place you climbed more than once shows all its times in one line, and a planned tour names the places of your collections its route still misses.',
  points: [
    { text: 'On the page of a place you climbed more than once, one line lists every time up (the year and the time, the fastest marked) and says whether the last time was faster or slower', go: { href: '#/flow/gipfelbuch', where: 'Summit book › open a place with two or more visits: the line stands under «Visits».' } },
    { text: 'The page of a planned tour names the passes and summits on its route that are still missing in a collection of your summit book, with a link to the collections', go: { href: '#/trips', where: 'Tours › open a planned tour with a route: the line stands under the map.' } },
  ],
  small: [],
  test: [
    'Open Auswerten › Erreicht › Gipfelbuch and open a place you rode up at least twice.',
    'Under «Visits» one line lists the times of every year; the fastest one is green, and a sentence says how the last time compares.',
    'Open Touren and a planned tour with a route over a pass (for example the Furkapass).',
    'Under the map one line says which place on the route is missing in «Passes over 2000 m»; tap «See the collections».',
  ],
  ohneBild: 'The changes are one line of text under «Visits» and one under the map of a planned tour; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Summit book: your times up and the places still missing on a route': 'Gipfelbuch: deine Zeiten hoch und die Orte, die auf einer Route noch fehlen',
    'A place you climbed more than once shows all its times in one line, and a planned tour names the places of your collections its route still misses.': 'Ein Ort, den du mehr als einmal hochgefahren bist, zeigt alle Zeiten in einer Linie, und eine geplante Tour nennt die Orte deiner Sammlungen, die ihre Route noch nicht abdeckt.',
    'On the page of a place you climbed more than once, one line lists every time up (the year and the time, the fastest marked) and says whether the last time was faster or slower': 'Auf der Seite eines Ortes, den du mehr als einmal hochgefahren bist, steht eine Linie mit jeder Zeit hoch (Jahr und Zeit, die schnellste markiert) und dem Satz, ob die letzte schneller oder langsamer war',
    'Summit book › open a place with two or more visits: the line stands under «Visits».': 'Gipfelbuch › einen Ort mit zwei oder mehr Besuchen öffnen: Die Linie steht unter «Besuche».',
    'Open Auswerten › Erreicht › Gipfelbuch and open a place you rode up at least twice.': 'Öffne Auswerten › Erreicht › Gipfelbuch und dann einen Ort, den du mindestens zweimal hochgefahren bist.',
    'Under «Visits» one line lists the times of every year; the fastest one is green, and a sentence says how the last time compares.': 'Unter «Besuche» listet eine Linie die Zeiten jedes Jahres; die schnellste ist grün, und ein Satz sagt, wie die letzte im Vergleich war.',
    'The changes are one line of text under «Visits» and one under the map of a planned tour; the pictures before and after are in the pull request.': 'Die Änderungen sind eine Textzeile unter «Besuche» und eine unter der Karte einer geplanten Tour; die Bilder vorher und nachher stehen im Pull Request.',
    'The page of a planned tour names the passes and summits on its route that are still missing in a collection of your summit book, with a link to the collections': 'Die Seite einer geplanten Tour nennt die Pässe und Gipfel auf ihrer Route, die in einer Sammlung deines Gipfelbuchs noch fehlen, mit einem Link zu den Sammlungen',
    'Tours › open a planned tour with a route: the line stands under the map.': 'Touren › eine geplante Tour mit Route öffnen: Die Zeile steht unter der Karte.',
    'Open Touren and a planned tour with a route over a pass (for example the Furkapass).': 'Öffne Touren und eine geplante Tour mit einer Route über einen Pass (zum Beispiel den Furkapass).',
    'Under the map one line says which place on the route is missing in «Passes over 2000 m»; tap «See the collections».': 'Unter der Karte sagt eine Zeile, welcher Ort auf der Route in «Pässe über 2000 m» fehlt; tippe «Sammlungen ansehen».',
  },
};
