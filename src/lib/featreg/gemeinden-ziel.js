// «Gemeinden abhaken» Paket 1 (Noah 27.11.2026 «1a 2b 3a 4a 5a»): das Ziel «alle Gemeinden» auf Neuland und die Zeile auf Heute
export default {
  features: [
    { id: 'f.gemeindenziel', group: 'after', title: 'Goal: all municipalities', text: 'The goal of Neuland in one card at the top: how many municipalities you have been to, the share, what is new this year and which cantons still have the most open; on Today one quiet line shows the count.', href: '#/neuland', words: 'gemeinden ziel alle abhaken noch nicht fehlen kantone fortschritt prozent neuland', moment: 'zurueck' },
  ],
  howto: { 'f.gemeindenziel': ['Open Neuland: the card «Goal: all municipalities» is the first card.', 'Read how many municipalities you have been to and where most is missing.', 'Switch the line on Today on or off with the checkbox in the card.'] },
  handbook: {
    'f.gemeindenziel': {
      on: null,
      steps: ['Open Neuland: the card «Goal: all municipalities» is the first card.', 'Read how many municipalities you have been to and where most is missing.', 'Switch the line on Today on or off with the checkbox in the card.'],
      example: 'Example: «849 of 2134», 131 new this year, most missing in Vaud and Bern.',
    },
  },
  home: { 'f.gemeindenziel': '#/neuland' },
};
