// «Merkliste» (Noah 07.12.2026, Idee 2.1): Touren mit dem Stern merken, jede mit ihrem besten Wetterfenster.
export default {
  title: 'Keep tours with their best weather window',
  lead: 'Mark a tour suggestion with the star and find it again in one list, the tour with the best weather window first.',
  points: [
    { text: 'Tour suggestions › «Keep on the list» on a tour (or in its ⋯ menu) keeps it', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › a tour.' } },
    { text: 'The chip «Kept list» shows only your kept tours; each says its best day of the next ten days, the best window first', go: { href: '#/trips/vorschlaege', where: 'Tour suggestions › Filters › For you › Kept list.' } },
  ],
  test: ['Open Tour suggestions, open a tour and tap «Keep on the list»: the button now says «Kept».', 'Back in the list, switch on the chip «Kept list» under «For you»: only the kept tour shows, with a line «Best window: …».', 'Tap «Kept» on the tour again: it leaves the list.'],
  since: [],
  de: {
    'Keep tours with their best weather window': 'Touren mit ihrem besten Wetterfenster merken',
    'Mark a tour suggestion with the star and find it again in one list, the tour with the best weather window first.': 'Markiere einen Tourenvorschlag mit dem Stern und finde ihn in einer Liste wieder, die Tour mit dem besten Wetterfenster zuerst.',
    'Tour suggestions › «Keep on the list» on a tour (or in its ⋯ menu) keeps it': 'Tourenvorschläge › «Auf die Merkliste» bei einer Tour (oder in ihrem ⋯-Menü) hält sie fest.',
    'Tour suggestions › a tour.': 'Tourenvorschläge › eine Tour.',
    'The chip «Kept list» shows only your kept tours; each says its best day of the next ten days, the best window first': 'Der Knopf «Merkliste» zeigt nur deine gemerkten Touren; jede nennt ihren besten Tag der nächsten zehn Tage, das beste Fenster zuerst.',
    'Tour suggestions › Filters › For you › Kept list.': 'Tourenvorschläge › Filter › Für dich › Merkliste.',
    'Open Tour suggestions, open a tour and tap «Keep on the list»: the button now says «Kept».': 'Öffne die Tourenvorschläge, öffne eine Tour und tippe auf «Auf die Merkliste»: Der Knopf heisst jetzt «Auf der Merkliste».',
    'Back in the list, switch on the chip «Kept list» under «For you»: only the kept tour shows, with a line «Best window: …».': 'Schalte in der Liste unter «Für dich» den Knopf «Merkliste» ein: Es erscheint nur die gemerkte Tour, mit einer Zeile «Bestes Fenster: …».',
    'Tap «Kept» on the tour again: it leaves the list.': 'Tippe bei der Tour nochmals auf «Auf der Merkliste»: Sie verlässt die Liste.',
  },
};
