// Kursblick: der Reiter leuchtet nur, wo du bist (Noah «a» 01.01.2027, Thread «Kursblick mit impeccable testen»)
export default {
  title: 'Kursblick: the tab only lights up where you are',
  lead: 'On the markets, the sources and a title page no tab is lit any more, and a tap on «Daily prices» takes you back to Start.',
  points: [
    { text: 'Markets, sources and a title page have no lit tab; «Daily prices» leads back to the start', go: { href: '#/kurse/maerkte' } },
  ],
  ohneBild: true,
  test: [
    'Open Kursblick › Markets (from the end of the start page): none of the four tabs is lit.',
    'Tap «Daily prices»: the start page opens and the tab is lit.',
  ],
  since: [],
  de: {
    'Kursblick: the tab only lights up where you are': 'Kursblick: der Reiter leuchtet nur, wo du bist',
    'On the markets, the sources and a title page no tab is lit any more, and a tap on «Daily prices» takes you back to Start.': 'Bei den Märkten, den Quellen und einer Titel-Seite leuchtet kein Reiter mehr, und ein Tipp auf «Tageskurse» bringt dich zurück zum Start.',
    'Markets, sources and a title page have no lit tab; «Daily prices» leads back to the start': 'Märkte, Quellen und eine Titel-Seite haben keinen leuchtenden Reiter; «Tageskurse» führt zurück zum Start',
    'Open Kursblick › Markets (from the end of the start page): none of the four tabs is lit.': 'Öffne Kursblick › Märkte (vom Ende der Startseite): Keiner der vier Reiter leuchtet.',
    'Tap «Daily prices»: the start page opens and the tab is lit.': 'Tippe auf «Tageskurse»: Die Startseite öffnet sich und der Reiter leuchtet.',
  },
};
