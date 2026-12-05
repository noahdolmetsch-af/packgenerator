// «Touren öffnet schneller» (Noah 05.12.2026 «app schneller machen»; Thread «App doppelt so schnell machen»): die Liste der Aktivitäten auf Touren liest die Zusammenfassung statt der ganzen Tabelle
export default {
  title: 'Trips opens faster',
  lead: 'The list of your activities on Trips used to read every activity with all its curves, which made the phone stop for a moment. Now it reads only what the list shows. Nothing changes on screen.',
  points: [
    { text: 'Trips opens with a shorter stop, most on the phone', go: { href: '#/trips' } },
    { text: 'Your activities, kilometres, zones and route lines look the same as before', go: { href: '#/trips' } },
  ],
  small: [{ box: 'new', text: 'The curves of a ride still load on its own page' }],
  test: ['Open «Trips»: the list of activities shows the same rows, kilometres and zones as before, the small route lines are there.', 'Open one activity: its page still shows the height and heart-rate curves.'],
  since: [],
  de: {
    'Trips opens faster': 'Touren öffnet schneller',
    'The list of your activities on Trips used to read every activity with all its curves, which made the phone stop for a moment. Now it reads only what the list shows. Nothing changes on screen.': 'Die Liste deiner Aktivitäten auf Touren las jede Aktivität mit allen Kurven, und das Handy blieb einen Moment stehen. Jetzt liest sie nur, was die Liste zeigt. Auf dem Bildschirm ändert sich nichts.',
    'Trips opens with a shorter stop, most on the phone': 'Touren öffnet mit kürzerem Halt, am meisten am Handy',
    'Your activities, kilometres, zones and route lines look the same as before': 'Deine Aktivitäten, Kilometer, Zonen und Streckenlinien sehen aus wie vorher',
    'The curves of a ride still load on its own page': 'Die Kurven einer Fahrt laden weiter auf ihrer eigenen Seite',
    'Open «Trips»: the list of activities shows the same rows, kilometres and zones as before, the small route lines are there.': 'Öffne «Touren»: die Liste der Aktivitäten zeigt dieselben Zeilen, Kilometer und Zonen wie vorher, die kleinen Streckenlinien sind da.',
    'Open one activity: its page still shows the height and heart-rate curves.': 'Öffne eine Aktivität: ihre Seite zeigt weiter die Höhen- und Pulskurven.',
  },
};
