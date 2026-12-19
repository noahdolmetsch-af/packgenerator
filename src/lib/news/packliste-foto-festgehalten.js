// «Teil per Foto» Paket 2 (Noah 17.12.2026 «4a», geschriebenes Ja 18.12.2026)
export default {
  title: 'The packing list keeps the photos',
  lead: 'When you save a debrief, the list «Packing list, as packed» now keeps a tiny photo of each item next to its name. So you still see what was with you, even if you change or delete the item later.',
  points: [
    { text: 'In the debrief, «Packing list, as packed» shows a small photo before each item that has one', go: { href: '#/debrief' } },
    { text: 'The photo stays as it was on that trip, even when you change the item or its photo later', go: { href: '#/debrief' } },
    { text: 'Debriefs saved before show the item\'s photo of today', go: { href: '#/debrief' } },
  ],
  test: [
    'Give an item in Gear a photo (with «With photo»), pack it on a trip and save the debrief.',
    'Open the debrief, group «Luggage and bike», open a bag in «Packing list, as packed»: the small photo stands before the name.',
  ],
  since: [],
  de: {
    'The packing list keeps the photos': 'Die Packliste behält die Fotos',
    'When you save a debrief, the list «Packing list, as packed» now keeps a tiny photo of each item next to its name. So you still see what was with you, even if you change or delete the item later.': 'Wenn du einen Rückblick speicherst, hält die Liste «Packliste, wie gepackt» jetzt zu jedem Teil ein winziges Foto fest. So siehst du auch später, was dabei war, selbst wenn du das Teil änderst oder löschst.',
    'In the debrief, «Packing list, as packed» shows a small photo before each item that has one': 'Im Rückblick zeigt «Packliste, wie gepackt» vor jedem Teil mit Foto ein kleines Foto',
    'The photo stays as it was on that trip, even when you change the item or its photo later': 'Das Foto bleibt so, wie es auf dieser Tour war, auch wenn du das Teil oder sein Foto später änderst',
    'Debriefs saved before show the item\'s photo of today': 'Früher gespeicherte Rückblicke zeigen das Foto des Teils von heute',
    'Give an item in Gear a photo (with «With photo»), pack it on a trip and save the debrief.': 'Gib einem Teil in Material ein Foto (mit «Mit Foto»), pack es auf eine Tour und speichere den Rückblick.',
    'Open the debrief, group «Luggage and bike», open a bag in «Packing list, as packed»: the small photo stands before the name.': 'Öffne den Rückblick, Gruppe «Gepäck und Velo», öffne eine Tasche in «Packliste, wie gepackt»: Das kleine Foto steht vor dem Namen.',
  },
};
