// «Neuland: Pässe klarer» (Noah «alles lösen 1a 2a 3a 4a 5a» 02.01.2027, Impeccable-Test Neuland › Alpenpässe)
export default {
  title: 'Neuland: the chosen collection comes first',
  lead: 'A link to a collection lands on it, the year switch says what it counts, and the list can show only what is open.',
  points: [
    { text: 'A link such as «passes» now opens on the chips and the passes; the municipalities goal is one closed line above', go: { href: '#/neuland?c=passes', where: 'Neuland, the chips and the collection come right below the top of the page.' } },
    { text: '«This year» says «New in 2027: 0 · All years: 39 of 131», and the list of finds shows last year until the first find of the new one', go: { href: '#/neuland?c=passes', where: 'Neuland, the switch «This year · All years» next to the name of the collection.' } },
    { text: 'The list has a switch «All · Open · Done» and the window of an entry has one «…» menu with the same verbs every time', go: { href: '#/neuland?c=passes', where: 'Neuland, above the list and in the top right of the window of an entry.' } },
  ],
  small: [
    { box: 'new', text: '«Where most is missing» is closed until you tap it, and it says Italy, Austria and France instead of I, A and F' },
    { box: 'new', text: '«Ticked by you» is «By hand» everywhere, and the text «Why does it count?» says when only the start of a trip counted' },
  ],
  test: [
    'Open #/neuland?c=passes: the chips and «Alpenpässe» stand near the top, «Goal: all municipalities» is one closed line above.',
    'Tap «This year»: the line under the name says «New in …: 0 · All years: n of m» and the goal card says «Counts all years».',
    'Tap «Open» above the list: only passes you have not been to. Open an entry and tap «…» at the top.',
  ],
  ohneBild: 'The places are shown in the pictures of the pull request (390, 1440×800 and 1440×900), with real Neuland data that must not go into the repository.',
  de: {
    'Neuland: the chosen collection comes first': 'Neuland: zuerst die gewählte Sammlung',
    'A link to a collection lands on it, the year switch says what it counts, and the list can show only what is open.': 'Ein Link zu einer Sammlung landet bei ihr, der Jahr-Schalter sagt, was er zählt, und die Liste zeigt auf Wunsch nur, was offen ist.',
    'A link such as «passes» now opens on the chips and the passes; the municipalities goal is one closed line above': 'Ein Link wie «Pässe» öffnet jetzt bei den Chips und den Pässen; das Ziel «alle Gemeinden» ist darüber eine geschlossene Zeile',
    'Neuland, the chips and the collection come right below the top of the page.': 'Neuland, die Chips und die Sammlung stehen gleich unter dem Seitenanfang.',
    '«This year» says «New in 2027: 0 · All years: 39 of 131», and the list of finds shows last year until the first find of the new one': '«Dieses Jahr» sagt «Neu in 2027: 0 · Alle Jahre: 39 von 131», und die Fundliste zeigt das letzte Jahr, bis der erste Fund des neuen da ist',
    'Neuland, the switch «This year · All years» next to the name of the collection.': 'Neuland, der Schalter «Dieses Jahr · Alle Jahre» neben dem Namen der Sammlung.',
    'The list has a switch «All · Open · Done» and the window of an entry has one «…» menu with the same verbs every time': 'Die Liste hat einen Schalter «Alle · Offen · Erledigt», und das Fenster eines Eintrags hat ein «…»-Menü mit immer denselben Verben',
    'Neuland, above the list and in the top right of the window of an entry.': 'Neuland, über der Liste und oben rechts im Fenster eines Eintrags.',
    '«Where most is missing» is closed until you tap it, and it says Italy, Austria and France instead of I, A and F': '«Wo am meisten fehlt» ist zu, bis du tippst, und sagt Italien, Österreich und Frankreich statt I, A und F',
    '«Ticked by you» is «By hand» everywhere, and the text «Why does it count?» says when only the start of a trip counted': '«Von dir abgehakt» heisst überall «Von Hand», und der Text «Warum zählt das?» sagt, wenn nur der Start einer Tour zählte',
    'Open #/neuland?c=passes: the chips and «Alpenpässe» stand near the top, «Goal: all municipalities» is one closed line above.': 'Öffne #/neuland?c=passes: die Chips und «Alpenpässe» stehen weit oben, «Ziel: alle Gemeinden» ist darüber eine geschlossene Zeile.',
    'Tap «This year»: the line under the name says «New in …: 0 · All years: n of m» and the goal card says «Counts all years».': 'Tippe «Dieses Jahr»: die Zeile unter dem Namen sagt «Neu in …: 0 · Alle Jahre: n von m» und die Zielkarte sagt «Zählt alle Jahre».',
    'Tap «Open» above the list: only passes you have not been to. Open an entry and tap «…» at the top.': 'Tippe «Offen» über der Liste: nur Pässe, an denen du noch nicht warst. Öffne einen Eintrag und tippe oben auf «…».',
  },
};
