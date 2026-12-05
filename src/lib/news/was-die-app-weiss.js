// «Was die App über dich weiss» (Datenfluss «1-5a» Noah 03.12.2026, Schritt 3)
export default {
  title: 'What the app knows about you',
  lead: 'A new page shows, in short lines, what the app has worked out about you, where it comes from, and lets you say «Fits» or «Does not fit».',
  points: [
    { text: 'Me › What the app knows: your usual HRV, resting pulse and sleep, what goes with your better days and what «For today» has learned', go: 'f.weiss' },
    { text: 'Every line has «Fits» and «Does not fit»; a line you took out waits under «You said this does not fit» and can be taken back', go: { href: '#/me/weiss', where: 'Me › What the app knows: under every line, once the first lines are there.' } },
  ],
  small: [],
  test: [
    'Open Me › What the app knows (or Auswerten › Course › What the app knows): your usual values and, with enough days, what goes with your better days.',
    'Tap «Does not fit» under a line: it moves to «You said this does not fit»; tap «Take back» and it returns.',
  ],
  since: ['f.weiss'],
  de: {
    'What the app knows about you': 'Was die App über dich weiss',
    'A new page shows, in short lines, what the app has worked out about you, where it comes from, and lets you say «Fits» or «Does not fit».': 'Eine neue Seite zeigt in kurzen Zeilen, was die App über dich herausgefunden hat und woher es kommt. Du sagst «Stimmt» oder «Stimmt nicht».',
    'Me › What the app knows: your usual HRV, resting pulse and sleep, what goes with your better days and what «For today» has learned': 'Ich › Was die App weiss: dein üblicher HRV, Ruhepuls und Schlaf, was zu deinen besseren Tagen passt und was «Für heute» gelernt hat',
    'Every line has «Fits» and «Does not fit»; a line you took out waits under «You said this does not fit» and can be taken back': 'Jede Zeile hat «Stimmt» und «Stimmt nicht»; eine herausgenommene Zeile wartet unter «Du hast gesagt, das stimmt nicht» und lässt sich zurücknehmen',
    'Me › What the app knows: under every line, once the first lines are there.': 'Ich › Was die App weiss: unter jeder Zeile, sobald die ersten Zeilen da sind.',
    'Open Me › What the app knows (or Auswerten › Course › What the app knows): your usual values and, with enough days, what goes with your better days.': 'Öffne Ich › Was die App weiss (oder Auswerten › Verlauf › Was die App weiss): deine üblichen Werte und, mit genug Tagen, was zu deinen besseren Tagen passt.',
    'Tap «Does not fit» under a line: it moves to «You said this does not fit»; tap «Take back» and it returns.': 'Tippe unter einer Zeile «Stimmt nicht»: Sie wandert nach «Du hast gesagt, das stimmt nicht»; tippe «Zurücknehmen» und sie kommt zurück.',
  },
};
