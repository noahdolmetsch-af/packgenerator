// «Material: fünf Fehler aus dem Klicktest» (Noah «reparatur bauen» 18.12.2026)
export default {
  title: 'Material: five faults from the click test repaired',
  lead: 'A thing now opens at its top, the bar for selecting no longer covers the side bar, and the menu of a row can change and copy.',
  points: [
    { text: 'Tap a thing in Gear: its window starts at the name, not scrolled down', go: { href: '#/gear', where: 'Open Gear and tap any thing: the window shows the name and the weight at the top.' } },
    { text: '••• on a row: Change, Copy, Assign … in the order of the other menus', go: { href: '#/gear', where: 'Open Gear and tap any thing: the window shows the name and the weight at the top.' } },
  ],
  small: [
    { box: 'fixed', text: 'Select on a computer: the bar at the bottom stays next to the side bar', go: { href: '#/gear', where: 'Open Gear and tap any thing: the window shows the name and the weight at the top.' } },
    { box: 'fixed', text: 'A thing saved from a photo says «under No category» like everywhere else', go: null },
  ],
  test: ['Open Gear and tap any thing: the window shows the name and the weight at the top.', 'Tap ••• on a row: «Change» and «Copy» are the first two lines. «Copy» opens a new thing with the same values; nothing is made until «Save».', 'On a computer tap «Select»: the bar at the bottom starts right of the side bar.'],
  since: [],
  de: {
    'Material: five faults from the click test repaired': 'Material: fünf Fehler aus dem Klicktest repariert',
    'A thing now opens at its top, the bar for selecting no longer covers the side bar, and the menu of a row can change and copy.': 'Ein Teil öffnet jetzt oben, die Leiste zum Auswählen überdeckt die Seitenleiste nicht mehr, und das Menü einer Zeile kann ändern und kopieren.',
    'Tap a thing in Gear: its window starts at the name, not scrolled down': 'Tippe in Material ein Teil an: Das Fenster beginnt beim Namen, nicht nach unten gescrollt',
    '••• on a row: Change, Copy, Assign … in the order of the other menus': '••• an einer Zeile: Ändern, Kopieren, Zuordnen … in der Reihenfolge der anderen Menüs',
    'Select on a computer: the bar at the bottom stays next to the side bar': 'Auswählen am Computer: Die Leiste unten bleibt neben der Seitenleiste',
    'A thing saved from a photo says «under No category» like everywhere else': 'Ein Teil, das mit Foto gespeichert wird, sagt «unter Ohne Kategorie» wie überall',
    'Open Gear and tap any thing: the window shows the name and the weight at the top.': 'Öffne Material und tippe ein Teil an: Das Fenster zeigt oben den Namen und das Gewicht.',
    'Tap ••• on a row: «Change» and «Copy» are the first two lines. «Copy» opens a new thing with the same values; nothing is made until «Save».': 'Tippe ••• an einer Zeile: «Ändern» und «Kopieren» sind die ersten zwei Zeilen. «Kopieren» öffnet ein neues Teil mit denselben Werten; erst «Speichern» legt es an.',
    'On a computer tap «Select»: the bar at the bottom starts right of the side bar.': 'Tippe am Computer «Auswählen»: Die Leiste unten beginnt rechts von der Seitenleiste.',
  },
};
