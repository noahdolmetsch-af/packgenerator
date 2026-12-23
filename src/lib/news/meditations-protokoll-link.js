// Repair after PR 2680: the tab «Protocol» needs a link on the page Meditation (at most 3 taps from Heute, tests/e2e/tippzahl.spec.js)
export default {
  title: 'Protocol of your meditations: one tap from Meditation',
  lead: 'On the page Meditation, the part «Look back» now has a link «Protocol» next to «See everything».',
  points: [
    { text: 'The link «Protocol» opens the table of all your meditations straight away', go: { href: '#/flow/act/meditation', where: 'Meditation, part «Look back», link «Protocol».' } },
  ],
  test: [
    'Open Meditation and look at the part «Look back»: next to «See everything» there is the link «Protocol».',
    'Tap «Protocol»: the table of your meditations opens.',
  ],
  ohneBild: 'A small link in an existing line; no picture needed.',
  de: {
    'A small link in an existing line; no picture needed.': 'Ein kleiner Link in einer bestehenden Zeile; kein Bild nötig.',
    'Protocol of your meditations: one tap from Meditation': 'Protokoll deiner Meditationen: ein Tipp von Meditation aus',
    'On the page Meditation, the part «Look back» now has a link «Protocol» next to «See everything».': 'Auf der Seite Meditation hat der Teil «Rückblick» jetzt neben «Alles ansehen» den Link «Protokoll».',
    'The link «Protocol» opens the table of all your meditations straight away': 'Der Link «Protokoll» öffnet gleich die Tabelle aller deiner Meditationen',
    'Meditation, part «Look back», link «Protocol».': 'Meditation, Teil «Rückblick», Link «Protokoll».',
    'Open Meditation and look at the part «Look back»: next to «See everything» there is the link «Protocol».': 'Öffne Meditation und sieh den Teil «Rückblick» an: neben «Alles ansehen» steht der Link «Protokoll».',
    'Tap «Protocol»: the table of your meditations opens.': 'Tippe auf «Protokoll»: Die Tabelle deiner Meditationen öffnet sich.',
  },
};
