// Reparatur Nachtlauf 20.12.2026 (gesamttest pages: gear, gear-wishlist, gear-item, 390 und 320 px): ein geschlossenes Menü in Material nimmt keinen Platz mehr ein
export default {
  title: 'Gear: a closed menu takes no room',
  lead: 'Nothing changes on screen; the closed menu «View» in Gear no longer lies invisibly beside the phone screen.',
  points: [{ text: 'Gear on the phone: «View» opens as before, closed it takes no room at all', go: { href: '#/gear' } }],
  test: [
    'Open Gear on the phone and tap «View»: the list of views and «Sort and filter» open under the search, inside the screen.',
    'Tap «View» again: the menu closes, the page does not move sideways.',
  ],
  since: [],
  de: {
    'Gear: a closed menu takes no room': 'Material: Ein geschlossenes Menü nimmt keinen Platz ein',
    'Nothing changes on screen; the closed menu «View» in Gear no longer lies invisibly beside the phone screen.':
      'Am Bild ändert sich nichts; das geschlossene Menü «Ansicht» in Material liegt nicht mehr unsichtbar neben dem Handy-Bildschirm.',
    'Gear on the phone: «View» opens as before, closed it takes no room at all': 'Material am Handy: «Ansicht» öffnet wie bisher, geschlossen nimmt es keinen Platz ein',
    'Open Gear on the phone and tap «View»: the list of views and «Sort and filter» open under the search, inside the screen.':
      'Öffne Material am Handy und tippe «Ansicht»: Die Ansichten und «Sortieren und filtern» öffnen unter der Suche, ganz im Bild.',
    'Tap «View» again: the menu closes, the page does not move sideways.': 'Tippe nochmals «Ansicht»: Das Menü schliesst, die Seite verrutscht nicht seitlich.',
  },
};
