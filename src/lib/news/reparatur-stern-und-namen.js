// Reparatur nach PR 2700 und PR 2678: der Stern neben «Touren» liegt nicht auf den Reitern; lange Namen in «Alle Aktivitäten» brechen nach Silben (27.12.2026)
export default {
  title: 'The star stays off the tabs, long names break at a syllable',
  lead: 'On Trips the star beside the title could lie on the button «All 9» of the tabs. In «All activities» a long name without a space broke in the middle of a word.',
  points: [
    { text: 'On Trips the star beside the title stays clear of the tabs and of the link «Trips ridden in 12 months»', go: { href: '#/trips', where: 'Trips, beside the title' } },
    { text: 'In «All activities» a long name without a space breaks at a syllable, not in the middle of a word', go: { href: '#/flow/alle', where: 'All activities, the names in the list' } },
  ],
  small: [],
  test: [
    'Open Trips on a phone: the star beside the title does not touch the button «All 9».',
    'Open «All activities» on a phone and look at a long name: it breaks at a syllable.',
  ],
  since: [],
  ohneBild: 'A repair of a few pixels; the pages look the same.',
  de: {
    'The star stays off the tabs, long names break at a syllable': 'Der Stern bleibt von den Reitern weg, lange Namen brechen nach Silben',
    'On Trips the star beside the title could lie on the button «All 9» of the tabs. In «All activities» a long name without a space broke in the middle of a word.': 'Auf Touren konnte der Stern neben dem Titel auf dem Knopf «Alle 9» der Reiter liegen. In «Alle Aktivitäten» brach ein langer Name ohne Leerzeichen mitten im Wort.',
    'On Trips the star beside the title stays clear of the tabs and of the link «Trips ridden in 12 months»': 'Auf Touren bleibt der Stern neben dem Titel frei von den Reitern und vom Link «Touren gefahren in 12 Monaten»',
    'Trips, beside the title': 'Touren, neben dem Titel',
    'In «All activities» a long name without a space breaks at a syllable, not in the middle of a word': 'In «Alle Aktivitäten» bricht ein langer Name ohne Leerzeichen nach einer Silbe, nicht mitten im Wort',
    'All activities, the names in the list': 'Alle Aktivitäten, die Namen in der Liste',
    'Open Trips on a phone: the star beside the title does not touch the button «All 9».': 'Öffne Touren am Handy: Der Stern neben dem Titel berührt den Knopf «Alle 9» nicht.',
    'Open «All activities» on a phone and look at a long name: it breaks at a syllable.': 'Öffne «Alle Aktivitäten» am Handy und sieh dir einen langen Namen an: Er bricht nach einer Silbe.',
  },
};
