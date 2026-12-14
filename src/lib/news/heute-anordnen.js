// «Heute frei anordnen» (Noah 14.12.2026 «1-5a», thread «Heute frei anordnen und aufräumen»): one list for everything on Heute, in the order you want
export default {
  title: 'Arrange Today as you like',
  lead: 'Move every part of Today up or down, or hide it.',
  points: [
    { text: 'At the end of Today: «Arrange Today» lists all parts in their order; ▲ ▼ move one, the eye hides it', go: { href: '#/', steps: [{ sel: '[data-heute-ordnen]' }] } },
    { text: 'Your order counts as soon as you change something: one list, without areas; «Order as at the start» brings the old one back', go: { href: '#/', steps: [{ sel: '[data-heute-ordnen]' }] } },
  ],
  small: [{ box: 'nicer', text: 'Hidden parts wait in the window and come back with «Show»', go: null }],
  test: [
    'Open Today, at the end tap «Arrange Today»: move «Last activity» down with ▼ and hide «Sentence of the day» with the eye, then tap «Done».',
    'Today shows your order without headings. Reload: it stays. Open the window again and tap «Order as at the start»: Today looks as before.',
  ],
  ohneBild: 'The window opens from a link at the end of Today; the pictures of the pull request (390 and 1440 wide) show it.',
  since: [],
  de: {
    'Arrange Today as you like': 'Heute so anordnen, wie du willst',
    'Move every part of Today up or down, or hide it.': 'Verschiebe jeden Teil von Heute nach oben oder unten oder blende ihn aus.',
    'At the end of Today: «Arrange Today» lists all parts in their order; ▲ ▼ move one, the eye hides it': 'Am Ende von Heute: «Heute anpassen» listet alle Teile in ihrer Reihenfolge; mit ▲ ▼ verschiebst du einen, mit dem Auge blendest du ihn aus',
    'Your order counts as soon as you change something: one list, without areas; «Order as at the start» brings the old one back': 'Deine Reihenfolge gilt, sobald du etwas änderst: eine Liste ohne Bereiche; «Reihenfolge wie am Anfang» bringt die alte zurück',
    'Hidden parts wait in the window and come back with «Show»': 'Ausgeblendete Teile warten im Fenster und kommen mit «Zeigen» zurück',
    'Open Today, at the end tap «Arrange Today»: move «Last activity» down with ▼ and hide «Sentence of the day» with the eye, then tap «Done».': 'Öffne Heute, tippe am Ende auf «Heute anpassen»: schiebe «Letzte Aktivität» mit ▼ nach unten und blende «Satz des Tages» mit dem Auge aus, dann tippe «Fertig».',
    'Today shows your order without headings. Reload: it stays. Open the window again and tap «Order as at the start»: Today looks as before.': 'Heute zeigt deine Reihenfolge ohne Überschriften. Lade neu: sie bleibt. Öffne das Fenster wieder und tippe «Reihenfolge wie am Anfang»: Heute sieht aus wie vorher.',
  },
};
