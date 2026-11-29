// «Seiten im Hintergrund später laden» (Noah 29.11.2026 «a», Thread «App doppelt so schnell machen», Paket 1): erst nach dem Start
export default {
  title: 'The first taps after opening are quicker',
  lead: 'The app used to load seven big pages in the background in the very seconds Today was being built. It now waits a little, so the first page you open after the start comes up much sooner.',
  points: [{ text: 'Open «Touren» or «Material» in the first seconds after the start: the page stands sooner', go: { href: '#/trips' } }],
  small: [{ box: 'new', text: 'Nothing changes on screen or in your data: only the order of loading' }],
  test: ['Close the app completely, open it and tap «Touren» at once: the page opens.', 'Wait half a minute and open «Material», «Packen» and «Velos»: they open at once.'],
  since: [],
  de: {
    'The first taps after opening are quicker': 'Die ersten Tipps nach dem Öffnen sind schneller',
    'The app used to load seven big pages in the background in the very seconds Today was being built. It now waits a little, so the first page you open after the start comes up much sooner.': 'Die App lud bisher sieben grosse Seiten im Hintergrund, genau in den Sekunden, in denen Heute gebaut wurde. Jetzt wartet sie etwas, damit die erste Seite, die du nach dem Start öffnest, viel früher da ist.',
    'Open «Touren» or «Material» in the first seconds after the start: the page stands sooner': 'Öffne «Touren» oder «Material» in den ersten Sekunden nach dem Start: die Seite steht früher',
    'Nothing changes on screen or in your data: only the order of loading': 'Auf dem Bildschirm und in deinen Daten ändert sich nichts: nur die Reihenfolge des Ladens',
    'Close the app completely, open it and tap «Touren» at once: the page opens.': 'Schliesse die App ganz, öffne sie und tippe sofort auf «Touren»: die Seite öffnet sich.',
    'Wait half a minute and open «Material», «Packen» and «Velos»: they open at once.': 'Warte eine halbe Minute und öffne «Material», «Packen» und «Velos»: sie öffnen sich sofort.',
  },
};
