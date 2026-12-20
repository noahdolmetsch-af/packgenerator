// Nächte und Betten als antippbare Punkte, Ankunftszeit pro Tag auf der Tour-Karte (Noah «ja» 20.12.2026, Thread «Etappen, Übernachtung und Karte bündeln»).
const WHERE = { href: '#/pack', where: 'On a trip of several days: tab «Plan», card «Route»: the big map and «Plan the stages».' };
export default {
  ohneBild: 'The big map and the window «Plan the stages» are windows on the trip page, which the picture tool does not open.',
  title: 'Nights and beds on the map, arrival per day',
  lead: 'On the big map of a tour the nights are dots you can tap, and the stage planner says when each day ends.',
  points: [
    { text: 'On the big map the nights are dark dots N1, N2 …; a tap opens «Plan the stages» at that day', go: WHERE },
    { text: 'In «Plan the stages» the nights and, after the search, the beds are dots on the map too: a tap on a bed makes it the place of the night', go: WHERE },
    { text: 'Every day shows about when you arrive: your start (08:00, you can change it in the window) plus the riding time at your pace plus the stops', go: WHERE },
  ],
  test: [
    'Open a trip of two or more days with a route, tab «Plan». Tap the map under «Route» and then the dark dot N1.',
    'The window «Plan the stages» opens at day 1. Under «Every day starts at» set 07:00: the arrival times of all days move by an hour.',
    'Tap «Search beds at the end of each day»: light dots with a B appear on the map. Tap one: it is marked and becomes the place of the night.',
  ],
  since: [],
  de: {
    'The big map and the window «Plan the stages» are windows on the trip page, which the picture tool does not open.': 'Die grosse Karte und das Fenster «Etappen planen» sind Fenster der Tourseite, die das Bildwerkzeug nicht öffnet.',
    'Nights and beds on the map, arrival per day': 'Nächte und Betten auf der Karte, Ankunft pro Tag',
    'On the big map of a tour the nights are dots you can tap, and the stage planner says when each day ends.': 'Auf der grossen Karte einer Tour sind die Nächte Punkte zum Antippen, und die Etappenplanung sagt, wann jeder Tag endet.',
    'On the big map the nights are dark dots N1, N2 …; a tap opens «Plan the stages» at that day': 'Auf der grossen Karte sind die Nächte dunkle Punkte N1, N2 …; ein Tipp öffnet «Etappen planen» bei diesem Tag.',
    'In «Plan the stages» the nights and, after the search, the beds are dots on the map too: a tap on a bed makes it the place of the night': 'In «Etappen planen» sind die Nächte und nach der Suche auch die Betten Punkte auf der Karte: Ein Tipp auf ein Bett macht es zum Ort der Nacht.',
    'Every day shows about when you arrive: your start (08:00, you can change it in the window) plus the riding time at your pace plus the stops': 'Jeder Tag zeigt, wann du etwa ankommst: dein Start (08:00, im Fenster änderbar) plus die Fahrzeit in deinem Tempo plus die Pausen.',
    'On a trip of several days: tab «Plan», card «Route»: the big map and «Plan the stages».': 'Auf einer Tour mit mehreren Tagen: Reiter «Planen», Karte «Strecke»: die grosse Karte und «Etappen planen».',
    'Open a trip of two or more days with a route, tab «Plan». Tap the map under «Route» and then the dark dot N1.': 'Öffne eine Tour mit zwei oder mehr Tagen und Strecke, Reiter «Planen». Tippe auf die Karte unter «Strecke» und dann auf den dunklen Punkt N1.',
    'The window «Plan the stages» opens at day 1. Under «Every day starts at» set 07:00: the arrival times of all days move by an hour.': 'Das Fenster «Etappen planen» öffnet sich bei Tag 1. Stelle unter «Start jeden Tag um» 07:00 ein: Die Ankunftszeiten aller Tage rücken um eine Stunde vor.',
    'Tap «Search beds at the end of each day»: light dots with a B appear on the map. Tap one: it is marked and becomes the place of the night.': 'Tippe auf «Betten am Ende jedes Tages suchen»: Helle Punkte mit einem B erscheinen auf der Karte. Tippe auf einen: Er ist markiert und wird zum Ort der Nacht.',
  },
};
