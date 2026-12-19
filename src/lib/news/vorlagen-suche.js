// «Packvorlagen einfach auffindbar», Schritt 1 (Noah 18.12.2026 «1a 2a 3a 4a»): die Suche findet die Vorlagen auch unter Set, Packset, Setup, speichern, wiederverwenden
export default {
  title: 'Find your templates by search',
  lead: 'Looking for a packing list you can reuse? The search now finds «Templates» with the words «set», «packset», «setup», «save packing list» and «reuse».',
  points: [
    { text: 'Type «packset» or «reuse»: the page Templates stands first', go: { href: '#/me/suche' } },
    { text: '«Set» and «Sets» lead to Templates too, the old name of the tab', go: { href: '#/me/suche' } },
  ],
  test: [
    'Open the search and type «Packset»: Templates stands first.',
    'Type «Packliste speichern» and «wiederverwenden»: both find Templates.',
  ],
  since: [],
  de: {
    'Find your templates by search': 'Vorlagen mit der Suche finden',
    'Looking for a packing list you can reuse? The search now finds «Templates» with the words «set», «packset», «setup», «save packing list» and «reuse».': 'Du suchst eine Packliste, die du wiederverwenden kannst? Die Suche findet «Vorlagen» jetzt auch mit den Wörtern «Set», «Packset», «Setup», «Packliste speichern» und «wiederverwenden».',
    'Type «packset» or «reuse»: the page Templates stands first': 'Tippe «Packset» oder «wiederverwenden»: Die Seite Vorlagen steht zuerst',
    '«Set» and «Sets» lead to Templates too, the old name of the tab': '«Set» und «Sets» führen auch zu den Vorlagen, dem alten Namen des Reiters',
    'Open the search and type «Packset»: Templates stands first.': 'Öffne die Suche und tippe «Packset»: Vorlagen steht zuerst.',
    'Type «Packliste speichern» and «wiederverwenden»: both find Templates.': 'Tippe «Packliste speichern» und «wiederverwenden»: Beide finden die Vorlagen.',
  },
};
