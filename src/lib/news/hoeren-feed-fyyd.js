// «Hören»: ältere Folgen und fyyd (Noah 21.12.2026 «Dazu alle Folgen per RSS», «Dazu fyyd (deutsch)», Paket B Podcasts).
export default {
  title: 'Podcasts: older episodes and the German directory fyyd',
  lead: 'A show brings all its older episodes from its feed, and the search also finds shows from fyyd.',
  points: [
    { text: '«Load older episodes» at the end of a show’s window brings the episodes Apple no longer lists', go: { href: '#/hoeren', where: 'Me › Listen › Podcasts › search › a show, at the end.' } },
    { text: 'The search also shows podcasts from fyyd.de, a free German directory', go: { href: '#/hoeren', where: 'Me › Listen › Podcasts, on top.' } },
  ],
  test: [
    'Me › Listen › Podcasts: search «Echo der Zeit», tap the show, scroll to the end: «Load older episodes» brings older ones.',
    'Search «Velo»: below Apple’s shows some say «fyyd»; tap one: its episodes appear.',
  ],
  since: [],
  de: {
    'Podcasts: older episodes and the German directory fyyd': 'Podcasts: ältere Folgen und das deutsche Verzeichnis fyyd',
    'A show brings all its older episodes from its feed, and the search also finds shows from fyyd.': 'Eine Sendung bringt alle älteren Folgen aus ihrem Feed, und die Suche findet auch Sendungen von fyyd.',
    '«Load older episodes» at the end of a show’s window brings the episodes Apple no longer lists': '«Ältere Folgen laden» am Ende des Fensters einer Sendung bringt die Folgen, die Apple nicht mehr listet',
    'Me › Listen › Podcasts › search › a show, at the end.': 'Ich › Hören › Podcasts › Suche › eine Sendung, ganz unten.',
    'The search also shows podcasts from fyyd.de, a free German directory': 'Die Suche zeigt auch Podcasts von fyyd.de, einem freien deutschen Verzeichnis',
    'Me › Listen › Podcasts, on top.': 'Ich › Hören › Podcasts, oben.',
    'Me › Listen › Podcasts: search «Echo der Zeit», tap the show, scroll to the end: «Load older episodes» brings older ones.': 'Ich › Hören › Podcasts: «Echo der Zeit» suchen, die Sendung tippen, ganz nach unten: «Ältere Folgen laden» bringt ältere.',
    'Search «Velo»: below Apple’s shows some say «fyyd»; tap one: its episodes appear.': '«Velo» suchen: Unter Apples Sendungen steht bei einigen «fyyd»; eine tippen: Ihre Folgen erscheinen.',
  },
};
