// «Ich ruhiger» (Impeccable-Test Ich 01.01.2027, Noah «alle Befunde lösen F1-F7, 1-5a»): search finds the rows of the page, one jump row, Strava in Connections
export default {
  title: 'Me: calmer and easier to search',
  lead: 'The search on Me finds the settings you see on the page, the jump row is one row, and the page starts with less above the first group.',
  points: [
    { text: 'The search on Me finds the rows of the page first («Home place», «Language», «Appearance» …), each under the heading where it stands on the page', go: { href: '#/me' } },
    { text: '«On this page» is one row of three jumps; «What is good for me» and «Keyboard shortcuts» moved to «Other places» (the keys only with a mouse)', go: { href: '#/me' } },
    { text: '«Connect Strava» no longer stands on top of Me: the row «Connections» says that Strava is not connected, and its page leads to Strava', go: { href: '#/me' } },
  ],
  small: [
    { box: 'new', text: 'The version number stands once, in the row «Version … on this device», and the heading «Help» is «The app» like its jump', go: { href: '#/me' } },
    { box: 'new', text: 'The two hints «Looking for …?» are one quiet line at the end, and a new app has no «All done.» line', go: { href: '#/me' } },
    { box: 'new', text: 'The home place shows short and in German on Me («Zürich»), and the button next to «Save backup» says what it does in German', go: { href: '#/me' } },
  ],
  test: [
    'Open Me and type «Home place» or «dark» in the search: the row of the page comes first, with its heading below it; a tap opens the window or the page.',
    'Under the title there is one row «Data · Settings · The app»; «What is good for me» and, with a mouse, «Keyboard shortcuts» stand under «Other places».',
    'Without a connected Strava the row «Connections» says so; tap it, then «Strava».',
  ],
  ohneBild: 'The change is the order and wording of one page; the pictures before and after are in the pull request.',
  since: [],
  de: {
    'Me: calmer and easier to search': 'Ich: ruhiger und besser zu durchsuchen',
    'The search on Me finds the settings you see on the page, the jump row is one row, and the page starts with less above the first group.': 'Die Suche bei Ich findet die Einstellungen, die du auf der Seite siehst, die Sprungzeile ist eine Reihe, und vor der ersten Gruppe steht weniger.',
    'The search on Me finds the rows of the page first («Home place», «Language», «Appearance» …), each under the heading where it stands on the page': 'Die Suche bei Ich findet zuerst die Zeilen der Seite («Wohnort», «Sprache», «Darstellung» …), je mit der Überschrift, unter der sie auf der Seite stehen',
    '«On this page» is one row of three jumps; «What is good for me» and «Keyboard shortcuts» moved to «Other places» (the keys only with a mouse)': '«Auf dieser Seite» ist eine Reihe mit drei Sprüngen; «Was mir gut tut» und «Tastenkürzel» stehen jetzt bei «Weitere Orte» (die Tasten nur mit Maus)',
    '«Connect Strava» no longer stands on top of Me: the row «Connections» says that Strava is not connected, and its page leads to Strava': '«Strava verbinden» steht nicht mehr oben bei Ich: Die Zeile «Verbindungen» sagt, dass Strava noch nicht verbunden ist, und ihre Seite führt zu Strava',
    'The version number stands once, in the row «Version … on this device», and the heading «Help» is «The app» like its jump': 'Die Versionsnummer steht einmal, in der Zeile «Version … auf diesem Gerät», und die Überschrift «Hilfe» heisst «Die App» wie ihr Sprung',
    'The two hints «Looking for …?» are one quiet line at the end, and a new app has no «All done.» line': 'Die zwei Hinweise «Suchst du …?» sind eine ruhige Zeile am Ende, und eine neue App hat keine Zeile «Alles erledigt.»',
    'The home place shows short and in German on Me («Zürich»), and the button next to «Save backup» says what it does in German': '«Daten behalten» heisst «Nicht löschen lassen», und der Wohnort steht kurz («Zürich»)',
    'Open Me and type «Home place» or «dark» in the search: the row of the page comes first, with its heading below it; a tap opens the window or the page.': 'Öffne Ich und tippe «Wohnort» oder «dunkel» in die Suche: Die Zeile der Seite steht zuerst, darunter ihre Überschrift; ein Tipp öffnet das Fenster oder die Seite.',
    'Under the title there is one row «Data · Settings · The app»; «What is good for me» and, with a mouse, «Keyboard shortcuts» stand under «Other places».': 'Unter dem Titel steht eine Reihe «Daten · Einstellungen · Die App»; «Was mir gut tut» und, mit Maus, «Tastenkürzel» stehen bei «Weitere Orte».',
    'Without a connected Strava the row «Connections» says so; tap it, then «Strava».': 'Ohne verbundenes Strava sagt es die Zeile «Verbindungen»; tippe darauf, dann auf «Strava».',
    'The change is the order and wording of one page; the pictures before and after are in the pull request.': 'Die Änderung ist die Reihenfolge und der Wortlaut einer Seite; die Bilder vorher und nachher stehen im Pull Request.',
  },
};
