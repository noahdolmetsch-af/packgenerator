// «Die Planung sagt nur, was bekannt ist» (Noah 16.12.2026 «1a 2a 3a 4a 5jetzt»)
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Planning».' };
export default {
  ohneBild: 'The points live inside a single race with its own data; the picture tool cannot open one.',
  title: 'The planning only says what is known',
  lead: 'A point no longer turns green because of something you only said or chose.',
  points: [
    { text: 'Registration, bike and own numbers stay «begun, not checked» until you tick them; a route far from your race list warns', go: WHERE },
    { text: 'The packing list shows gaps at the points: a crowded bottle cage, no light or no tracker, missing weights', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Planning: «Registration» and «Bike» show «not checked» until you tick them.',
    'Look at the point «Bags» of a race whose bottle cage holds many things: it warns.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Planning».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Planung».',
    'The points live inside a single race with its own data; the picture tool cannot open one.': 'Die Punkte liegen in einem einzelnen Rennen mit eigenen Daten, das das Bilder-Werkzeug nicht öffnen kann.',
    'The planning only says what is known': 'Die Planung sagt nur, was bekannt ist',
    'A point no longer turns green because of something you only said or chose.': 'Ein Punkt wird nicht mehr grün, nur weil du etwas gesagt oder gewählt hast.',
    'Registration, bike and own numbers stay «begun, not checked» until you tick them; a route far from your race list warns': 'Anmeldung, Velo und eigene Zahlen bleiben «angefangen, nicht geprüft», bis du sie abhakst; eine Route, die weit von deiner Rennliste abweicht, warnt',
    'The packing list shows gaps at the points: a crowded bottle cage, no light or no tracker, missing weights': 'Die Packliste zeigt Lücken an den Punkten: ein überfüllter Flaschenhalter, kein Licht oder kein Tracker, fehlende Gewichte',
    'Open a race under Trips › Races › Planning: «Registration» and «Bike» show «not checked» until you tick them.': 'Öffne ein Rennen unter Touren › Rennen › Planung: «Anmeldung» und «Velo» zeigen «nicht geprüft», bis du sie abhakst.',
    'Look at the point «Bags» of a race whose bottle cage holds many things: it warns.': 'Schau den Punkt «Taschen» eines Rennens an, dessen Flaschenhalter viele Dinge hält: er warnt.',
  },
};
