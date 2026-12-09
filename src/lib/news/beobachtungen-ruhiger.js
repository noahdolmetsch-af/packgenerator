// «Beobachtungen ruhiger» (Noah 09.12.2026 «2a»): derselbe Satz nicht jede Woche, keine Woche mit «0 h»
export default {
  title: 'Observations of the week stay fresh',
  lead: 'The same sentence no longer comes every week, and a week with nothing recorded says nothing.',
  points: [
    { text: 'The same observation with nearly the same numbers comes at most every four weeks; the next one steps in', go: { href: '#/auswerten/woche', where: 'Auswerten › Week, «Observations of the week», from Sunday on.' } },
    { text: 'A week frozen too early is worked out again when a late sync changes its numbers', go: { href: '#/auswerten/woche', where: 'Auswerten › Week, «Older observations».' } },
  ],
  small: [{ box: 'new', text: 'Time of day and weekday say «in the last 12 weeks»' }],
  test: [
    'Open Auswerten › Week and look at «Observations of the week» and «Older observations».',
    'The same resting heart rate sentence no longer stands in every week.',
  ],
  since: [],
  de: {
    'Observations of the week stay fresh': 'Beobachtungen der Woche bleiben frisch',
    'The same sentence no longer comes every week, and a week with nothing recorded says nothing.': 'Derselbe Satz kommt nicht mehr jede Woche, und eine Woche ohne Aufzeichnung sagt nichts.',
    'The same observation with nearly the same numbers comes at most every four weeks; the next one steps in': 'Dieselbe Beobachtung mit fast gleichen Zahlen kommt höchstens alle vier Wochen; die nächste tritt ein',
    'Auswerten › Week, «Observations of the week», from Sunday on.': 'Auswerten › Woche, «Beobachtungen der Woche», ab Sonntag.',
    'A week frozen too early is worked out again when a late sync changes its numbers': 'Eine zu früh eingefrorene Woche wird neu gerechnet, wenn ein später Abgleich ihre Zahlen ändert',
    'Auswerten › Week, «Older observations».': 'Auswerten › Woche, «Ältere Beobachtungen».',
    'Time of day and weekday say «in the last 12 weeks»': 'Tageszeit und Wochentag sagen «in den letzten 12 Wochen»',
    'Open Auswerten › Week and look at «Observations of the week» and «Older observations».': 'Öffne Auswerten › Woche und sieh dir «Beobachtungen der Woche» und «Ältere Beobachtungen» an.',
    'The same resting heart rate sentence no longer stands in every week.': 'Der gleiche Ruhepuls-Satz steht nicht mehr in jeder Woche.',
  },
};
