// «La Gloria live durchgeklickt» (Noah 31.12.2026 «1b 2c 3a»): Paket 4, Ziel und Plan, Tempo-Zahlen, Gewichte erklärt.
export default {
  title: 'Goal and plan side by side, speed numbers to tap',
  lead: 'A race says its goal in days and the days its plan needs, the speed has your own numbers to tap, and the weights say what is in them.',
  points: [
    {
      text: 'The tour page of a race says «Goal: 2 days» and next to it «Plan needs 4» when the time plan needs other days',
      go: { href: '#/race' },
    },
    {
      text: 'Speed on the flat: your light rides, your loaded rides and the standard as chips under the field, one tap puts the number in',
      go: { href: '#/race' },
    },
    {
      text: 'Rig comparison and the weight along the route say what is in their number (bike, packed things, food and water)',
      go: { href: '#/race' },
    },
  ],
  small: [],
  test: [
    'Open the tour page of a race whose plan needs more days than the goal (Plan races in detail): next to «Goal: 2 days» stands «Plan needs 4»; a tap opens the Strategy.',
    'Open a race › Strategy › The assumptions: under «Speed on the flat» tap «25 · standard»: the field says 25 and the chip is marked.',
  ],
  since: [],
  de: {
    'Goal and plan side by side, speed numbers to tap': 'Ziel und Plan nebeneinander, Tempo-Zahlen zum Antippen',
    'A race says its goal in days and the days its plan needs, the speed has your own numbers to tap, and the weights say what is in them.': 'Ein Rennen nennt sein Ziel in Tagen und die Tage, die der Plan braucht, das Tempo hat deine eigenen Zahlen zum Antippen, und die Gewichte sagen, was in ihnen steckt.',
    'The tour page of a race says «Goal: 2 days» and next to it «Plan needs 4» when the time plan needs other days': 'Die Tour-Seite eines Rennens sagt «Ziel: 2 Tage» und daneben «Plan braucht 4», wenn der Zeitplan andere Tage braucht',
    'Speed on the flat: your light rides, your loaded rides and the standard as chips under the field, one tap puts the number in': 'Tempo im Flachen: deine leeren Fahrten, deine beladenen Fahrten und der Standard als Chips unter dem Feld, ein Tipp trägt die Zahl ein',
    'Rig comparison and the weight along the route say what is in their number (bike, packed things, food and water)': 'Rig-Vergleich und Gewicht entlang der Route sagen, was in ihrer Zahl steckt (Velo, gepackte Dinge, Essen und Wasser)',
    'Open the tour page of a race whose plan needs more days than the goal (Plan races in detail): next to «Goal: 2 days» stands «Plan needs 4»; a tap opens the Strategy.': 'Die Tour-Seite eines Rennens öffnen, dessen Plan mehr Tage braucht als das Ziel (Rennen detailliert planen): Neben «Ziel: 2 Tage» steht «Plan braucht 4»; ein Tipp öffnet die Strategie.',
    'Open a race › Strategy › The assumptions: under «Speed on the flat» tap «25 · standard»: the field says 25 and the chip is marked.': 'Ein Rennen › Strategie › Die Annahmen öffnen: unter «Tempo im Flachen» «25 · Standard» antippen: Das Feld zeigt 25 und der Chip ist markiert.',
  },
};
