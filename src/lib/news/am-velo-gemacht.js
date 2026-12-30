// «Am Velo gemacht» (Noah 29.12.2026 «1a, b und d, 2a, 3a, 4a, 5a b c»): what you did on a bike, entered in two taps
export default {
  title: 'Done on the bike',
  lead: 'Chain lubed, bike washed, sealant, tyres pumped: say what you did and on which bike, in two taps.',
  points: [
    { text: 'A new tile «Chain lubed» in «Tick off today» and a new line «Done on the bike» in «New»: tap what you did, check the bike (the one ridden last stands on top), tap «Enter it»', go: { href: '#/', where: 'On Heute in «Tick off today», the last tile; or «New» › Bikes › «Done on the bike».' } },
    { text: 'The message says when it was last and when the chain is due again, and «Undo» takes the entry back', go: { href: '#/', where: 'After «Enter it», in the message at the bottom.' } },
    { text: 'The search knows «chain» now: it shows one row per bike, the one ridden last on top', go: { href: '#/', where: 'Open the search and type «chain».' } },
  ],
  small: [
    { box: 'new', text: 'Besides the chain: bike washed, sealant topped up, tyres pumped, or something else in your own words', go: { href: '#/', where: 'In «New» › «Done on the bike».' } },
    { box: 'new', text: 'Forgot it yesterday? Choose «Yesterday» or another day; for the chain you can add the oil or wax (the app remembers the names)', go: { href: '#/', where: 'In «New» › «Done on the bike», after choosing «Chain lubed».' } },
  ],
  test: [
    'On Heute tap the last tile in «Tick off today» («Chain lubed»), choose a bike and tap «Enter it»: the message says «Chain lubed» with the bike and when it was last.',
    'Tap «Undo» in the message: the entry is gone from the care page of the bike.',
    'Open «New» › «Done on the bike», choose «Something else», type a few words and enter it.',
  ],
  since: ['f.amvelo'],
  de: {
    'Done on the bike': 'Am Velo gemacht',
    'Chain lubed, bike washed, sealant, tyres pumped: say what you did and on which bike, in two taps.': 'Kette geölt, Velo gewaschen, Dichtmilch, Reifen gepumpt: sag in zwei Tipps, was du gemacht hast und an welchem Velo.',
    'A new tile «Chain lubed» in «Tick off today» and a new line «Done on the bike» in «New»: tap what you did, check the bike (the one ridden last stands on top), tap «Enter it»': 'Eine neue Kachel «Kette geölt» in «Heute abhaken» und eine neue Zeile «Am Velo gemacht» unter «Neu»: tippe, was du gemacht hast, prüfe das Velo (das zuletzt gefahrene steht oben) und tippe «Eintragen»',
    'On Heute in «Tick off today», the last tile; or «New» › Bikes › «Done on the bike».': 'Auf Heute in «Heute abhaken», die letzte Kachel; oder «Neu» › Velos › «Am Velo gemacht».',
    'The message says when it was last and when the chain is due again, and «Undo» takes the entry back': 'Die Meldung sagt, wann es zuletzt war und wann die Kette wieder dran ist, und «Rückgängig» nimmt den Eintrag zurück',
    'After «Enter it», in the message at the bottom.': 'Nach «Eintragen», in der Meldung unten.',
    'The search knows «chain» now: it shows one row per bike, the one ridden last on top': 'Die Suche kennt jetzt «kette»: sie zeigt eine Zeile pro Velo, das zuletzt gefahrene zuoberst',
    'Open the search and type «chain».': 'Die Suche öffnen und «kette» tippen.',
    'Besides the chain: bike washed, sealant topped up, tyres pumped, or something else in your own words': 'Neben der Kette: Velo gewaschen, Dichtmilch nachgefüllt, Reifen gepumpt oder etwas anderes mit eigenen Worten',
    'In «New» › «Done on the bike».': 'Unter «Neu» › «Am Velo gemacht».',
    'Forgot it yesterday? Choose «Yesterday» or another day; for the chain you can add the oil or wax (the app remembers the names)': 'Gestern vergessen? Wähle «Gestern» oder einen anderen Tag; bei der Kette kannst du Öl oder Wachs dazuschreiben (die App merkt sich die Namen)',
    'In «New» › «Done on the bike», after choosing «Chain lubed».': 'Unter «Neu» › «Am Velo gemacht», nachdem du «Kette geölt» gewählt hast.',
    'On Heute tap the last tile in «Tick off today» («Chain lubed»), choose a bike and tap «Enter it»: the message says «Chain lubed» with the bike and when it was last.': 'Auf Heute die letzte Kachel in «Heute abhaken» («Kette geölt») tippen, ein Velo wählen und «Eintragen» tippen: Die Meldung sagt «Kette geölt» mit dem Velo und wann es zuletzt war.',
    'Tap «Undo» in the message: the entry is gone from the care page of the bike.': '«Rückgängig» in der Meldung tippen: Der Eintrag ist von der Pflegeseite des Velos weg.',
    'Open «New» › «Done on the bike», choose «Something else», type a few words and enter it.': '«Neu» › «Am Velo gemacht» öffnen, «Etwas anderes» wählen, ein paar Wörter tippen und eintragen.',
  },
};
