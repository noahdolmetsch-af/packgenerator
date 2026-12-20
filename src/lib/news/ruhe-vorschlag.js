// «Meditation merkt, wann Ruhe guttut» (Noah «1a 2a 3a 4b 5b» 19.12.2026), Schritt 1: die Karte «Für heute» nennt an einem Ruhe-Tag genau eine Übung
export default {
  title: 'Today knows when calm does you good',
  lead: 'After a short night, with a low HRV, a low battery, after a busy week or on the evening before a tour, the card «For today» names ONE exercise. At most twice a week.',
  points: [
    { text: 'The card «For today» says «Today: 3 minutes of calm» with one exercise, «Start now» and «Other exercise»', go: { href: '#/', where: 'Today, the card «For today» on a day with a short night or a low battery.' } },
    { text: '«Why?» shows the exercises for this reason with depth and pulse; from two sessions the one that did you most good comes first', go: { href: '#/', where: 'Today, «Why?» on the card «For today».' } },
    { text: 'Three short templates: Breathing 3, Body scan 10 and Walking outside 15; a walking meditation counts for the challenge «Outdoors»', go: { href: '#/flow/act/meditation', where: 'Meditation, the templates (after the first calm day).' } },
  ],
  test: [
    'On a morning after a short night open Today: «For today» says «Today: N minutes of calm» with one exercise.',
    'Tap «Other exercise», reload: the other exercise stays.',
  ],
  de: {
    'Today knows when calm does you good': 'Heute merkt, wann Ruhe guttut',
    'After a short night, with a low HRV, a low battery, after a busy week or on the evening before a tour, the card «For today» names ONE exercise. At most twice a week.':
      'Nach einer kurzen Nacht, mit tiefer HFV, tiefem Akku, nach einer aktiven Woche oder am Abend vor einer Tour nennt die Karte «Für heute» genau eine Übung. Höchstens zweimal pro Woche.',
    'The card «For today» says «Today: 3 minutes of calm» with one exercise, «Start now» and «Other exercise»':
      'Die Karte «Für heute» sagt «Heute: 3 Minuten Ruhe» mit einer Übung, «Jetzt starten» und «Andere Übung»',
    'Today, the card «For today» on a day with a short night or a low battery.': 'Heute, die Karte «Für heute» an einem Tag mit kurzer Nacht oder tiefem Akku.',
    '«Why?» shows the exercises for this reason with depth and pulse; from two sessions the one that did you most good comes first':
      '«Warum?» zeigt die Übungen für diesen Anlass mit Tiefe und Puls; ab zwei Sitzungen kommt die zuerst, die dir am besten getan hat',
    'Today, «Why?» on the card «For today».': 'Heute, «Warum?» auf der Karte «Für heute».',
    'Three short templates: Breathing 3, Body scan 10 and Walking outside 15; a walking meditation counts for the challenge «Outdoors»':
      'Drei kurze Vorlagen: Atem 3, Body Scan 10 und Gehmeditation draussen 15; eine Gehmeditation zählt für die Challenge «Draussen»',
    'Meditation, the templates (after the first calm day).': 'Meditation, die Vorlagen (nach dem ersten Ruhe-Tag).',
    'On a morning after a short night open Today: «For today» says «Today: N minutes of calm» with one exercise.':
      'Öffne Heute an einem Morgen nach einer kurzen Nacht: «Für heute» sagt «Heute: N Minuten Ruhe» mit einer Übung.',
    'Tap «Other exercise», reload: the other exercise stays.': 'Tippe «Andere Übung» und lade neu: die andere Übung bleibt.',
  },
};
