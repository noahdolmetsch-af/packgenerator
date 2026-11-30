// «Seiten im Hintergrund später laden» (Noah 29.11.2026 «a», Thread «App doppelt so schnell machen», Paket 1): erst nach dem Start
export default {
  title: 'Pages load in the background a little later',
  lead: 'The app used to load seven big pages in the background in the very seconds Today was being built. It now waits twelve seconds, so Today has the phone to itself at the start. You will hardly notice a difference.',
  points: [{ text: 'Pages you open still come up at once; only the quiet loading starts later', go: { href: '#/trips' } }],
  small: [{ box: 'new', text: 'Nothing changes on screen or in your data: only the order of loading' }],
  test: ['Close the app completely, open it and tap «Touren» at once: the page opens.', 'Wait half a minute and open «Material», «Packen» and «Velos»: they open at once.'],
  since: [],
  de: {
    'Pages load in the background a little later': 'Seiten laden im Hintergrund etwas später',
    'The app used to load seven big pages in the background in the very seconds Today was being built. It now waits twelve seconds, so Today has the phone to itself at the start. You will hardly notice a difference.': 'Die App lud bisher sieben grosse Seiten im Hintergrund, genau in den Sekunden, in denen Heute gebaut wurde. Jetzt wartet sie zwölf Sekunden, damit Heute am Anfang das Handy für sich hat. Einen Unterschied merkst du kaum.',
    'Pages you open still come up at once; only the quiet loading starts later': 'Seiten, die du öffnest, sind weiter sofort da; nur das stille Laden beginnt später',
    'Nothing changes on screen or in your data: only the order of loading': 'Auf dem Bildschirm und in deinen Daten ändert sich nichts: nur die Reihenfolge des Ladens',
    'Close the app completely, open it and tap «Touren» at once: the page opens.': 'Schliesse die App ganz, öffne sie und tippe sofort auf «Touren»: die Seite öffnet sich.',
    'Wait half a minute and open «Material», «Packen» and «Velos»: they open at once.': 'Warte eine halbe Minute und öffne «Material», «Packen» und «Velos»: sie öffnen sich sofort.',
  },
};
