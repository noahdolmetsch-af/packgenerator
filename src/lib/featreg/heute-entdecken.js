// «Heute entdecken» (Noah 23.11.2026 «1a 2b 3a 4a 5a», thread «Versteckte Inhalte auffindbar machen»)
export default {
  features: [
    { id: 'f.heuteentdecken', group: 'data', title: 'Never tried|ideas', text: 'One function a day that you never opened, as a tile under the chips on Today, always with its «Why». «Another one» shows the next one at once. «More ideas» holds the rest: a star that is almost there, the debrief of the tour you just came back from, what the app learned from your debriefs and what is new. «Later» and «Not for me» come with Undo, and a switch takes the tile away.', href: '#/', words: 'heute entdecken noch nie probiert andere idee vorschlag entdecken unbekannt nie geöffnet warum mehr ideen später nicht für mich stern tourenvorschläge neu', moment: 'app' },
  ],
  howto: { 'f.heuteentdecken': ['Open Today and look under the chips: the tile «Never tried».', 'Tap «Look at it» to go there, «Another one» for the next function, or «More ideas» for more.', 'Tap «Later» or «Not for me» if it is not for you; a switch takes the tile away.'] },
  handbook: {
    'f.heuteentdecken': {
      on: null,
      steps: ['Open Today: under the chips the tile «Never tried» says one function you never opened, and why.', 'Tap «Look at it» to go there, «Another one» for the next function, or «More ideas» for more ideas.', 'Tap × (back tomorrow) or «Not for me» (never again); both come with Undo.'],
      example: 'Example: «Tour suggestions · You keep 3 dreams but never opened the tour suggestions.»',
    },
  },
  home: { 'f.heuteentdecken': '#/' },
};
