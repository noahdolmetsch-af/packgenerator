// «Quelle und fertig je Punkt» (Noah 17.12.2026, P1 des Entwurfs «Rennplanung Soll–Ist»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning», tap a point.' };
export default {
  ohneBild: 'The window lives inside a single race with its own data; the picture tool cannot open one.',
  title: 'Every planning point says where it comes from',
  lead: 'Each point of the race planning now shows its source and when it counts as done.',
  points: [
    { text: 'The window of a planning point names its source and what has to be true before you tick it', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Planning and tap a point: below the state you see «Source» and «Done when».',
    'Tick the point off and open it again: it adds «Your tick counts».',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning», tap a point.': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung», einen Punkt antippen.',
    'The window lives inside a single race with its own data; the picture tool cannot open one.': 'Das Fenster liegt in einem einzelnen Rennen mit eigenen Daten, das das Bilder-Werkzeug nicht öffnen kann.',
    'Every planning point says where it comes from': 'Jeder Planungspunkt sagt, woher er kommt',
    'Each point of the race planning now shows its source and when it counts as done.': 'Jeder Punkt der Rennplanung zeigt jetzt seine Quelle und wann er als erledigt gilt.',
    'The window of a planning point names its source and what has to be true before you tick it': 'Das Fenster eines Planungspunkts nennt seine Quelle und was gelten muss, bevor du abhakst',
    'Open a race under Trips › Races › Planning and tap a point: below the state you see «Source» and «Done when».': 'Öffne ein Rennen unter Touren › Rennen › Planung und tippe einen Punkt an: unter dem Stand stehen «Quelle» und «Fertig, wenn».',
    'Tick the point off and open it again: it adds «Your tick counts».': 'Hake den Punkt ab und öffne ihn wieder: es kommt «Dein Haken zählt» dazu.',
  },
};
