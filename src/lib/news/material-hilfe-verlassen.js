// Reparatur nach Material einfacher, Schritt 4 (Live-Test 21.12.2026): ein Link zu einer Ansicht von Material schloss die Hilfe nicht
export default {
  title: 'Links to Gear leave the helper',
  lead: 'A link to a view of Gear now shows that view, also while «Put gear in order» or «Record weights» is open.',
  points: [{ text: 'A link to Gear without the helper in its address (a view, the chip «All», a row on Today) closes the helper and shows the list', go: { href: '#/gear?tab=tidy', where: 'Gear › «…» › «Put gear in order», then the chip «All».' } }],
  small: [{ box: 'fixed', text: 'Before, the helper stayed open and the chosen view did not show' }],
  test: ['Open Bikes and gear › Gear › «…» › «Put gear in order».', 'Tap the chip «All» above the page: the list of all items shows again.'],
  since: [],
  de: {
    'Links to Gear leave the helper': 'Links zu Material verlassen die Hilfe',
    'A link to a view of Gear now shows that view, also while «Put gear in order» or «Record weights» is open.': 'Ein Link zu einer Ansicht von Material zeigt jetzt diese Ansicht, auch wenn «Material in Ordnung bringen» oder «Gewichte erfassen» offen ist.',
    'A link to Gear without the helper in its address (a view, the chip «All», a row on Today) closes the helper and shows the list': 'Ein Link zu Material ohne die Hilfe in der Adresse (eine Ansicht, der Chip «Alle», eine Zeile auf Heute) schliesst die Hilfe und zeigt die Liste',
    'Gear › «…» › «Put gear in order», then the chip «All».': 'Material › «…» › «Material in Ordnung bringen», dann der Chip «Alle».',
    'Before, the helper stayed open and the chosen view did not show': 'Vorher blieb die Hilfe offen und die gewählte Ansicht kam nicht',
    'Open Bikes and gear › Gear › «…» › «Put gear in order».': 'Öffne Velos und Material › Material › «…» › «Material in Ordnung bringen».',
    'Tap the chip «All» above the page: the list of all items shows again.': 'Tippe oben den Chip «Alle»: Die Liste aller Teile ist wieder da.',
  },
};
