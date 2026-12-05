// «Heute abhaken» counts the meditation (Noah 04.12.2026 «2a», impeccable-Gesamttest point 11): Heute and the page say the same number
export default {
  title: 'One number for «Tick off today»',
  lead: 'On Today the number at «Tick off today» now counts the meditation, like the page «Tick off today».',
  points: [
    {
      text: 'Today and the page «Tick off today» say the same «x of y», the meditation counts on both',
      go: { href: '#/', where: 'Shows at the top right of the block «Tick off today» on Today.' },
    },
  ],
  test: [
    'Open Today and read the number at the top right of the block «Tick off today». Open the page «Tick off today» with «All» and count the ticked tiles and all tiles: they match.',
    'Tick a meditation (start it under «For today») and go back to Today: the number went up by one, with no new tile in the block.',
  ],
  since: [],
  de: {
    'One number for «Tick off today»': 'Eine Zahl für «Heute abhaken»',
    'On Today the number at «Tick off today» now counts the meditation, like the page «Tick off today».': 'Auf Heute zählt die Zahl bei «Heute abhaken» jetzt die Meditation mit, wie die Seite «Heute abhaken».',
    'Today and the page «Tick off today» say the same «x of y», the meditation counts on both': 'Heute und die Seite «Heute abhaken» nennen dasselbe «x von y», die Meditation zählt auf beiden',
    'Shows at the top right of the block «Tick off today» on Today.': 'Steht oben rechts im Block «Heute abhaken» auf Heute.',
    'Open Today and read the number at the top right of the block «Tick off today». Open the page «Tick off today» with «All» and count the ticked tiles and all tiles: they match.': 'Öffne Heute und lies die Zahl oben rechts im Block «Heute abhaken». Öffne mit «Alle» die Seite «Heute abhaken» und zähle die abgehakten und alle Kacheln: sie stimmen überein.',
    'Tick a meditation (start it under «For today») and go back to Today: the number went up by one, with no new tile in the block.': 'Hake eine Meditation ab (starte sie unter «Für heute») und geh zurück zu Heute: die Zahl ist um eins gestiegen, im Block gibt es keine neue Kachel.',
  },
};
