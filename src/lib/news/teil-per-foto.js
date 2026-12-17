// «Teil per Foto» (Noah 17.12.2026 «1a 2b 3a 4a 5a»)
const WHERE = { href: '#/gear', where: 'In Gear: the button «With photo» next to «+ Item».' };
export default {
  title: 'Add an item with a photo',
  lead: 'Take one photo of an item. The app reads the bar code and the printing on your phone and suggests brand, model and category. Nothing leaves your phone.',
  points: [
    { text: 'In Gear, «With photo» starts a new item with a photo; you only have to type the name', go: WHERE },
    { text: 'The photo shows small before the name in Gear and while packing', go: { href: '#/gear', where: 'In Gear and on the packing list: items with a photo show it before the name.' } },
    { text: 'New field «Item number» on every item', go: null },
  ],
  test: [
    'Open Gear, tap «With photo», take a photo of an item (or choose one) and type a name. Tap «Save».',
    'Open the packing list of a trip with that item: the small photo stands before the name.',
  ],
  since: [],
  de: {
    'In Gear: the button «With photo» next to «+ Item».': 'In Material: der Knopf «Mit Foto» neben «+ Teil».',
    'In Gear and on the packing list: items with a photo show it before the name.': 'In Material und auf der Packliste: Teile mit Foto zeigen es vor dem Namen.',
    'Add an item with a photo': 'Teil mit Foto erfassen',
    'Take one photo of an item. The app reads the bar code and the printing on your phone and suggests brand, model and category. Nothing leaves your phone.': 'Mach ein Foto von einem Teil. Die App liest Strichcode und Aufdruck auf deinem Handy und schlägt Marke, Modell und Kategorie vor. Nichts verlässt dein Handy.',
    'In Gear, «With photo» starts a new item with a photo; you only have to type the name': 'In Material startet «Mit Foto» ein neues Teil mit Foto; du musst nur den Namen tippen',
    'The photo shows small before the name in Gear and while packing': 'Das Foto steht klein vor dem Namen in Material und beim Packen',
    'New field «Item number» on every item': 'Neues Feld «Artikelnummer» bei jedem Teil',
    'Open Gear, tap «With photo», take a photo of an item (or choose one) and type a name. Tap «Save».': 'Öffne Material, tippe «Mit Foto», mach ein Foto von einem Teil (oder wähle eins) und tippe einen Namen. Tippe «Speichern».',
    'Open the packing list of a trip with that item: the small photo stands before the name.': 'Öffne die Packliste einer Tour mit diesem Teil: Das kleine Foto steht vor dem Namen.',
  },
};
