// «Aus deinen Fahrten» (Noah 06.12.2026 «3.1»): the points Training, Very long days and Night rides show what the real rides say
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning», the points «Training plan», «Very long days» and «Night rides». The tab lives inside a race, so it cannot light up on the list of races.' };
export default {
  ohneBild: 'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.',
  title: 'Your real rides in the race planning',
  lead: 'In the planning of a race, three points now show what your own rides say: a line, only observed, never a verdict.',
  points: [
    { text: '«Very long days» shows your longest loaded ride next to the longest day of the plan, for example «Longest loaded ride 142 km, planned 190 km»', go: WHERE },
    { text: '«Night rides» counts the rides of the last year that went into the dark, and «Training plan» the rides of 40 km and more of the last 8 weeks', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races and the tab «Planning». If you have rides (Strava, watch or your own), the points «Very long days», «Night rides» and «Training plan» carry a second line.',
    'Tap «Very long days»: the window shows the same line under «From your rides». Without rides there is no line, and no point changes its state because of it.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning», the points «Training plan», «Very long days» and «Night rides». The tab lives inside a race, so it cannot light up on the list of races.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung», die Punkte «Trainingsplan», «Sehr lange Tage» und «Nachtfahrten». Der Reiter liegt im Rennen, deshalb leuchtet er auf der Liste der Rennen nicht.',
    'The tab «Planning» lives inside a single race, which the picture tool cannot open from the list of races.': 'Der Reiter «Planung» liegt in einem einzelnen Rennen, das das Bilder-Werkzeug von der Liste der Rennen aus nicht öffnen kann.',
    'Your real rides in the race planning': 'Deine echten Fahrten in der Rennplanung',
    'In the planning of a race, three points now show what your own rides say: a line, only observed, never a verdict.': 'In der Planung eines Rennens zeigen drei Punkte jetzt, was deine eigenen Fahrten sagen: eine Zeile, nur beobachtet, nie ein Urteil.',
    '«Very long days» shows your longest loaded ride next to the longest day of the plan, for example «Longest loaded ride 142 km, planned 190 km»': '«Sehr lange Tage» zeigt deine längste beladene Fahrt neben dem längsten Tag des Plans, zum Beispiel «Längste beladene Fahrt 142 km, geplant 190 km»',
    '«Night rides» counts the rides of the last year that went into the dark, and «Training plan» the rides of 40 km and more of the last 8 weeks': '«Nachtfahrten» zählt die Fahrten des letzten Jahres, die ins Dunkle gingen, und «Trainingsplan» die Fahrten ab 40 km der letzten 8 Wochen',
    'Open a race under Trips › Races and the tab «Planning». If you have rides (Strava, watch or your own), the points «Very long days», «Night rides» and «Training plan» carry a second line.': 'Öffne ein Rennen unter Touren › Rennen und den Reiter «Planung». Hast du Fahrten (Strava, Uhr oder eigene), tragen die Punkte «Sehr lange Tage», «Nachtfahrten» und «Trainingsplan» eine zweite Zeile.',
    'Tap «Very long days»: the window shows the same line under «From your rides». Without rides there is no line, and no point changes its state because of it.': 'Tippe auf «Sehr lange Tage»: Das Fenster zeigt dieselbe Zeile unter «Aus deinen Fahrten». Ohne Fahrten gibt es keine Zeile, und kein Punkt ändert deswegen seinen Stand.',
  },
};
