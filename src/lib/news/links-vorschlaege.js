// «Vorschläge der App» (Noah 05.12.2026 «1a 2a 3a 4a 5b», Thread «Interessante Links für die App sammeln»): 43 Links, die die App ausgesucht hat
export default {
  title: 'Links picked by the app',
  lead: 'Inspiration now has a chip «Suggestions of the app»: 43 links on bikepacking, races, tours, ski tours, training, meditation, tennis, cooking and bike repair.',
  points: [
    { text: 'Open Inspiration › «Suggestions of the app», choose a theme, or switch on «Only German»', go: { href: '#/inspiration', steps: [{ sel: '[data-insp-app]' }, { text: 'Only German' }] } },
    { text: 'In the «?» window of a fitting page (ski tour, meditation, training, packing …) one quiet row leads to the links of that theme', go: { href: '#/flow/act/meditation', where: 'Open the «?» at the top and look for «Links of the app on …».' } },
  ],
  small: [
    { box: 'new', text: 'Every link can be kept as your own link or put away with «Not for me» (with Undo)', go: null },
    { box: 'nicer', text: 'Pages in English carry a small «EN»; the one partly paid page says so', go: null },
  ],
  test: [
    'Open Inspiration and tap «Suggestions of the app»: a list of links sorted by theme appears.',
    'Tap the theme «Ski tours and avalanches»: only those links stay. Switch on «Only German»: the English pages disappear.',
    'Tap «Not for me» on a link, then «Undo» in the grey bar: the link is back.',
    'Open Training › Meditation, tap the «?» at the top: the row «Links of the app on «Meditation»» opens Inspiration at that theme.',
  ],
  since: [],
  de: {
    'Links picked by the app': 'Links, die die App ausgesucht hat',
    'Inspiration now has a chip «Suggestions of the app»: 43 links on bikepacking, races, tours, ski tours, training, meditation, tennis, cooking and bike repair.': 'Inspiration hat jetzt den Chip «Vorschläge der App»: 43 Links zu Bikepacking, Rennen, Touren, Skitouren, Training, Meditation, Tennis, Kochen und Velo-Reparatur.',
    'Open Inspiration › «Suggestions of the app», choose a theme, or switch on «Only German»': 'Inspiration › «Vorschläge der App» öffnen, ein Thema wählen oder «Nur Deutsch» einschalten',
    'In the «?» window of a fitting page (ski tour, meditation, training, packing …) one quiet row leads to the links of that theme': 'Im «?»-Fenster einer passenden Seite (Skitour, Meditation, Training, Packen …) führt eine ruhige Zeile zu den Links dieses Themas',
    'Open the «?» at the top and look for «Links of the app on …».': 'Das «?» oben öffnen und «Links der App zu …» suchen.',
    'Every link can be kept as your own link or put away with «Not for me» (with Undo)': 'Jeden Link kannst du als eigenen Link merken oder mit «Nicht für mich» weglegen (mit Rückgängig)',
    'Pages in English carry a small «EN»; the one partly paid page says so': 'Seiten auf Englisch tragen ein kleines «EN»; die eine teils bezahlte Seite sagt es',
    'Open Inspiration and tap «Suggestions of the app»: a list of links sorted by theme appears.': 'Öffne Inspiration und tippe auf «Vorschläge der App»: Eine Liste von Links, nach Thema sortiert, erscheint.',
    'Tap the theme «Ski tours and avalanches»: only those links stay. Switch on «Only German»: the English pages disappear.': 'Tippe auf das Thema «Skitouren und Lawinen»: Nur diese Links bleiben. Schalte «Nur Deutsch» ein: Die englischen Seiten verschwinden.',
    'Tap «Not for me» on a link, then «Undo» in the grey bar: the link is back.': 'Tippe bei einem Link auf «Nicht für mich», dann auf «Rückgängig» in der grauen Leiste: Der Link ist wieder da.',
    'Open Training › Meditation, tap the «?» at the top: the row «Links of the app on «Meditation»» opens Inspiration at that theme.': 'Öffne Training › Meditation und tippe oben auf das «?»: Die Zeile «Links der App zu «Meditation»» öffnet Inspiration bei diesem Thema.',
  },
};
