// «Was war dabei» (Noah 18.12.2026 «1b 2a 3a 4a», Thread «Material per Foto erfassen»): Seite je Tour + Zeile im Teil-Fenster
export default {
  features: [
    { id: 'f.waswardabei', group: 'after', title: 'What was along', text: 'The page of one trip with all the gear that was along, by bag, with the small photo of each item (an item without a photo shows its name on a tile). Marks what you did not use. Open it from the debrief («Packing list, as packed») or from an item: its row «Along on trips» lists every trip the item was on. A trip without a kept list shows today\'s gear and says so.', href: '#/trips', words: 'was war dabei dabei packliste inhalt tour material foto teil welche touren mit', moment: 'app' },
  ],
  howto: { 'f.waswardabei': ['Open a saved debrief and tap «What was along» at «Packing list, as packed».', 'Look at the tiles by bag; a tile with a photo shows the item as it was.', 'Tap a tile to open the item in Gear.'] },
  handbook: {
    'f.waswardabei': {
      on: 'Needs a saved debrief for the photos and the «not used» marks; an older trip shows today\'s gear.',
      steps: ['Open a saved debrief and tap «What was along» at «Packing list, as packed».', 'Look at the tiles by bag; a tile with a photo shows the item as it was.', 'Tap a tile to open the item in Gear.'],
      example: 'Example: for the trip to the pass you see the rain jacket with its photo and «not used» on it.',
    },
  },
  home: { 'f.waswardabei': '#/trips' },
  gaps: { 'f.waswardabei': 'spot' }, // lives on a trip's own page, reached from the debrief and from an item
};
