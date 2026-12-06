// «Challenge Draussen: 60 Minuten» (Noah 06.12.2026 «60 minuten gilt»): the default goal and the example texts say 60
export default {
  title: 'The Outdoors challenge starts at 60 minutes',
  lead: 'A new Outdoors challenge starts with 60 minutes a day, and the examples say 60.',
  points: [
    { text: 'Starting a new Outdoors challenge offers 60 minutes a day (change it any time)', go: { href: '#/', steps: [{ sel: '[data-outdoor-card]' }], where: 'Today, the card Outdoors; without a running challenge «Start».' } },
  ],
  small: [{ box: 'new', text: 'A running challenge keeps the goal you set' }],
  test: [
    'On Today open the card Outdoors; without a running challenge it says «For example 60 minutes outdoors every day».',
    'Tap «Start»: the field «Minutes per day» says 60 and can be changed.',
  ],
  since: [],
  de: {
    'The Outdoors challenge starts at 60 minutes': 'Die Challenge Draussen startet mit 60 Minuten',
    'A new Outdoors challenge starts with 60 minutes a day, and the examples say 60.': 'Eine neue Challenge Draussen startet mit 60 Minuten pro Tag, und die Beispiele nennen 60.',
    'Starting a new Outdoors challenge offers 60 minutes a day (change it any time)': 'Beim Start einer neuen Challenge Draussen stehen 60 Minuten pro Tag da (jederzeit änderbar)',
    'Today, the card Outdoors; without a running challenge «Start».': 'Heute, die Karte Draussen; ohne laufende Challenge «Starten».',
    'A running challenge keeps the goal you set': 'Eine laufende Challenge behält das Ziel, das du gesetzt hast',
    'On Today open the card Outdoors; without a running challenge it says «For example 60 minutes outdoors every day».': 'Öffne auf Heute die Karte Draussen; ohne laufende Challenge steht dort «Zum Beispiel jeden Tag 60 Minuten draussen».',
    'Tap «Start»: the field «Minutes per day» says 60 and can be changed.': 'Tippe auf «Starten»: Das Feld «Minuten pro Tag» zeigt 60 und lässt sich ändern.',
  },
};
