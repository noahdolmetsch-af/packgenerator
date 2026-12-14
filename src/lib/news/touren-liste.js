// «Touren neu ordnen» (Noah «A» 14.12.2026): Umschalter auf Fahrten, gleiche Zahlenwörter
export default {
  title: 'Rides: one switch for debriefs, tour book and table',
  lead: 'Fahrten, the tour book and the table of past trips are one place with a switch on top.',
  points: [
    { text: 'On top of Rides a switch leads to the debriefs, the tour book and the table', go: { href: '#/debrief', where: 'Trips › Rides, top.' } },
    { text: 'The line under the title says the same words everywhere: «ridden in 12 months» and «without a debrief»', go: { href: '#/debrief/logbook', where: 'Rides › Tour book, under the title.' } },
  ],
  small: [{ box: 'new', text: 'The rows «Tour book» and «Past trips» at the end of Rides are gone; the switch replaces them' }],
  test: [
    'Open Trips › Rides: on top there is a switch «Debriefs · Tour book · Table».',
    'Tap «Tour book»: the list of all trips, the switch stays; tap «Table»: the table of past trips.',
  ],
  since: [],
  de: {
    'Rides: one switch for debriefs, tour book and table': 'Fahrten: ein Umschalter für Rückblicke, Tourenbuch und Tabelle',
    'Fahrten, the tour book and the table of past trips are one place with a switch on top.': 'Fahrten, das Tourenbuch und die Tabelle der vergangenen Touren sind ein Ort mit einem Umschalter oben.',
    'On top of Rides a switch leads to the debriefs, the tour book and the table': 'Oben auf Fahrten führt ein Umschalter zu den Rückblicken, zum Tourenbuch und zur Tabelle',
    'Trips › Rides, top.': 'Touren › Fahrten, oben.',
    'The line under the title says the same words everywhere: «ridden in 12 months» and «without a debrief»': 'Die Zeile unter dem Titel sagt überall dasselbe: «gefahren in 12 Monaten» und «ohne Rückblick»',
    'Rides › Tour book, under the title.': 'Fahrten › Tourenbuch, unter dem Titel.',
    'The rows «Tour book» and «Past trips» at the end of Rides are gone; the switch replaces them': 'Die Zeilen «Tourenbuch» und «Vergangene Touren» am Ende von Fahrten sind weg; der Umschalter ersetzt sie',
    'Open Trips › Rides: on top there is a switch «Debriefs · Tour book · Table».': 'Öffne Touren › Fahrten: Oben steht ein Umschalter «Rückblicke · Tourenbuch · Tabelle».',
    'Tap «Tour book»: the list of all trips, the switch stays; tap «Table»: the table of past trips.': 'Tippe auf «Tourenbuch»: die Liste aller Touren, der Umschalter bleibt; tippe auf «Tabelle»: die Tabelle der vergangenen Touren.',
  },
};
