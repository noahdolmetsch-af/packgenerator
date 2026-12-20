// «Video-Vorschläge von YouTube» (Noah 20.12.2026 «ja youtube schlüssel», «3a»): im Reiter Videos, an der Tour und bei der Velopflege.
export default {
  title: 'Videos from YouTube, where you need them',
  lead: 'With your own free key the app now finds videos on YouTube: for your topics, for your tour and for the part of your bike that is due.',
  points: [
    { text: 'Videos tab: «From YouTube for you» with a chip per topic; «Watch» plays it on top, the star keeps it under My videos', go: { href: '#/hoeren?tab=videos', where: 'Me › Listen › tab «Videos» › «From YouTube for you».' } },
    { text: 'At the tour and at the bike care: a closed line «Videos: tips for …» or «Video: how to, chain»; one tap shows three videos that play right there', go: { href: '#/bikes?tab=care', where: 'Bikes › Care › under «Due now».' } },
  ],
  test: [
    'Open Me › Listen › Videos: «From YouTube for you» shows videos for the first topic; tap another chip.',
    'Tap «Watch» at a video: it plays on top of the tab.',
    'Open a planned tour, card «Ready for today?» › «More» › «Videos: tips for …»: three videos, one tap plays it.',
  ],
  since: [],
  de: {
    'Videos from YouTube, where you need them': 'Videos von YouTube, dort wo du sie brauchst',
    'With your own free key the app now finds videos on YouTube: for your topics, for your tour and for the part of your bike that is due.':
      'Mit deinem eigenen kostenlosen Schlüssel findet die App jetzt Videos auf YouTube: zu deinen Themen, zu deiner Tour und zum Teil deines Velos, das fällig ist.',
    'Videos tab: «From YouTube for you» with a chip per topic; «Watch» plays it on top, the star keeps it under My videos':
      'Reiter Videos: «Von YouTube für dich» mit einem Chip pro Thema; «Ansehen» spielt es oben, der Stern behält es unter Meine Videos',
    'Me › Listen › tab «Videos» › «From YouTube for you».': 'Ich › Hören › Reiter «Videos» › «Von YouTube für dich».',
    'At the tour and at the bike care: a closed line «Videos: tips for …» or «Video: how to, chain»; one tap shows three videos that play right there':
      'An der Tour und bei der Velopflege: eine zugeklappte Zeile «Videos: Tipps für …» oder «Video: so geht’s, Kette»; ein Tipp zeigt drei Videos, die gleich dort spielen',
    'Bikes › Care › under «Due now».': 'Velos › Pflege › unter «Jetzt fällig».',
    'Open Me › Listen › Videos: «From YouTube for you» shows videos for the first topic; tap another chip.': 'Öffne Ich › Hören › Videos: «Von YouTube für dich» zeigt Videos zum ersten Thema; tippe einen anderen Chip.',
    'Tap «Watch» at a video: it plays on top of the tab.': 'Bei einem Video auf «Ansehen» tippen: Es spielt oben im Reiter.',
    'Open a planned tour, card «Ready for today?» › «More» › «Videos: tips for …»: three videos, one tap plays it.': 'Eine geplante Tour öffnen, Karte «Bereit für heute?» › «Mehr» › «Videos: Tipps für …»: drei Videos, ein Tipp spielt es.',
  },
};
