// «Runde für mich» (Noah «1 alles jetzt, 2a 3a 4b 5a» 14.12.2026, Thread «Drei 100-km-Gravelrunden ab Zollikon planen»)
export default {
  title: 'Round for me',
  lead: 'The app builds rounds from home for you: choose the length, how hilly and the day, and it shows the three best, with forest share, light and weather.',
  points: [
    { text: 'Under «Tour suggestions» the chip «Round from home» opens the window; «New» › «Surprise round» has it as the second way', go: { href: '#/trips/vorschlaege', where: 'Trips › Tour suggestions: the chip «Round from home» under the first line.' } },
    { text: 'Every card shows length, climb, field and forest ways against asphalt, the forest share (counted by itself, roughly), sunset and weather, and the places for a bite', go: { href: '#/trips/vorschlaege', where: 'In the window «Round for me» after «Build rounds».' } },
    { text: '«Plan as a trip» makes a trip with the round; «GPX for the Edge» saves it, on request with the places as waypoints', go: { href: '#/trips/vorschlaege', where: 'At the end of every card in the window «Round for me».' } },
  ],
  small: [
    { box: 'new', text: 'If brouter.de is busy, the app waits, tries again and says so; if it does not answer at all, a reserve router or your own rounds step in', go: { href: '#/trips/vorschlaege' } },
    { box: 'new', text: 'The start can be «From here» instead of home', go: { href: '#/trips/vorschlaege' } },
  ],
  test: [
    'Open Trips › Tour suggestions and tap «Round from home». Choose 60 km and «Tomorrow», then «Build rounds».',
    'Wait about one to two minutes: «Round 1 of 6…» counts up, then up to three cards appear with length, climb, ways and the forest share («counting…» turns into a number).',
    'On a card tap «GPX for the Edge» (a file is saved) and «Plan as a trip» (the trip opens with the round).',
  ],
  since: ['f.rundefuermich'],
  ohneBild: 'The window needs the internet and the home place; the cards are shown in the pictures of the pull request (390, 1440×800 and 1440×900) with invented data.',
  de: {
    'Round for me': 'Runde für mich',
    'The app builds rounds from home for you: choose the length, how hilly and the day, and it shows the three best, with forest share, light and weather.': 'Die App baut dir Runden ab Zuhause: Du wählst Länge, Hügel und Tag, sie zeigt die drei besten, mit Waldanteil, Licht und Wetter.',
    'Under «Tour suggestions» the chip «Round from home» opens the window; «New» › «Surprise round» has it as the second way': 'Unter «Tourenvorschläge» öffnet der Chip «Rund ab Zuhause» das Fenster; unter «Neu» › «Überraschungsrunde» ist es der zweite Weg',
    'Trips › Tour suggestions: the chip «Round from home» under the first line.': 'Touren › Tourenvorschläge: der Chip «Rund ab Zuhause» unter dem ersten Satz.',
    'Every card shows length, climb, field and forest ways against asphalt, the forest share (counted by itself, roughly), sunset and weather, and the places for a bite': 'Jede Karte zeigt Länge, Höhenmeter, Feld- und Waldwege gegen Asphalt, den Waldanteil (von selbst gezählt, ungefähr), Sonnenuntergang und Wetter sowie die Orte zum Einkehren',
    'In the window «Round for me» after «Build rounds».': 'Im Fenster «Runde für mich» nach «Runden bauen».',
    '«Plan as a trip» makes a trip with the round; «GPX for the Edge» saves it, on request with the places as waypoints': '«Als Tour planen» macht eine Tour mit der Runde; «GPX für den Edge» speichert sie, auf Wunsch mit den Orten als Wegpunkten',
    'At the end of every card in the window «Round for me».': 'Am Ende jeder Karte im Fenster «Runde für mich».',
    'If brouter.de is busy, the app waits, tries again and says so; if it does not answer at all, a reserve router or your own rounds step in': 'Ist brouter.de beschäftigt, wartet die App, versucht es nochmals und sagt es; antwortet er gar nicht, springen ein Reserve-Router oder deine eigenen Runden ein',
    'The start can be «From here» instead of home': 'Der Start kann «Von hier» sein statt Zuhause',
    'Open Trips › Tour suggestions and tap «Round from home». Choose 60 km and «Tomorrow», then «Build rounds».': 'Öffne Touren › Tourenvorschläge und tippe auf «Rund ab Zuhause». Wähle 60 km und «Morgen», dann «Runden bauen».',
    'Wait about one to two minutes: «Round 1 of 6…» counts up, then up to three cards appear with length, climb, ways and the forest share («counting…» turns into a number).': 'Warte etwa ein bis zwei Minuten: «Runde 1 von 6…» zählt hoch, dann erscheinen bis zu drei Karten mit Länge, Höhenmetern, Wegen und Waldanteil («wird gezählt…» wird zu einer Zahl).',
    'On a card tap «GPX for the Edge» (a file is saved) and «Plan as a trip» (the trip opens with the round).': 'Tippe auf einer Karte auf «GPX für den Edge» (eine Datei wird gespeichert) und auf «Als Tour planen» (die Tour öffnet sich mit der Runde).',
  },
};
