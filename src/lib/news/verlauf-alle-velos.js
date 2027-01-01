// «Verlauf für alle Velos» (Noah «1a 2a 3a 4a 5a» 01.01.2027): alle Velos in einer Liste, Suche, Teile-Chips, Wert, drei Schnellknöpfe
export default {
  title: 'History of all bikes',
  lead: 'Everything you did on your bikes stands in one list: search it, narrow it to a part like the chain, and tap «washed», «lubed» or «pumped» in one go.',
  points: [
    { text: 'Open the whole history of a bike and choose «All bikes»: the work of every bike in one list, newest first, each row with its bike, date and km. The search field and the chips («Chain», «Tyres» …) narrow it; a workshop visit then shows only its chain job with the price of its line', go: { href: '#/bikes?tab=care', where: 'Bikes › Care › History › Whole history › «All bikes».' } },
    { text: 'Tyres pumped and «Something else» now take a value («2 bar», «1 cm lower»); it stands on the row and the search finds it', go: { href: '#/bikes?tab=care', where: 'New › Done on the bike › Tyres pumped › Value.' } },
    { text: 'Three quick taps «Chain lubed», «Bike washed» and «Tyres pumped» in «Tick off today» (for the bike you rode last) and on the page of a bike (for that bike); «Undo» takes it back', go: { href: '#/', where: 'Today › Tick off today, the last three tiles.' } },
  ],
  test: [
    'On Today tap «Bike washed»: the message names your bike, «Undo» takes it back.',
    'Open a bike under Care, the history, «Whole history», choose «All bikes»: every bike has rows.',
    'Tap the chip «Chain» and type a word in the search field: only matching rows stay; a workshop visit shows its chain job.',
  ],
  since: [],
  de: {
    'History of all bikes': 'Verlauf aller Velos',
    'Everything you did on your bikes stands in one list: search it, narrow it to a part like the chain, and tap «washed», «lubed» or «pumped» in one go.': 'Alles, was du an deinen Velos gemacht hast, steht in einer Liste: durchsuche sie, grenze sie auf ein Teil wie die Kette ein und tippe «gewaschen», «geölt» oder «gepumpt» mit einem Tipp.',
    'Open the whole history of a bike and choose «All bikes»: the work of every bike in one list, newest first, each row with its bike, date and km. The search field and the chips («Chain», «Tyres» …) narrow it; a workshop visit then shows only its chain job with the price of its line': 'Öffne den ganzen Verlauf eines Velos und wähle «Alle Velos»: die Arbeiten aller Velos in einer Liste, das Neueste zuerst, jede Zeile mit Velo, Datum und km. Das Suchfeld und die Chips («Kette», «Reifen» …) grenzen sie ein; ein Werkstattbesuch zeigt dann nur seine Arbeit an der Kette mit dem Preis ihrer Zeile',
    'Bikes › Care › History › Whole history › «All bikes».': 'Velos › Pflege › Verlauf › Ganzer Verlauf › «Alle Velos».',
    'Tyres pumped and «Something else» now take a value («2 bar», «1 cm lower»); it stands on the row and the search finds it': '«Reifen gepumpt» und «Etwas anderes» nehmen jetzt einen Wert («2 bar», «1 cm tiefer»); er steht in der Zeile und die Suche findet ihn',
    'New › Done on the bike › Tyres pumped › Value.': 'Neu › Am Velo gemacht › Reifen gepumpt › Wert.',
    'Three quick taps «Chain lubed», «Bike washed» and «Tyres pumped» in «Tick off today» (for the bike you rode last) and on the page of a bike (for that bike); «Undo» takes it back': 'Drei Schnelltipps «Kette geölt», «Velo gewaschen» und «Reifen gepumpt» in «Heute abhaken» (für das zuletzt gefahrene Velo) und auf der Seite eines Velos (für dieses Velo); «Rückgängig» nimmt es zurück',
    'Today › Tick off today, the last three tiles.': 'Heute › Heute abhaken, die letzten drei Kacheln.',
    'On Today tap «Bike washed»: the message names your bike, «Undo» takes it back.': 'Tippe auf Heute «Velo gewaschen»: Die Meldung nennt dein Velo, «Rückgängig» nimmt es zurück.',
    'Open a bike under Care, the history, «Whole history», choose «All bikes»: every bike has rows.': 'Öffne unter Pflege ein Velo, den Verlauf, «Ganzer Verlauf», wähle «Alle Velos»: jedes Velo hat Zeilen.',
    'Tap the chip «Chain» and type a word in the search field: only matching rows stay; a workshop visit shows its chain job.': 'Tippe den Chip «Kette» und tippe ein Wort ins Suchfeld: Nur passende Zeilen bleiben; ein Werkstattbesuch zeigt seine Arbeit an der Kette.',
  },
};
