// «Widersprüche-Jagd» Runde 7 (Noah «a» 29.12.2026): die Seite «Pässe» zeigt die Pässe von Neuland
export default {
  title: 'Passes: one list, one number',
  lead: 'The page «Passes» now shows the passes of New ground, so Passes, New ground, Today and the wall of collections say the same number.',
  points: [
    {
      text: 'The page «Passes» shows every pass the app finds on your rides (up to 600 m from the top), and a pass the line only passed near waits for your «Yes, I was there»',
      go: { href: '#/debrief/paesse' },
    },
    {
      text: 'Your passes collected by hand so far moved over to New ground, with their day; own passes keep their height',
      go: { href: '#/neuland?c=passes' },
    },
    {
      text: 'The collection wall and the adventure album show the same passes',
      go: { href: '#/debrief/sammlung' },
    },
  ],
  test: [
    'Open Trips › Look back › Passes: the number next to «Your passes» is the same as «Alpine passes» on New ground.',
    'Open New ground › Alpine passes: the passes you collected before are ticked with their day.',
  ],
  since: [],
  de: {
    'Passes: one list, one number': 'Pässe: eine Liste, eine Zahl',
    'The page «Passes» now shows the passes of New ground, so Passes, New ground, Today and the wall of collections say the same number.': 'Die Seite «Pässe» zeigt jetzt die Pässe von Neuland, darum sagen Pässe, Neuland, Heute und die Sammel-Wand dieselbe Zahl.',
    'The page «Passes» shows every pass the app finds on your rides (up to 600 m from the top), and a pass the line only passed near waits for your «Yes, I was there»': 'Die Seite «Pässe» zeigt jeden Pass, den die App auf deinen Fahrten findet (bis 600 m von der Passhöhe), und ein Pass, an dem die Linie nur nahe vorbeiging, wartet auf dein «Ja, ich war dort»',
    'Your passes collected by hand so far moved over to New ground, with their day; own passes keep their height': 'Deine bisher von Hand gesammelten Pässe sind nach Neuland übernommen, mit ihrem Tag; eigene Pässe behalten ihre Höhe',
    'The collection wall and the adventure album show the same passes': 'Die Sammel-Wand und das Abenteuer-Album zeigen dieselben Pässe',
    'Open Trips › Look back › Passes: the number next to «Your passes» is the same as «Alpine passes» on New ground.': 'Öffne Touren › Fahrten › Pässe: Die Zahl bei «Deine Pässe» ist dieselbe wie bei «Alpenpässe» in Neuland.',
    'Open New ground › Alpine passes: the passes you collected before are ticked with their day.': 'Öffne Neuland › Alpenpässe: Die Pässe, die du vorher gesammelt hast, sind mit ihrem Tag angekreuzt.',
  },
};
