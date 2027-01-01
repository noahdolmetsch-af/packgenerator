// Repair after Noah's message of 01.01.2027: «All activities» had no place in the menu (no tab lit, path only «Week»)
export default {
  title: 'All activities has its place in the menu',
  lead: 'The page «Activities» now lights Week › Training in the menu, like the other pages of Training.',
  points: [
    { text: 'On «Activities» the tab «Training» stays lit and the path above the title reads «Week › Training › Activities»', go: { href: '#/flow/alle', where: 'Week › Training › Activities.' } },
  ],
  test: [
    'Open Week › Training and tap «Activities» in the strip under the title.',
    'Look at the menu: «Week» is lit, and under it the tab «Training» (on a computer also its entry in the side bar).',
    'Tap «Week» in the strip: the same tab stays lit, the page changes.',
  ],
  ohneBild: 'Only the lit entry in the menu and the path change; the page itself looks the same.',
  de: {
    'All activities has its place in the menu': 'Alle Aktivitäten haben ihren Platz im Menü',
    'The page «Activities» now lights Week › Training in the menu, like the other pages of Training.': 'Die Seite «Aktivitäten» zeigt im Menü jetzt Woche › Training als Ort, wie die anderen Seiten von Training.',
    'On «Activities» the tab «Training» stays lit and the path above the title reads «Week › Training › Activities»': 'Auf «Aktivitäten» bleibt der Reiter «Training» hell, und der Weg über dem Titel heisst «Woche › Training › Aktivitäten»',
    'Week › Training › Activities.': 'Woche › Training › Aktivitäten.',
    'Open Week › Training and tap «Activities» in the strip under the title.': 'Öffne Woche › Training und tippe in der Leiste unter dem Titel auf «Aktivitäten».',
    'Look at the menu: «Week» is lit, and under it the tab «Training» (on a computer also its entry in the side bar).': 'Sieh ins Menü: «Woche» leuchtet, darunter der Reiter «Training» (am Computer auch sein Eintrag in der Seitenleiste).',
    'Tap «Week» in the strip: the same tab stays lit, the page changes.': 'Tippe in der Leiste auf «Woche»: derselbe Reiter bleibt hell, die Seite wechselt.',
    'Only the lit entry in the menu and the path change; the page itself looks the same.': 'Nur der leuchtende Eintrag im Menü und der Weg ändern sich; die Seite selbst sieht gleich aus.',
  },
};
