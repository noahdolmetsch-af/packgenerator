// Tourenvorschlag-Seite aufgeräumt (Noah 29.12.2026 «alle befunde lösen», Thread «Tourenvorschlag-Seite mit impeccable testen»)
export default {
  title: 'The tour suggestion page is tidier',
  lead: 'The warning is said once, the numbers come first, and the buttons fit a phone.',
  points: [
    { text: 'One card «Does the tour fit me?» says the verdict, the reasons and the warning once, not four times', go: { href: '#/trips/vorschlaege', where: 'Tours › Tour suggestions › open a tour, scroll below the numbers.' } },
    { text: 'One sentence under the title says it in two seconds, for the day you chose or the day of the best start; on a computer the map and the numbers stand side by side', go: { href: '#/trips/vorschlaege', where: 'Tours › Tour suggestions › open a tour.' } },
    { text: 'On a phone the numbers stand under the smaller map and «Keep on the list» sits next to «Plan as a trip»; dream, GPX and «Not for me» are behind «…»', go: { href: '#/trips/vorschlaege' } },
  ],
  small: [
    { box: 'nicer', text: 'Empty places say what to do: «Connect your rides» and «Set your home place» are buttons now' },
    { box: 'nicer', text: '«Water and rest stops» holds one search for fountains and bike workshops; drinking water comes first' },
    { box: 'fixed', text: 'The coffee tip shows once, the Edge explanation sits behind one line' },
  ],
  test: [
    'Open Tours › Tour suggestions and open a tour.',
    'Under the map the numbers and a small height profile stand together; the red warning is the first line of «Does the tour fit me?».',
    'On a phone: «Keep on the list» and «…» sit next to each other; «…» holds dream, GPX and «Not for me».',
  ],
  since: [],
  de: {
    'The tour suggestion page is tidier': 'Die Tourenvorschlag-Seite ist aufgeräumter',
    'The warning is said once, the numbers come first, and the buttons fit a phone.': 'Die Warnung steht nur einmal, die Zahlen kommen zuerst und die Knöpfe passen aufs Handy.',
    'One card «Does the tour fit me?» says the verdict, the reasons and the warning once, not four times': 'Eine Karte «Passt die Tour zu mir?» nennt Urteil, Gründe und Warnung einmal statt viermal',
    'Tours › Tour suggestions › open a tour, scroll below the numbers.': 'Touren › Tourenvorschläge › eine Tour öffnen, unter die Zahlen scrollen.',
    'One sentence under the title says it in two seconds, for the day you chose or the day of the best start; on a computer the map and the numbers stand side by side': 'Ein Satz unter dem Titel sagt es in zwei Sekunden, für den Tag, den du gewählt hast, oder den Tag mit dem besten Start; am Computer stehen Karte und Zahlen nebeneinander',
    'Tours › Tour suggestions › open a tour.': 'Touren › Tourenvorschläge › eine Tour öffnen.',
    'On a phone the numbers stand under the smaller map and «Keep on the list» sits next to «Plan as a trip»; dream, GPX and «Not for me» are behind «…»': 'Am Handy stehen die Zahlen unter der kleineren Karte und «Auf die Merkliste» steht neben «Als Tour planen»; Traum, GPX und «Nicht für mich» sind hinter «…»',
    'Empty places say what to do: «Connect your rides» and «Set your home place» are buttons now': 'Leere Stellen sagen, was zu tun ist: «Fahrten verbinden» und «Wohnort setzen» sind jetzt Knöpfe',
    '«Water and rest stops» holds one search for fountains and bike workshops; drinking water comes first': '«Wasser und Rast» hat eine Suche für Brunnen und Velo-Werkstätten; Trinkwasser steht zuerst',
    'The coffee tip shows once, the Edge explanation sits behind one line': 'Der Kaffee-Tipp steht nur einmal, die Edge-Erklärung hinter einer Zeile',
    'Open Tours › Tour suggestions and open a tour.': 'Öffne Touren › Tourenvorschläge und eine Tour.',
    'Under the map the numbers and a small height profile stand together; the red warning is the first line of «Does the tour fit me?».': 'Unter der Karte stehen die Zahlen und ein kleines Höhenprofil zusammen; die rote Warnung ist die erste Zeile von «Passt die Tour zu mir?».',
    'On a phone: «Keep on the list» and «…» sit next to each other; «…» holds dream, GPX and «Not for me».': 'Am Handy: «Auf die Merkliste» und «…» stehen nebeneinander; «…» hat Traum, GPX und «Nicht für mich».',
  },
};
