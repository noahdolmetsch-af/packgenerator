// «Darf das zu Hause bleiben?» (Noah «2a 3a 4a 5a» 19.12.2026, Thread «Unbenutztes Material nach Touren erkennen»)
export default {
  title: 'May this stay at home? The debrief asks after 3 trips',
  lead: 'An item that was along on 3 trips in a row and never used gets one question in the debrief, with three answers. Afterwards the debrief shows how much lighter you get.',
  points: [
    { text: 'In the debrief under the tiles: «Stays at home», «Below 10 °C» or «Only overnight», and «Stays along» (asks again after 3 more trips)', go: { href: '#/trips', where: 'Open the debrief of a finished trip and tap an item that was not used on the trips before either.' } },
    { text: 'New view «Stays at home» in Material: everything that no longer comes along by itself', go: { href: '#/gear?view=home' } },
  ],
  small: [
    { box: 'nicer', text: 'The question now asks about every item, not only the ones in «Standard»; never about tools, first aid and what you wear', go: { href: '#/trips' } },
  ],
  test: [
    'Open the debrief of a finished trip and tap an item that was not used on the 2 trips before either: under the tiles stands «May this stay at home?».',
    'Tap «Stays at home»: the row says «… stays at home», the last line sums up what stays at home. «Undo» brings it back.',
    'Tap the link at the end: Material opens the view «Stays at home» with the item.',
  ],
  since: [],
  de: {
    'May this stay at home? The debrief asks after 3 trips': 'Darf das zu Hause bleiben? Der Rückblick fragt nach 3 Touren',
    'An item that was along on 3 trips in a row and never used gets one question in the debrief, with three answers. Afterwards the debrief shows how much lighter you get.':
      'Ein Teil, das dreimal in Folge dabei war und nie gebraucht wurde, bekommt im Rückblick eine Frage mit drei Antworten. Danach zeigt der Rückblick, wie viel leichter du wirst.',
    'In the debrief under the tiles: «Stays at home», «Below 10 °C» or «Only overnight», and «Stays along» (asks again after 3 more trips)':
      'Im Rückblick unter den Kacheln: «Bleibt zu Hause», «Unter 10 °C» oder «Nur über Nacht» und «Bleibt dabei» (fragt nach 3 weiteren Touren wieder)',
    'Open the debrief of a finished trip and tap an item that was not used on the trips before either.': 'Öffne den Rückblick einer vergangenen Tour und tippe ein Teil an, das auch auf den Touren davor nicht gebraucht wurde.',
    'New view «Stays at home» in Material: everything that no longer comes along by itself': 'Neue Ansicht «Bleibt zu Hause» in Material: alles, was nicht mehr von selbst mitkommt',
    'The question now asks about every item, not only the ones in «Standard»; never about tools, first aid and what you wear':
      'Die Frage gilt jetzt für alle Teile, nicht nur für die im «Standard»; nie für Werkzeug, Erste Hilfe und was du trägst',
    'Open the debrief of a finished trip and tap an item that was not used on the 2 trips before either: under the tiles stands «May this stay at home?».':
      'Öffne den Rückblick einer vergangenen Tour und tippe ein Teil an, das auch auf den 2 Touren davor nicht gebraucht wurde: Unter den Kacheln steht «Darf das zu Hause bleiben?».',
    'Tap «Stays at home»: the row says «… stays at home», the last line sums up what stays at home. «Undo» brings it back.':
      'Tippe «Bleibt zu Hause»: Die Zeile sagt «… bleibt zu Hause», die letzte Zeile zählt zusammen, was zu Hause bleibt. «Rückgängig» holt es zurück.',
    'Tap the link at the end: Material opens the view «Stays at home» with the item.': 'Tippe den Link am Ende: Material öffnet die Ansicht «Bleibt zu Hause» mit dem Teil.',
  },
};
