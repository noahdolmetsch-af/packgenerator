// «Packliste mit Rennplanung» (Noah 10.12.2026 «3 … packliste»): the packing list of a race shows the lists of its planning
const WHERE = { href: '#/pack', where: 'On the packing list of a race: the line «From the race planning», next to the line about food. Only races with a list in the tab «Planning» have it.' };
export default {
  ohneBild: 'The line only shows on the packing list of a race that has lists in its planning, which the picture tool does not have.',
  title: 'Race planning on the packing list',
  lead: 'Bottles, mounts and hygiene from your race planning stand on the packing list of the race, ready to tick off.',
  points: [
    { text: 'The packing list of a race has a line «From the race planning»: tap it, and your bottles, mounts and hygiene things from the tab «Planning» show with their ticks; the tick is the same as in the planning, nothing is kept twice', go: WHERE },
  ],
  test: [
    'Open a race under Trips › Races, the tab «Planning», and add a bottle at «Bottles». Open the packing list of the race: the line «From the race planning» names «Bottles» and «0 of 1 ready».',
    'Tap the line and tick the bottle: the line says «1 of 1 ready». Open the tab «Planning» again: the bottle is ticked there too.',
  ],
  since: [],
  de: {
    'On the packing list of a race: the line «From the race planning», next to the line about food. Only races with a list in the tab «Planning» have it.': 'Auf der Packliste eines Rennens: die Zeile «Aus der Rennplanung», neben der Zeile zur Verpflegung. Nur Rennen mit einer Liste im Reiter «Planung» haben sie.',
    'The line only shows on the packing list of a race that has lists in its planning, which the picture tool does not have.': 'Die Zeile steht nur auf der Packliste eines Rennens, das Listen in seiner Planung hat; das hat das Bilder-Werkzeug nicht.',
    'Race planning on the packing list': 'Rennplanung auf der Packliste',
    'Bottles, mounts and hygiene from your race planning stand on the packing list of the race, ready to tick off.': 'Flaschen, Halterungen und Hygiene aus deiner Rennplanung stehen auf der Packliste des Rennens, bereit zum Abhaken.',
    'The packing list of a race has a line «From the race planning»: tap it, and your bottles, mounts and hygiene things from the tab «Planning» show with their ticks; the tick is the same as in the planning, nothing is kept twice': 'Die Packliste eines Rennens hat eine Zeile «Aus der Rennplanung»: Tippe darauf, und deine Flaschen, Halterungen und Hygiene-Dinge aus dem Reiter «Planung» erscheinen mit ihren Haken; der Haken ist derselbe wie in der Planung, nichts wird doppelt geführt',
    'Open a race under Trips › Races, the tab «Planning», and add a bottle at «Bottles». Open the packing list of the race: the line «From the race planning» names «Bottles» and «0 of 1 ready».': 'Öffne ein Rennen unter Touren › Rennen, den Reiter «Planung», und füge bei «Flaschen» eine Flasche hinzu. Öffne die Packliste des Rennens: Die Zeile «Aus der Rennplanung» nennt «Flaschen» und «0 von 1 bereit».',
    'Tap the line and tick the bottle: the line says «1 of 1 ready». Open the tab «Planning» again: the bottle is ticked there too.': 'Tippe auf die Zeile und hake die Flasche ab: Die Zeile sagt «1 von 1 bereit». Öffne den Reiter «Planung» nochmal: Die Flasche ist dort auch abgehakt.',
  },
};
