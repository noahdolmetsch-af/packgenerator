// «Was bewirkt dieser Haken?» (Noah «2c» 21.12.2026, Klicktest Auswerten live): Karte auf jeder Sportart-Seite und Gruppe unter «Gut tut»
export default {
  features: [
    { id: 'f.hakenwirkung', group: 'data', title: 'What a tick does', text: 'What the next morning looks like after a day with a tick of a sport, against the days without: sleep, HRV, resting pulse and the energy you felt, with the number of mornings and the middle half of the values. Only an observation, never a cause.', href: '#/me/wohl?offen=haken', moment: 'app', words: 'haken wirkung schlaf hfv ruhepuls energie nach sport gym yoga sauna kaltwasser stretching spaziergang morgen danach after tick effect' },
  ],
  howto: { 'f.hakenwirkung': ['Open Analysis, then the page of a sport (Sports year, tap a sport), or Good for you.', 'Read the card «What a tick of this sport goes with», or open the group «What a tick does».', 'Look at the number of mornings behind each line: a line with too few days does not show.'] },
  handbook: {
    'f.hakenwirkung': {
      on: null,
      steps: ['Open Analysis, then the page of a sport (Sports year, tap a sport), or Good for you.', 'Read the card «What a tick of this sport goes with», or open the group «What a tick does».', 'Look at the number of mornings behind each line: a line with too few days does not show.'],
      example: 'Example: «Sleep of the night after: 7.4 h against 7.1 h without a tick, 38 against 214 mornings.»',
    },
  },
  home: { 'f.hakenwirkung': '#/me/wohl?offen=haken' },
};
