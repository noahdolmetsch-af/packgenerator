// «Gemeinden abhaken» (Noah 27.11.2026 «1a 2b 3a 4a 5a»): das Ziel «alle Gemeinden» vorn auf Neuland und eine Zeile auf Heute
export default {
  title: 'Goal: all municipalities',
  lead: 'Neuland starts with your goal: how many of the municipalities you have been to and where most is missing.',
  points: [
    { text: 'On Neuland the goal card is on top: the count, the share, what is new this year and the cantons with the most missing', go: { href: '#/neuland', steps: [{ sel: '[data-gemeinden-ziel]' }] } },
    { text: 'On Today one quiet line shows the count; a tap opens the goal', go: { href: '#/', steps: [{ sel: '[data-gemeinden-zeile]' }] } },
  ],
  small: [{ box: 'new', text: 'The line on Today can be switched off in the goal card' }],
  test: ['Open Neuland: the card «Goal: all municipalities» is on top.', 'Open Today: the line «Municipalities: … of …» is there once you opened Neuland; «Hide» takes it away, the checkbox in the goal card brings it back.'],
  since: ['f.gemeindenziel'],
  de: {
    'Goal: all municipalities': 'Ziel: alle Gemeinden',
    'Neuland starts with your goal: how many of the municipalities you have been to and where most is missing.': 'Neuland beginnt mit deinem Ziel: in wie vielen Gemeinden du warst und wo am meisten fehlt.',
    'On Neuland the goal card is on top: the count, the share, what is new this year and the cantons with the most missing': 'Auf Neuland steht die Ziel-Karte oben: die Zahl, der Anteil, was dieses Jahr neu ist und die Kantone, in denen am meisten fehlt',
    'On Today one quiet line shows the count; a tap opens the goal': 'Auf Heute zeigt eine ruhige Zeile die Zahl; ein Tipp öffnet das Ziel',
    'The line on Today can be switched off in the goal card': 'Die Zeile auf Heute lässt sich in der Ziel-Karte ausschalten',
    'Open Neuland: the card «Goal: all municipalities» is on top.': 'Neuland öffnen: oben steht die Karte «Ziel: alle Gemeinden».',
    'Open Today: the line «Municipalities: … of …» is there once you opened Neuland; «Hide» takes it away, the checkbox in the goal card brings it back.': 'Heute öffnen: die Zeile «Gemeinden: … von …» steht da, sobald du Neuland einmal geöffnet hast; «Ausblenden» nimmt sie weg, das Kästchen in der Ziel-Karte bringt sie zurück.',
  },
};
