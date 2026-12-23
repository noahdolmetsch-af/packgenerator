// Repair after PR 2680: the tab «Protocol» needs a link on the page Meditation (at most 3 taps from Heute, tests/e2e/tippzahl.spec.js)
export default {
  title: 'Protocol of your meditations: one tap from Meditation',
  lead: 'On the page Meditation, the line «Last sessions» now has a link «Protocol» next to «Sessions».',
  points: [
    { text: 'The link «Protocol» opens the table of all your meditations straight away', go: { href: '#/flow/act/meditation', where: 'Meditation, line «Last sessions», link «Protocol».' } },
  ],
  test: [
    'Open Meditation and look at the line «Last sessions»: next to «Sessions» there is the link «Protocol».',
    'Tap «Protocol»: the table of your meditations opens.',
  ],
  ohneBild: 'A small link in an existing line; no picture needed.',
  de: {
    'A small link in an existing line; no picture needed.': 'Ein kleiner Link in einer bestehenden Zeile; kein Bild nötig.',
    'Protocol of your meditations: one tap from Meditation': 'Protokoll deiner Meditationen: ein Tipp von Meditation aus',
    'On the page Meditation, the line «Last sessions» now has a link «Protocol» next to «Sessions».': 'Auf der Seite Meditation hat die Zeile «Letzte Sitzungen» jetzt neben «Sitzungen» den Link «Protokoll».',
    'The link «Protocol» opens the table of all your meditations straight away': 'Der Link «Protokoll» öffnet gleich die Tabelle aller deiner Meditationen',
    'Meditation, line «Last sessions», link «Protocol».': 'Meditation, Zeile «Letzte Sitzungen», Link «Protokoll».',
    'Open Meditation and look at the line «Last sessions»: next to «Sessions» there is the link «Protocol».': 'Öffne Meditation und sieh die Zeile «Letzte Sitzungen» an: neben «Sitzungen» steht der Link «Protokoll».',
    'Tap «Protocol»: the table of your meditations opens.': 'Tippe auf «Protokoll»: Die Tabelle deiner Meditationen öffnet sich.',
  },
};
