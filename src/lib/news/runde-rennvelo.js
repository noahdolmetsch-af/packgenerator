// «Runde für mich» mit Rennvelo (Noah 23.12.2026 «c Beides nacheinander», Rennvelo-Katalog Schritt b)
export default {
  title: 'Rounds from home for the road bike',
  lead: '«Round for me» has a third choice: «Road bike». The rounds then follow paved roads, and the card tells you the share of asphalt.',
  points: [
    { text: 'New choice «Road bike» under «How do you ride?» in «Round for me»: quick roads, the rounds with the most asphalt come first', go: { href: '#/trips/vorschlaege', where: 'Tap «Round for me», then «Road bike» under «How do you ride?».' } },
    { text: 'If your last bike is a road bike, «Road bike» is already chosen', go: { href: '#/trips/vorschlaege' } },
  ],
  small: [],
  test: ['Go to Trips › Tour suggestions and tap «Round for me» there.', 'Under «How do you ride?» choose «Road bike» and build rounds.', 'Each card shows the line «Surface: asphalt NN %» instead of field and forest ways.'],
  since: [],
  ohneBild: 'One more choice in the window «Round for me» and another line on the cards; see the pictures of the pull request (390 and 1440 wide).',
  de: {
    'Rounds from home for the road bike': 'Runden von zuhause fürs Rennvelo',
    '«Round for me» has a third choice: «Road bike». The rounds then follow paved roads, and the card tells you the share of asphalt.': '«Runde für mich» hat eine dritte Wahl: «Rennvelo». Die Runden folgen dann geteerten Strassen, und die Karte nennt den Anteil Asphalt.',
    'New choice «Road bike» under «How do you ride?» in «Round for me»: quick roads, the rounds with the most asphalt come first': 'Neue Wahl «Rennvelo» unter «Wie fährst du?» in «Runde für mich»: schnelle Strassen, die Runden mit dem meisten Asphalt stehen vorne',
    'Tap «Round for me», then «Road bike» under «How do you ride?».': 'Tippe «Runde für mich», dann «Rennvelo» unter «Wie fährst du?».',
    'If your last bike is a road bike, «Road bike» is already chosen': 'Wenn dein zuletzt gefahrenes Velo ein Rennvelo ist, ist «Rennvelo» schon gewählt',
    'Go to Trips › Tour suggestions and tap «Round for me» there.': 'Gehe zu Touren › Tourenvorschläge und tippe dort «Runde für mich».',
    'Under «How do you ride?» choose «Road bike» and build rounds.': 'Wähle unter «Wie fährst du?» «Rennvelo» und baue Runden.',
    'Each card shows the line «Surface: asphalt NN %» instead of field and forest ways.': 'Jede Karte zeigt die Zeile «Belag: asphaltiert NN %» statt Feld- und Waldwege.',
  },
};
