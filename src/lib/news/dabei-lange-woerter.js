// «Was war dabei: lange Wörter» (Gesamttest mit Backup vom 23.12.2026, Reparatur ohne Frage)
export default {
  title: 'What was along: long names fit',
  lead: 'On the page «What was along» a long name like «Reissverschlusstaschen» no longer pushes the page sideways or covers the tile next to it.',
  points: [
    { text: 'A tile with a long name breaks it at a syllable and stays in its column; the page does not scroll sideways on the phone', go: { href: '#/debrief', where: 'Debrief › open a trip › «What was along» at «Packing list, as packed»: look at the tiles with long names.' } },
  ],
  test: [
    'On the phone open a trip with a long item name (for example «Kurze Hose (Reissverschlusstaschen)») and its page «What was along»: every tile stays in its own column, nothing covers the next tile and the page does not move sideways.',
    'On the computer open the same page: the tiles sit in several columns, the long name breaks at a syllable and nothing is cut off.',
  ],
  since: [],
  de: {
    'What was along: long names fit': 'Was war dabei: lange Namen passen',
    'On the page «What was along» a long name like «Reissverschlusstaschen» no longer pushes the page sideways or covers the tile next to it.': 'Auf der Seite «Was war dabei» schiebt ein langer Name wie «Reissverschlusstaschen» die Seite nicht mehr zur Seite und deckt die Nachbarkachel nicht mehr zu.',
    'A tile with a long name breaks it at a syllable and stays in its column; the page does not scroll sideways on the phone': 'Eine Kachel mit langem Namen trennt ihn an einer Silbe und bleibt in ihrer Spalte; die Seite wackelt am Handy nicht mehr zur Seite',
    'Debrief › open a trip › «What was along» at «Packing list, as packed»: look at the tiles with long names.': 'Rückblick › eine Tour öffnen › «Was war dabei» bei «Packliste, wie gepackt»: die Kacheln mit langen Namen ansehen.',
    'On the phone open a trip with a long item name (for example «Kurze Hose (Reissverschlusstaschen)») and its page «What was along»: every tile stays in its own column, nothing covers the next tile and the page does not move sideways.': 'Am Handy eine Tour mit einem langen Teilenamen öffnen (zum Beispiel «Kurze Hose (Reissverschlusstaschen)») und ihre Seite «Was war dabei»: jede Kachel bleibt in ihrer Spalte, nichts deckt die nächste zu, und die Seite wackelt nicht zur Seite.',
    'On the computer open the same page: the tiles sit in several columns, the long name breaks at a syllable and nothing is cut off.': 'Am Computer dieselbe Seite öffnen: die Kacheln stehen in mehreren Spalten, der lange Name wird an einer Silbe getrennt und nichts ist abgeschnitten.',
  },
};
