// «Neue Kleider direkt eintragen» (Noah 18.12.2026): the wardrobe gets its own button for a new piece
export default {
  title: 'Add new clothes right in the wardrobe',
  lead: 'The wardrobe has its own button «Add item»: a new piece starts there, you do not have to go to Material first.',
  points: [{ text: 'At the top of the wardrobe, beside «What do I wear today?», the button «Add item» opens the window for a new piece; a layer you tapped at the figure is already set', go: { href: '#/wardrobe', steps: [{ sel: '[data-wardrobe-add]' }] } }],
  test: ['Open Material › Clothing; at the top beside «What do I wear today?» tap «Add item».', 'Type a name and tap «Save»: the note says where the piece waits («To sort»).', 'Tap a layer at the figure first and tap «Add item» again: the layer is already chosen.'],
  de: {
    'Add new clothes right in the wardrobe': 'Neue Kleider gleich im Kleiderschrank eintragen',
    'The wardrobe has its own button «Add item»: a new piece starts there, you do not have to go to Material first.': 'Der Kleiderschrank hat einen eigenen Knopf «Neues Teil»: Ein neues Teil beginnst du dort, du musst nicht zuerst nach Material.',
    'At the top of the wardrobe, beside «What do I wear today?», the button «Add item» opens the window for a new piece; a layer you tapped at the figure is already set': 'Oben im Kleiderschrank öffnet neben «Was ziehe ich heute an?» der Knopf «Neues Teil» das Fenster für ein neues Teil; eine Schicht, die du an der Figur angetippt hast, ist schon gewählt',
    'Open Material › Clothing; at the top beside «What do I wear today?» tap «Add item».': 'Öffne Velos und Material › Kleider; oben neben «Was ziehe ich heute an?» tippst du auf «Neues Teil».',
    'Type a name and tap «Save»: the note says where the piece waits («To sort»).': 'Tippe einen Namen und tippe auf «Speichern»: Die Meldung sagt, wo das Teil wartet («Noch einordnen»).',
    'Tap a layer at the figure first and tap «Add item» again: the layer is already chosen.': 'Tippe zuerst an der Figur auf eine Schicht und dann wieder auf «Neues Teil»: Die Schicht ist schon gewählt.',
  },
};
