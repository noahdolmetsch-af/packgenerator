// «Start und Tage aus einer Quelle» (Noah 14.12.2026 «1-5a»): the start day and the days of a race are those of the trip
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Strategy», the box «Start and goal».' };
export default {
  ohneBild: 'The box lives inside a single race; the picture tool cannot open one.',
  title: 'One start and one number of days for a race',
  lead: 'The start day and the days you give yourself are now the same everywhere in a race.',
  points: [
    { text: 'The start day and the goal in days of «Start and goal» are also the day and the days of the trip, so the header, the planning and the race list show the same', go: WHERE },
    { text: 'An older goal in days, kept apart from the trip, moves to the trip once', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Strategy and change the start day in «Start and goal»: the header says «starts in … days» for the new day.',
    'Change «Goal: days»: the planning and the plan name the same number of days.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Strategy», the box «Start and goal».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Strategie», die Box «Start und Ziel».',
    'The box lives inside a single race; the picture tool cannot open one.': 'Die Box liegt in einem einzelnen Rennen, das das Bilder-Werkzeug nicht öffnen kann.',
    'One start and one number of days for a race': 'Ein Start und eine Zahl Tage für ein Rennen',
    'The start day and the days you give yourself are now the same everywhere in a race.': 'Der Starttag und die Tage, die du dir gibst, sind jetzt in einem Rennen überall dieselben.',
    'The start day and the goal in days of «Start and goal» are also the day and the days of the trip, so the header, the planning and the race list show the same': 'Der Starttag und das Ziel in Tagen von «Start und Ziel» sind zugleich Tag und Tage der Tour, darum zeigen Kopf, Planung und Rennliste dasselbe',
    'An older goal in days, kept apart from the trip, moves to the trip once': 'Ein älteres Ziel in Tagen, das getrennt von der Tour gespeichert war, wandert einmal auf die Tour',
    'Open a race under Trips › Races › Strategy and change the start day in «Start and goal»: the header says «starts in … days» for the new day.': 'Öffne ein Rennen unter Touren › Rennen › Strategie und ändere den Starttag in «Start und Ziel»: der Kopf sagt «startet in … Tagen» für den neuen Tag.',
    'Change «Goal: days»: the planning and the plan name the same number of days.': 'Ändere «Ziel: Tage»: Planung und Plan nennen dieselbe Zahl Tage.',
  },
};
