// «Meditation bei Heute abhaken» (Noah 13.12.2026): the meditation is a tile of the block «Tick off today» again
export default {
  title: 'Meditation in «Tick off today»',
  lead: 'Meditation is a tile of «Tick off today» on Heute again, next to your other activities.',
  points: [
    { text: 'Tap the tile «Meditation» to start a session or tick it off; the count «x of y» is the same as before', go: { href: '#/', where: 'Heute › «Tick off today» › «Meditation».' } },
  ],
  small: [{ box: 'new', text: 'The suggestion in «For today» stays; the number of open ticks in the menu does not change' }],
  test: [
    'Open Heute: «Tick off today» shows a tile «Meditation»; the header says «x of y» with y the number of tiles.',
    'Tap the tile: the start sheet of the meditation opens.',
  ],
  since: [],
  de: {
    'Meditation in «Tick off today»': 'Meditation in «Heute abhaken»',
    'Meditation is a tile of «Tick off today» on Heute again, next to your other activities.': 'Meditation ist auf Heute wieder eine Kachel von «Heute abhaken», neben deinen anderen Aktivitäten.',
    'Tap the tile «Meditation» to start a session or tick it off; the count «x of y» is the same as before': 'Tippe die Kachel «Meditation», um eine Sitzung zu starten oder abzuhaken; die Zahl «x von y» bleibt dieselbe wie bisher',
    'Heute › «Tick off today» › «Meditation».': 'Heute › «Heute abhaken» › «Meditation».',
    'The suggestion in «For today» stays; the number of open ticks in the menu does not change': 'Der Vorschlag in «Für heute» bleibt; die Zahl der offenen Haken im Menü ändert sich nicht',
    'Open Heute: «Tick off today» shows a tile «Meditation»; the header says «x of y» with y the number of tiles.': 'Öffne Heute: «Heute abhaken» zeigt eine Kachel «Meditation»; die Kopfzeile sagt «x von y», y ist die Zahl der Kacheln.',
    'Tap the tile: the start sheet of the meditation opens.': 'Tippe die Kachel: das Startfenster der Meditation öffnet sich.',
  },
};
