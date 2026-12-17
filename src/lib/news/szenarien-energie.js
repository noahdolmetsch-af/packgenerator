// «Energie je Tempo» (Noah 17.12.2026 «Gross: Szenarien vergleichen», Paket 2)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Plan», box «Scenarios».' };
export default {
  ohneBild: 'The box lives inside a single race with its own data; the picture tool cannot open one.',
  title: 'Energy for each pace',
  lead: 'The three paces in the race plan now show how much you use and eat in the whole race.',
  points: [
    { text: 'The table «Three paces side by side» shows what you use and what you eat in kcal for each pace', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Plan, box «Scenarios»: under the three paces are the rows «You use (kcal)» and «You eat (kcal)».',
    'Compare the columns: the ambitious pace rides fewer hours in total than the cautious one, so the numbers differ.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Plan», box «Scenarios».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Plan», Kasten «Szenarien».',
    'The box lives inside a single race with its own data; the picture tool cannot open one.': 'Der Kasten liegt in einem einzelnen Rennen mit eigenen Daten, das das Bilder-Werkzeug nicht öffnen kann.',
    'Energy for each pace': 'Energie je Tempo',
    'The three paces in the race plan now show how much you use and eat in the whole race.': 'Die drei Tempi im Rennplan zeigen jetzt, wie viel du im ganzen Rennen verbrauchst und isst.',
    'The table «Three paces side by side» shows what you use and what you eat in kcal for each pace': 'Die Tabelle «Drei Tempi nebeneinander» zeigt in kcal, was du je Tempo verbrauchst und isst',
    'Open a race under Trips › Races › Plan, box «Scenarios»: under the three paces are the rows «You use (kcal)» and «You eat (kcal)».': 'Öffne ein Rennen unter Touren › Rennen › Plan, Kasten «Szenarien»: unter den drei Tempi stehen die Zeilen «Du verbrauchst (kcal)» und «Du isst (kcal)».',
    'Compare the columns: the ambitious pace rides fewer hours in total than the cautious one, so the numbers differ.': 'Vergleiche die Spalten: Das ehrgeizige Tempo fährt insgesamt weniger Stunden als das vorsichtige, darum unterscheiden sich die Zahlen.',
  },
};
