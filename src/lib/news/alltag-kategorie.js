// «Alltag» (Noah 01.12.2026 «zähneputzen ist keine sportart», Thread «Abhaken auf einen Blick verbessern»)
export default {
  title: 'Everyday habits are no sport',
  lead: 'A new category «Everyday» for habits like brushing teeth: ticked and counted as a streak, but never as sport, active minutes or recovery.',
  points: [
    { text: 'In the editor of a sport, «Category · ring» has a fourth choice: «Everyday». A habit in it is no longer shown under «Sport» in «Your yesterday in three numbers» and adds no estimated minutes', go: { href: '#/flow/sports', steps: [{ sel: '[data-my-sports]' }] } },
    { text: 'The card «Yesterday» shows such habits in their own line «Everyday», without minutes', go: { href: '#/', where: 'Shows on Today in the card «Yesterday» once a habit is set to «Everyday».' } },
  ],
  small: [{ box: 'new', text: 'Nothing changes by itself: set brushing teeth to «Everyday» once under Active › My sports.' }],
  test: [
    'Open Active › My sports, tap a habit such as brushing teeth and set «Category · ring» to «Everyday». Save.',
    'Tick it once. Yesterday it appears on Today in the card «Yesterday» in the line «Everyday», not under «Sport», and the active minutes do not grow.',
  ],
  since: [],
  de: {
    'Everyday habits are no sport': 'Alltags-Gewohnheiten sind kein Sport',
    'A new category «Everyday» for habits like brushing teeth: ticked and counted as a streak, but never as sport, active minutes or recovery.': 'Neue Kategorie «Alltag» für Gewohnheiten wie Zähneputzen: abgehakt und als Serie gezählt, aber nie als Sport, Aktivminuten oder Erholung.',
    'In the editor of a sport, «Category · ring» has a fourth choice: «Everyday». A habit in it is no longer shown under «Sport» in «Your yesterday in three numbers» and adds no estimated minutes': 'Im Editor einer Sportart hat «Kategorie · Ring» eine vierte Wahl: «Alltag». Eine Gewohnheit darin steht nicht mehr unter «Sport» bei «Dein Gestern in drei Zahlen» und bringt keine geschätzten Minuten',
    'The card «Yesterday» shows such habits in their own line «Everyday», without minutes': 'Die Karte «Gestern» zeigt solche Gewohnheiten in einer eigenen Zeile «Alltag», ohne Minuten',
    'Shows on Today in the card «Yesterday» once a habit is set to «Everyday».': 'Zeigt sich auf Heute in der Karte «Gestern», sobald eine Gewohnheit auf «Alltag» steht.',
    'Nothing changes by itself: set brushing teeth to «Everyday» once under Active › My sports.': 'Von selbst ändert sich nichts: stelle Zähneputzen einmal unter Aktiv › Meine Sportarten auf «Alltag».',
    'Open Active › My sports, tap a habit such as brushing teeth and set «Category · ring» to «Everyday». Save.': 'Öffne Aktiv › Meine Sportarten, tippe eine Gewohnheit wie Zähneputzen an und stelle «Kategorie · Ring» auf «Alltag». Speichern.',
    'Tick it once. Yesterday it appears on Today in the card «Yesterday» in the line «Everyday», not under «Sport», and the active minutes do not grow.': 'Hake sie einmal ab. Gestern erscheint sie auf Heute in der Karte «Gestern» in der Zeile «Alltag», nicht unter «Sport», und die Aktivminuten wachsen nicht.',
  },
};
