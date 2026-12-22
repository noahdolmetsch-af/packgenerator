// «Mein Fortschritt» (Noah «1a» 21.12.2026, Klicktest Auswerten live): ein Reiter in Auswerten › Verlauf mit acht Zeilen «jetzt gegen früher»
export default {
  features: [
    { id: 'f.fortschritt', group: 'data', title: 'My progress', text: 'One page for what changed in your training and your body: hours and metres against the same days last year, watt per heartbeat on calm rides, the pace of calm runs, the easy part of your pulse time, resting pulse, HRV and VO₂max. Each line says now against before, one word for the direction and how many units or days stand behind it. A line with too little data stays away.', href: '#/auswerten/fortschritt', words: 'fortschritt besser schneller stärker fitter verlauf vergleich vorjahr watt herzschlag tempo ruhepuls hfv vo2max training progress better faster fitter compare last year', moment: 'app' },
  ],
  howto: { 'f.fortschritt': ['Open Analysis, tap the tab «Course» and then the chip «Progress».', 'Read a line: the number now, the number before, and the word for the direction.', 'Tap the link under a line to see the numbers behind it.'] },
  handbook: {
    'f.fortschritt': {
      on: null,
      steps: ['Open Analysis, tap the tab «Course» and then the chip «Progress».', 'Read a line: the number now, the number before, and the word for the direction.', 'Tap the link under a line to see the numbers behind it.'],
      example: 'Example: «Pace of calm runs: 5:38 min/km against 5:52 in the half year before: faster. 34 against 26 runs.»',
    },
  },
  home: { 'f.fortschritt': '#/auswerten/fortschritt' },
};
