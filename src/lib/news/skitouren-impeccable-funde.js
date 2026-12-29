// «Skitouren: neun Funde aus dem Impeccable-Test» (Noah «1a 2b 3a 4a 5a, alle Funde lösen» 29.12.2026, Thread «Skitouren-Bereich mit impeccable testen»)
export default {
  title: 'Ski tours: calmer pages and one way of counting',
  lead: 'The route page, the planning of a tour, the tour page, the wax count and the map got simpler.',
  points: [
    {
      text: 'A suggested route: the buttons «Plan as ski tour», «Wish tour» and «Not for me» stand right under the title, the map follows',
      go: { href: '#/trips/vorschlaege/ski', where: 'Ski tours › Find a new ski tour › a route: on the phone the main button is in the first screen.' },
    },
    {
      text: 'Plan the tour: the times the app works out from the train stand in grey in the empty fields, a tap takes one over (with Undo); the button «Fill in the times» is gone',
      go: { href: '#/ski/plan', where: 'Plan the tour › Your morning: grey times in «Get up», «Leave», «Start of the climb», «On the summit» and «Last train back».' },
    },
    {
      text: 'The tour page of a ski tour has one list of steps; the card «Ski tour in four steps» is gone',
      go: { href: '#/pack', where: 'Tour page of a ski tour: the bar under the title is the one list; the row «Fits here» leads to the backpack check, the planning and the start check.' },
    },
  ],
  small: [
    { box: 'new', text: 'The wax of your skis counts metres climbed, like Season care (every 5,000 m)', go: { href: '#/equipment' } },
    { box: 'new', text: '«Map with steep slopes» without a tour opens at your next ski tour, else at your home place', go: { href: '#/mountain/map' } },
    { box: 'new', text: 'Season care says «7 due» once in the head of a phase; the snow line shows only in the 16 days before a tour', go: { href: '#/ski/care' } },
  ],
  test: [
    'Open Ski tours › Find a new ski tour, tap a route: on the phone the three buttons stand under the title.',
    'Open Plan the tour of a ski tour with a route and your home station, set the climb time: the times of the morning stand in grey, tap one to take it over, then tap Undo.',
    'Open the tour page of a ski tour: there is only the bar of steps, no card «Ski tour in four steps».',
    'Open Main equipment › your skis: the wax says «every 5,000 m climbed».',
  ],
  since: [],
  de: {
    'Ski tours: calmer pages and one way of counting': 'Skitouren: ruhigere Seiten und eine Zählweise',
    'The route page, the planning of a tour, the tour page, the wax count and the map got simpler.': 'Die Routenseite, das Planen einer Tour, die Tour-Seite, das Wachs und die Karte sind einfacher geworden.',
    'A suggested route: the buttons «Plan as ski tour», «Wish tour» and «Not for me» stand right under the title, the map follows': 'Eine vorgeschlagene Route: Die Knöpfe «Als Skitour planen», «Wunschtour» und «Nicht für mich» stehen gleich unter dem Titel, die Karte folgt',
    'Ski tours › Find a new ski tour › a route: on the phone the main button is in the first screen.': 'Skitouren › Neue Skitour finden › eine Route: Am Handy ist der Hauptknopf im ersten Bildschirm.',
    'Plan the tour: the times the app works out from the train stand in grey in the empty fields, a tap takes one over (with Undo); the button «Fill in the times» is gone': 'Tour planen: Die Zeiten, die die App aus dem Zug rechnet, stehen grau in den leeren Feldern, ein Tipp übernimmt eine (mit «Rückgängig»); der Knopf «Zeiten einsetzen» fällt weg',
    'Plan the tour › Your morning: grey times in «Get up», «Leave», «Start of the climb», «On the summit» and «Last train back».': 'Tour planen › Dein Morgen: graue Zeiten bei «Aufstehen», «Abfahrt», «Start Aufstieg», «Auf dem Gipfel» und «Letzter Zug zurück».',
    'The tour page of a ski tour has one list of steps; the card «Ski tour in four steps» is gone': 'Die Tour-Seite einer Skitour hat eine Liste der Schritte; die Karte «Skitour in vier Schritten» fällt weg',
    'Tour page of a ski tour: the bar under the title is the one list; the row «Fits here» leads to the backpack check, the planning and the start check.': 'Tour-Seite einer Skitour: Die Leiste unter dem Titel ist die eine Liste; die Zeile «Passt hier» führt zum Rucksack-Check, zum Planen und zum Start-Check.',
    'The wax of your skis counts metres climbed, like Season care (every 5,000 m)': 'Das Wachs deiner Ski zählt Höhenmeter wie die Saison-Pflege (alle 5’000 Hm)',
    '«Map with steep slopes» without a tour opens at your next ski tour, else at your home place': '«Karte mit steilen Hängen» ohne Tour öffnet bei deiner nächsten Skitour, sonst bei deinem Heimatort',
    'Season care says «7 due» once in the head of a phase; the snow line shows only in the 16 days before a tour': 'Saison-Pflege sagt «7 fällig» einmal im Kopf einer Phase; die Schneezeile steht nur in den 16 Tagen vor einer Tour',
    'Open Ski tours › Find a new ski tour, tap a route: on the phone the three buttons stand under the title.': 'Öffne Skitouren › Neue Skitour finden und tippe auf eine Route: Am Handy stehen die drei Knöpfe unter dem Titel.',
    'Open Plan the tour of a ski tour with a route and your home station, set the climb time: the times of the morning stand in grey, tap one to take it over, then tap Undo.': 'Öffne Tour planen einer Skitour mit Route und Heimbahnhof und setze die Aufstiegszeit: Die Zeiten des Morgens stehen grau, tippe eine an, um sie zu übernehmen, und dann auf «Rückgängig».',
    'Open the tour page of a ski tour: there is only the bar of steps, no card «Ski tour in four steps».': 'Öffne die Tour-Seite einer Skitour: Es gibt nur die Leiste der Schritte, keine Karte «Skitour in vier Schritten».',
    'Open Main equipment › your skis: the wax says «every 5,000 m climbed».': 'Öffne Hauptausrüstung › deine Ski: Das Wachs sagt «alle 5’000 Hm».',
  },
};
