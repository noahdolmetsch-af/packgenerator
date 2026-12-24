// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 5): «Als Nächstes» ohne Wetter sagt ehrlich, dass das Wetter fehlt
export default {
  title: 'Up next without weather says so',
  lead: 'When the weather of the week is not there (no internet, nothing kept yet), «Up next» says «The weather is missing» instead of showing an empty week and «No day fits».',
  points: [
    { text: 'Without weather «Up next» shows one line: the weather is missing, the week needs the internet once', go: { href: '#/trips/abenteuer/naechstes', where: 'Trips › Adventure › Up next, card «This week fits».' } },
    { text: 'The card «Go» only shows when there is a week to choose a day from', go: { href: '#/trips/abenteuer/naechstes', where: 'Trips › Adventure › Up next, under the week.' } },
  ],
  small: [{ box: 'fixed', text: 'Up next: honest line when the weather is missing' }],
  test: [
    'Switch the internet off with no weather kept, then open Trips › Adventure › Up next: «This week fits» says «The weather is missing. The week needs the internet once.»',
    'Go online and open the page again: the week with its seven days is back.',
  ],
  since: [],
  de: {
    'Up next without weather says so': '«Als Nächstes» ohne Wetter sagt es ehrlich',
    'When the weather of the week is not there (no internet, nothing kept yet), «Up next» says «The weather is missing» instead of showing an empty week and «No day fits».': 'Fehlt das Wetter der Woche (kein Internet, noch nichts gemerkt), sagt «Als Nächstes» «Das Wetter fehlt», statt eine leere Woche und «Kein Tag passt» zu zeigen.',
    'Without weather «Up next» shows one line: the weather is missing, the week needs the internet once': 'Ohne Wetter zeigt «Als Nächstes» eine Zeile: Das Wetter fehlt, die Woche braucht einmal Internet',
    'Trips › Adventure › Up next, card «This week fits».': 'Touren › Abenteuer › Als Nächstes, Karte «Diese Woche passt».',
    'The card «Go» only shows when there is a week to choose a day from': 'Die Karte «Los» zeigt sich nur, wenn es eine Woche gibt, aus der ein Tag gewählt werden kann',
    'Trips › Adventure › Up next, under the week.': 'Touren › Abenteuer › Als Nächstes, unter der Woche.',
    'Up next: honest line when the weather is missing': 'Als Nächstes: ehrliche Zeile, wenn das Wetter fehlt',
    'Switch the internet off with no weather kept, then open Trips › Adventure › Up next: «This week fits» says «The weather is missing. The week needs the internet once.»': 'Schalte das Internet aus, ohne dass Wetter gemerkt ist, und öffne Touren › Abenteuer › Als Nächstes: «Diese Woche passt» sagt «Das Wetter fehlt. Die Woche braucht einmal Internet.»',
    'Go online and open the page again: the week with its seven days is back.': 'Geh wieder online und öffne die Seite nochmals: Die Woche mit ihren sieben Tagen ist zurück.',
  },
};
