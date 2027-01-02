// «Notizen: aufräumen, wiederfinden, fürs nächste Mal» (Noah «Welche ideen: alle drei» 01.01.2027, Impeccable Notizen, Pakete 2 bis 4 der Nachrunde; ein PR, Bündeln Noah «a» 01.01.2027)
export default {
  title: 'Notes: tidy up, find again, keep for next time',
  lead: 'Old notes get a topic suggestion, the chips work together, and a note can come back when you pack or care for a bike.',
  points: [
    { text: 'Notes › More › «Tidy up notes» suggests a topic for every note without one, with the reason; nothing is written before «Apply», and «Undo» takes it back', go: { href: '#/notes?cleanup=1', where: 'Notes › More › Tidy up notes; the line shows from three notes without a topic.' } },
    { text: 'The chips in Notes work together (topic, what a note holds, «This week» or «This month»), and «Keep this search» keeps a setting under a name', go: { href: '#/notes', where: 'Notes, the chips above the list (on the computer in the right column).' } },
    { text: '«Keep for next time» in a note brings it back as a quiet card when you pack a similar tour and in the care of its bike', go: { href: '#/notes', where: 'Notes › open a note › «For next time»; the card shows in the packing list of a tour and in Velos › Care of a bike.' } },
  ],
  test: [
    'Open Notes › More › «Tidy up notes», change one topic and tap «Apply»: the notes move to their topics; «Undo» takes it back.',
    'In Notes tap a topic, then «Photo», then «This month»: the list shrinks with each chip and every number says what is left. Tap «Keep this search» and name it: a chip appears.',
    'Open a note, tap «Keep for next time» and choose a bike; open the care of that bike: the card «For next time» shows the note, and «Done for now» takes it off.',
  ],
  since: ['f.notecleanup', 'f.notefind', 'f.notenext'],
  ohneBild: 'The new window, chips and card are shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'Notes: tidy up, find again, keep for next time': 'Notizen: aufräumen, wiederfinden, fürs nächste Mal',
    'Old notes get a topic suggestion, the chips work together, and a note can come back when you pack or care for a bike.': 'Alte Notizen bekommen einen Themenvorschlag, die Chips wirken zusammen, und eine Notiz kann beim Packen oder bei der Pflege eines Velos zurückkommen.',
    'Notes › More › «Tidy up notes» suggests a topic for every note without one, with the reason; nothing is written before «Apply», and «Undo» takes it back': 'Notizen › Mehr › «Notizen aufräumen» schlägt für jede Notiz ohne Thema eines vor, mit dem Grund; vor «Übernehmen» wird nichts geschrieben, und «Rückgängig» nimmt es zurück',
    'Notes › More › Tidy up notes; the line shows from three notes without a topic.': 'Notizen › Mehr › Notizen aufräumen; die Zeile erscheint ab drei Notizen ohne Thema.',
    'The chips in Notes work together (topic, what a note holds, «This week» or «This month»), and «Keep this search» keeps a setting under a name': 'Die Chips in Notizen wirken zusammen (Thema, was eine Notiz enthält, «Diese Woche» oder «Dieser Monat»), und «Diese Suche merken» behält eine Einstellung unter einem Namen',
    'Notes, the chips above the list (on the computer in the right column).': 'Notizen, die Chips über der Liste (am Computer in der rechten Spalte).',
    '«Keep for next time» in a note brings it back as a quiet card when you pack a similar tour and in the care of its bike': '«Für nächstes Mal merken» in einer Notiz bringt sie als ruhige Karte zurück, wenn du eine ähnliche Tour packst und in der Pflege ihres Velos',
    'Notes › open a note › «For next time»; the card shows in the packing list of a tour and in Velos › Care of a bike.': 'Notizen › eine Notiz öffnen › «Fürs nächste Mal»; die Karte erscheint in der Packliste einer Tour und in Velos › Pflege eines Velos.',
    'Open Notes › More › «Tidy up notes», change one topic and tap «Apply»: the notes move to their topics; «Undo» takes it back.': 'Öffne Notizen › Mehr › «Notizen aufräumen», ändere ein Thema und tippe «Übernehmen»: Die Notizen wandern zu ihren Themen; «Rückgängig» nimmt es zurück.',
    'In Notes tap a topic, then «Photo», then «This month»: the list shrinks with each chip and every number says what is left. Tap «Keep this search» and name it: a chip appears.': 'Tippe in Notizen ein Thema, dann «Foto», dann «Dieser Monat»: Die Liste wird mit jedem Chip kleiner, und jede Zahl sagt, was übrig bleibt. Tippe «Diese Suche merken» und nenne sie: Ein Chip erscheint.',
    'Open a note, tap «Keep for next time» and choose a bike; open the care of that bike: the card «For next time» shows the note, and «Done for now» takes it off.': 'Öffne eine Notiz, tippe «Für nächstes Mal merken» und wähle ein Velo; öffne die Pflege dieses Velos: Die Karte «Fürs nächste Mal» zeigt die Notiz, und «Vorerst erledigt» nimmt sie weg.',
  },
};
