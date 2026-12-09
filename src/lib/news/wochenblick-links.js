// «Wochenblick» in den Links (Test «Gesamt-Navigation» 09.12.2026, Noah «jetzt: gesamt navigationstest, kleine fehler direkt beheben»): zwei Linktexte hiessen noch «Wochenrückblick»
export default {
  title: 'Two links say «Wochenblick» like the page',
  lead: 'The links «Back to the week» and «See the week» now carry the name of the page they lead to.',
  points: [
    { text: 'The link on the observation and week detail pages now says «Back to the Wochenblick», and the note after the last week goal says «See the Wochenblick»; both lead to the page Analysis › Wochenblick', go: { href: '#/auswerten/woche', where: 'Analysis, the tab «Wochenblick».' } },
  ],
  small: [],
  test: [
    'Open Analysis › Wochenblick, tap «3 Beobachtungen» and open one: the link at the top says «Zurück zum Wochenblick».',
    'Tap it: you land on Analysis › Wochenblick.',
  ],
  ohneBild: 'The pictures of the pull request (phone, laptop, computer) show the link before and after.',
  since: [],
  de: {
    'Two links say «Wochenblick» like the page': 'Zwei Links heissen «Wochenblick» wie die Seite',
    'The links «Back to the week» and «See the week» now carry the name of the page they lead to.': 'Die Links «Zurück zum Wochenblick» und «Wochenblick ansehen» tragen jetzt den Namen der Seite, zu der sie führen.',
    'The link on the observation and week detail pages now says «Back to the Wochenblick», and the note after the last week goal says «See the Wochenblick»; both lead to the page Analysis › Wochenblick': 'Der Link auf den Seiten «Beobachtung» und «Wochen-Detail» heisst jetzt «Zurück zum Wochenblick», und der Hinweis nach dem letzten Wochenziel heisst «Wochenblick ansehen»; beide führen auf die Seite Auswerten › Wochenblick',
    'Analysis, the tab «Wochenblick».': 'Auswerten, der Reiter «Wochenblick».',
    'Open Analysis › Wochenblick, tap «3 Beobachtungen» and open one: the link at the top says «Zurück zum Wochenblick».': 'Öffne Auswerten › Wochenblick, tippe auf «3 Beobachtungen» und öffne eine: Der Link oben heisst «Zurück zum Wochenblick».',
    'Tap it: you land on Analysis › Wochenblick.': 'Tippe darauf: Du landest auf Auswerten › Wochenblick.',
    'The pictures of the pull request (phone, laptop, computer) show the link before and after.': 'Die Bilder des Pull Requests (Handy, Laptop, Computer) zeigen den Link vorher und nachher.',
  },
};
