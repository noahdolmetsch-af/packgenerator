// «Heute aufräumen» (Noah 14.12.2026 «1-5a», thread «Heute frei anordnen und aufräumen», Paket 2): the old customise mode is gone, everything is in the window «Arrange Today»
export default {
  title: 'Arrange Today in one place',
  lead: 'The old customise mode is gone: one window does it all.',
  points: [
    { text: 'A long press on a tile or the link at the end of Today opens «Arrange Today»: order, hide, sizes, name, habits, rows and chips are all there', go: { href: '#/', steps: [{ sel: '[data-heute-ordnen]' }] } },
    { text: 'No more bar, handles and switches on top of Today: the page stays calm while you arrange it', go: null },
  ],
  small: [],
  test: [
    'Open Today, at the end tap «Arrange Today»: tap the name of a tile and choose another size; scroll down to «More settings» and save your name.',
    'On a phone press a tile for a moment: the same window opens. Today has no bar and no drag handles any more.',
  ],
  ohneBild: 'The window opens from a link at the end of Today; the pictures of the pull request (390 and 1440 wide) show it.',
  since: [],
  de: {
    'Arrange Today in one place': 'Heute an einem Ort anpassen',
    'The old customise mode is gone: one window does it all.': 'Der alte Anpassen-Modus ist weg: ein Fenster macht alles.',
    'A long press on a tile or the link at the end of Today opens «Arrange Today»: order, hide, sizes, name, habits, rows and chips are all there': 'Ein langes Drücken auf eine Kachel oder der Link am Ende von Heute öffnet «Heute anpassen»: Reihenfolge, Ausblenden, Grössen, Name, Gewohnheiten, Zeilen und Chips sind alle dort',
    'No more bar, handles and switches on top of Today: the page stays calm while you arrange it': 'Keine Leiste, keine Ziehgriffe und keine Schalter mehr oben auf Heute: die Seite bleibt ruhig, während du sie anordnest',
    'Open Today, at the end tap «Arrange Today»: tap the name of a tile and choose another size; scroll down to «More settings» and save your name.': 'Öffne Heute, tippe am Ende auf «Heute anpassen»: tippe auf den Namen einer Kachel und wähle eine andere Grösse; scrolle zu «Weitere Einstellungen» und speichere deinen Namen.',
    'On a phone press a tile for a moment: the same window opens. Today has no bar and no drag handles any more.': 'Drücke am Handy kurz länger auf eine Kachel: dasselbe Fenster öffnet sich. Heute hat keine Leiste und keine Ziehgriffe mehr.',
  },
};
