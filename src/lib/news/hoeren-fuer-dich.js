// «Für dich» und Tour-Regal nach dem Ort (Noah 22.12.2026, Idee 4 von «Hörbücher ausbauen»: «Eigenes Regal 'Für dich' oben», «Auch dieselbe Stimme», «Daumen hoch und Gehört», «Ort zuerst, dann Art»).
export default {
  title: 'Audiobooks for you',
  lead: 'Audiobooks now suggests books like the ones you liked, and books about the place of your next tour.',
  points: [
    { text: 'A shelf «For you»: books by the same author, with the same voice or of the same kind as your heard books and thumbs up', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › under «My bookshelf».' } },
    { text: 'The shelf for your tour first shows books about its place, then books of its kind', go: { href: '#/hoeren?tab=buecher', where: 'Me › Listen › Audiobooks › «Fits your tour …» (with a tour in the next days).' } },
  ],
  test: [
    'Me › Listen › Audiobooks: put a book under «Heard» (⋯ › Move) and tap the thumb up.',
    'Under «My bookshelf» the shelf «For you» shows books with «By …», «Read by …» or «Like your …».',
  ],
  since: [],
  de: {
    'Audiobooks for you': 'Hörbücher für dich',
    'Audiobooks now suggests books like the ones you liked, and books about the place of your next tour.': 'Hörbücher schlägt jetzt Bücher vor, die zu deinen gemochten passen, und Bücher zum Ort deiner nächsten Tour.',
    'A shelf «For you»: books by the same author, with the same voice or of the same kind as your heard books and thumbs up':
      'Ein Regal «Für dich»: Bücher vom selben Autor, mit derselben Stimme oder von derselben Art wie deine gehörten und die mit Daumen hoch',
    'Me › Listen › Audiobooks › under «My bookshelf».': 'Ich › Hören › Hörbücher › unter «Mein Bücherregal».',
    'The shelf for your tour first shows books about its place, then books of its kind': 'Das Regal für deine Tour zeigt zuerst Bücher zu ihrem Ort, dann Bücher zu ihrer Art',
    'Me › Listen › Audiobooks › «Fits your tour …» (with a tour in the next days).': 'Ich › Hören › Hörbücher › «Passt zu deiner Tour …» (mit einer Tour in den nächsten Tagen).',
    'Me › Listen › Audiobooks: put a book under «Heard» (⋯ › Move) and tap the thumb up.': 'Ich › Hören › Hörbücher: ein Buch unter «Gehört» stellen (⋯ › Verschieben) und Daumen hoch tippen.',
    'Under «My bookshelf» the shelf «For you» shows books with «By …», «Read by …» or «Like your …».': 'Unter «Mein Bücherregal» zeigt das Regal «Für dich» Bücher mit «Von …», «Gelesen von …» oder «Wie deine …».',
  },
};
