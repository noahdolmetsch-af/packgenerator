// «Zeiten und Zahlen einheitlich» (Noah 14.12.2026 «a) Alles vereinheitlichen» und «a) Überall Punkt», Thread «App bis Mittwoch durchtesten und polieren»)
export default {
  title: 'Times and numbers written the same everywhere',
  lead: 'Texts say «35 min» and «2 h», decimals use a point, and «Planned and ridden» reads «1 h 50».',
  points: [
    {
      text: 'Times in texts read «35 min» and «2 h» instead of «35 Min.» and «2 Std.»',
      go: null,
    },
    {
      text: 'Decimals in texts use a point («2.5 h»), like the numbers the app works out',
      go: null,
    },
    {
      text: 'Rides › Pace › «Planned and ridden» shows «1 h 50» and a difference of «−10 min» instead of «1:50 h» and «−0:10»',
      go: { href: '#/debrief/pace', where: 'Rides › Pace: the card «Planned and ridden» lists each trip with its planned and ridden time.' },
    },
  ],
  small: [],
  test: [
    'Open Rides › Pace and look at «Planned and ridden»: the times read «1 h 50» and the difference «−10 min».',
    'Open Today: a line with hours reads «2.5 h», with a point.',
  ],
  since: [],
  de: {
    'Times and numbers written the same everywhere': 'Zeiten und Zahlen überall gleich geschrieben',
    'Texts say «35 min» and «2 h», decimals use a point, and «Planned and ridden» reads «1 h 50».': 'Texte sagen «35 min» und «2 h», Dezimalzahlen haben einen Punkt, und «Geplant und gefahren» liest sich «1 h 50».',
    'Times in texts read «35 min» and «2 h» instead of «35 Min.» and «2 Std.»': 'Zeiten in Texten lesen sich «35 min» und «2 h» statt «35 Min.» und «2 Std.»',
    'Decimals in texts use a point («2.5 h»), like the numbers the app works out': 'Dezimalzahlen in Texten haben einen Punkt («2.5 h»), wie die Zahlen, die die App selbst rechnet',
    'Rides › Pace › «Planned and ridden» shows «1 h 50» and a difference of «−10 min» instead of «1:50 h» and «−0:10»': 'Fahrten › Tempo › «Geplant und gefahren» zeigt «1 h 50» und eine Differenz von «−10 min» statt «1:50 h» und «−0:10»',
    'Rides › Pace: the card «Planned and ridden» lists each trip with its planned and ridden time.': 'Fahrten › Tempo: Die Karte «Geplant und gefahren» nennt jede Tour mit geplanter und gefahrener Zeit.',
    'Open Rides › Pace and look at «Planned and ridden»: the times read «1 h 50» and the difference «−10 min».': 'Fahrten › Tempo öffnen und «Geplant und gefahren» ansehen: Die Zeiten lesen sich «1 h 50», die Differenz «−10 min».',
    'Open Today: a line with hours reads «2.5 h», with a point.': 'Heute öffnen: Eine Zeile mit Stunden liest sich «2.5 h», mit Punkt.',
  },
};
