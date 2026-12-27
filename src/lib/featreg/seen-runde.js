// «Seen» Schritt 3 (Noah «4b» 23.12.2026, Thread «Seen-Challenge und Sammeln in der App»): unbekannte Seen in der Nähe und die Seen-Runde
export default {
  features: [
    { id: 'f.seenrunde', group: 'before', title: 'Lake round', text: 'Under the goal of the lakes: the lakes you have not reached yet, nearest to home first, and one round from home past two or three of them. The free bike router plans it once per tap; plan it as a trip or take the GPX for the Garmin.', href: '#/neuland?c=lakes', words: 'seen runde see unbekannt nähe weiher stausee zuhause runde für mich gpx garmin neuland nah', moment: 'planen' },
  ],
  howto: { 'f.seenrunde': ['Open Neuland and choose «Lakes».', 'Under the goal card read which lakes near home you have not reached.', 'Tap «Lake round», then «Plan as a trip» or «GPX for the Garmin».'] },
  handbook: {
    'f.seenrunde': {
      on: null,
      steps: ['Open Neuland and choose «Lakes».', 'Under the goal card read which lakes near home you have not reached.', 'Tap «Lake round», then «Plan as a trip» or «GPX for the Garmin».'],
      example: 'Example: «Lake round: Wichelsee, Sarnersee», about 45 km from home and back.',
    },
  },
  home: { 'f.seenrunde': '#/neuland?c=lakes' },
};
