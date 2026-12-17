// «Drei Tempi nebeneinander» (Noah 17.12.2026 «Gross: Szenarien vergleichen», Paket 1)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Plan», box «Scenarios».' };
export default {
  ohneBild: 'The box lives inside a single race with its own data; the picture tool cannot open one.',
  title: 'Three paces side by side',
  lead: 'The race plan now plays a cautious, your planned and an ambitious pace through next to each other.',
  points: [
    { text: 'Scenarios shows days, finish, riding a day, sleep and risks for a cautious, your planned and an ambitious pace', go: WHERE },
    { text: '«Use this pace» takes it as your plan, with Undo', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Plan and look at the box «Scenarios»: the table «Three paces side by side» has three columns.',
    'Tap «Use this pace» under Ambitious: the speed and the stops of your plan change and Undo is offered.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Plan», box «Scenarios».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Plan», Kasten «Szenarien».',
    'The box lives inside a single race with its own data; the picture tool cannot open one.': 'Der Kasten liegt in einem einzelnen Rennen mit eigenen Daten, das das Bilder-Werkzeug nicht öffnen kann.',
    'Three paces side by side': 'Drei Tempi nebeneinander',
    'The race plan now plays a cautious, your planned and an ambitious pace through next to each other.': 'Der Rennplan spielt jetzt ein vorsichtiges, dein geplantes und ein ehrgeiziges Tempo nebeneinander durch.',
    'Scenarios shows days, finish, riding a day, sleep and risks for a cautious, your planned and an ambitious pace': 'Szenarien zeigt Tage, Ziel, Fahren pro Tag, Schlaf und Risiken für ein vorsichtiges, dein geplantes und ein ehrgeiziges Tempo',
    '«Use this pace» takes it as your plan, with Undo': '«Dieses Tempo nehmen» macht es zu deinem Plan, mit Rückgängig',
    'Open a race under Trips › Races › Plan and look at the box «Scenarios»: the table «Three paces side by side» has three columns.': 'Öffne ein Rennen unter Touren › Rennen › Plan und schau in den Kasten «Szenarien»: Die Tabelle «Drei Tempi nebeneinander» hat drei Spalten.',
    'Tap «Use this pace» under Ambitious: the speed and the stops of your plan change and Undo is offered.': 'Tippe unter «Ehrgeizig» auf «Dieses Tempo nehmen»: Tempo und Stopps deines Plans ändern sich und Rückgängig wird angeboten.',
  },
};
