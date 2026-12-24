// Impeccable-Test «Touren» 24.12.2026 (Noah «1-5a», Punkt 3): Kopf der Tour-Seite in einer Zeile
export default {
  title: 'Tour page: the head in one row',
  lead: '«What is still missing» and the jump marks stand in one row. The weather line and the one-tap tick-off follow below the first section, so the route and the bike come into view sooner.',
  points: [
    { text: '«What is still missing» is the first chip of the jump row; a tap opens its sentence', go: { href: '#/pack', where: 'Tour page › under the step bar, the first chip of the row.' } },
    { text: 'On a phone the chips are one line you swipe, and the route and the bike start on the first screen', go: { href: '#/pack', where: 'Tour page › Plan: the row under the step bar, then «Route» and «Bike and bags».' } },
  ],
  small: [{ box: 'fixed', text: 'Tour page: calmer head, content sooner' }],
  test: [
    'Open a planned tour: under the step bar «What is still missing» stands as a chip in the row of the jump marks.',
    'Tap the chip: the sentence opens under the row; tap again and it closes. On a phone swipe the row to the side.',
  ],
  since: [],
  de: {
    'Tour page: the head in one row': 'Tour-Seite: der Kopf in einer Zeile',
    '«What is still missing» and the jump marks stand in one row. The weather line and the one-tap tick-off follow below the first section, so the route and the bike come into view sooner.': '«Was noch fehlt» und die Sprungmarken stehen in einer Zeile. Die Wetterzeile und das Abhaken in einem Tipp folgen unter dem ersten Abschnitt, so kommen die Strecke und das Velo früher ins Bild.',
    '«What is still missing» is the first chip of the jump row; a tap opens its sentence': '«Was noch fehlt» ist der erste Chip der Sprungzeile; ein Tipp öffnet den Satz dazu',
    'Tour page › under the step bar, the first chip of the row.': 'Tour-Seite › unter der Schrittleiste, der erste Chip der Zeile.',
    'On a phone the chips are one line you swipe, and the route and the bike start on the first screen': 'Am Handy sind die Chips eine Zeile zum Wischen, und die Strecke und das Velo beginnen auf dem ersten Bildschirm',
    'Tour page › Plan: the row under the step bar, then «Route» and «Bike and bags».': 'Tour-Seite › Planen: die Zeile unter der Schrittleiste, dann «Strecke» und «Velo und Taschen».',
    'Tour page: calmer head, content sooner': 'Tour-Seite: ruhigerer Kopf, Inhalt früher',
    'Open a planned tour: under the step bar «What is still missing» stands as a chip in the row of the jump marks.': 'Öffne eine geplante Tour: Unter der Schrittleiste steht «Was noch fehlt» als Chip in der Zeile der Sprungmarken.',
    'Tap the chip: the sentence opens under the row; tap again and it closes. On a phone swipe the row to the side.': 'Tippe den Chip: Der Satz öffnet sich unter der Zeile; tippe nochmals, und er schliesst sich. Am Handy wischst du die Zeile zur Seite.',
  },
};
