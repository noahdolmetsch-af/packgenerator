// «Ziel gegen Plan» (Noah 14.12.2026 «1-5a»): the plan reaches the goal in days by longer riding days, and says so
const WHERE = { href: '#/race', where: 'In a single race under Trips › Races: tab «Strategy», the box «Start and goal».' };
export default {
  ohneBild: 'The box lives inside a single race; the picture tool cannot open one.',
  title: 'The plan follows your goal in days',
  lead: 'When you give yourself fewer days than the plan needs, the plan rides longer days and tells you.',
  points: [
    { text: 'A goal in days that is shorter than the plan makes the plan ride up to 16 hours a day, with one sentence in «Start and goal» and in the plan', go: WHERE },
    { text: 'A route book from a file that is another length than the route of the race says so and leads to «Prepare»', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races › Strategy and set «Goal: days» one lower than the plan: a sentence says how many hours a day the plan rides.',
    'Set «Goal: days» to 2: the sentence says how many days the plan needs.',
  ],
  since: [],
  de: {
    'In a single race under Trips › Races: tab «Strategy», the box «Start and goal».': 'In einem einzelnen Rennen unter Touren › Rennen: Reiter «Strategie», die Box «Start und Ziel».',
    'The box lives inside a single race; the picture tool cannot open one.': 'Die Box liegt in einem einzelnen Rennen, das das Bilder-Werkzeug nicht öffnen kann.',
    'The plan follows your goal in days': 'Der Plan folgt deinem Ziel in Tagen',
    'When you give yourself fewer days than the plan needs, the plan rides longer days and tells you.': 'Gibst du dir weniger Tage, als der Plan braucht, fährt der Plan längere Tage und sagt es dir.',
    'A goal in days that is shorter than the plan makes the plan ride up to 16 hours a day, with one sentence in «Start and goal» and in the plan': 'Ein Ziel in Tagen, das kürzer ist als der Plan, lässt den Plan bis zu 16 Stunden am Tag fahren, mit einem Satz in «Start und Ziel» und im Plan',
    'A route book from a file that is another length than the route of the race says so and leads to «Prepare»': 'Ein Routenbuch aus einer Datei, das eine andere Länge hat als die Strecke des Rennens, sagt es und führt zu «Vorbereiten»',
    'Open a race under Trips › Races › Strategy and set «Goal: days» one lower than the plan: a sentence says how many hours a day the plan rides.': 'Öffne ein Rennen unter Touren › Rennen › Strategie und setze «Ziel: Tage» einen unter den Plan: ein Satz sagt, wie viele Stunden am Tag der Plan fährt.',
    'Set «Goal: days» to 2: the sentence says how many days the plan needs.': 'Setze «Ziel: Tage» auf 2: der Satz sagt, wie viele Tage der Plan braucht.',
  },
};
