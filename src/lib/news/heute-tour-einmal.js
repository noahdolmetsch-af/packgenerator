// «Tour nur einmal» (Noah «3a» 08.12.2026, impeccable-Test Heute): a running tour stands in «My tour», not four times on Today
export default {
  title: 'A running tour stands once on Today',
  lead: 'The tour stands in «My tour». «This week» and «Up now» only count tours, and the two buttons of the greeting are not repeated in the favourites.',
  points: [
    { text: '«This week» says «1 tour today» with a link instead of naming the tour again', go: { href: '#/', steps: [{ sel: '[data-section="week"]' }] } },
  ],
  small: [{ box: 'new', text: '«Ride today» and «What do I wear?» stand once under the greeting, no longer also among the favourites' }],
  test: [
    'Open Today while a tour runs: «My tour» names it; «This week» shows only «1 tour today ›» (it leads to Tours), not the tour itself.',
    'Look at the favourites under «Tick off today»: «Ride today» and «What do I wear?» are only under the greeting, the other favourites stay.',
  ],
  since: [],
  de: {
    'A running tour stands once on Today': 'Eine laufende Tour steht nur einmal auf Heute',
    'The tour stands in «My tour». «This week» and «Up now» only count tours, and the two buttons of the greeting are not repeated in the favourites.': 'Die Tour steht in «Meine Tour». «Diese Woche» und «Jetzt dran» zählen Touren nur noch, und die zwei Knöpfe der Begrüssung stehen nicht noch einmal bei den Favoriten.',
    '«This week» says «1 tour today» with a link instead of naming the tour again': '«Diese Woche» sagt «1 Tour heute» mit Link, statt die Tour noch einmal zu nennen',
    '«Ride today» and «What do I wear?» stand once under the greeting, no longer also among the favourites': '«Heute fahren» und «Was ziehe ich an?» stehen einmal unter der Begrüssung, nicht mehr auch bei den Favoriten',
    'Open Today while a tour runs: «My tour» names it; «This week» shows only «1 tour today ›» (it leads to Tours), not the tour itself.': 'Öffne Heute, während eine Tour läuft: «Meine Tour» nennt sie; «Diese Woche» zeigt nur «1 Tour heute ›» (führt zu Touren), nicht die Tour selbst.',
    'Look at the favourites under «Tick off today»: «Ride today» and «What do I wear?» are only under the greeting, the other favourites stay.': 'Schau bei den Favoriten unter «Heute abhaken»: «Heute fahren» und «Was ziehe ich an?» stehen nur unter der Begrüssung, die übrigen Favoriten bleiben.',
  },
};
