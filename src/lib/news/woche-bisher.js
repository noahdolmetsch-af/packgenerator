// «Diese Woche bisher» (Gesamttest mit Backup vom 23.12.2026, Reparatur ohne Frage): the list on Auswerten › Overview named «Last 7 days» counted Monday to today
export default {
  title: 'Analysis: «This week so far» says what it counts',
  lead: 'On Analysis › Overview the list under «In focus» was called «Last 7 days» but counted from Monday. Now it says «This week so far».',
  points: [
    { text: 'The list under «In focus» is called «This week so far» while the period is «Week»; it counts from Monday to today, like the line «Period: Week · …» above it', go: { href: '#/auswerten/uebersicht', steps: [{ sel: '#km-h' }], where: 'Analysis › Overview, under «In focus» (on a phone behind the row «Overview and this week»).' } },
  ],
  test: [
    'Open Analysis › Overview: the list under «In focus» is called «This week so far»; the line «Period: Week · …» above it shows the same days.',
    'Tap «Change» and pick «Month»: the list is called after the month, as before.',
  ],
  since: [],
  de: {
    'Analysis: «This week so far» says what it counts': 'Auswerten: «Diese Woche bisher» sagt, was gezählt wird',
    'On Analysis › Overview the list under «In focus» was called «Last 7 days» but counted from Monday. Now it says «This week so far».': 'Auf Auswerten › Übersicht hiess die Liste unter «Im Fokus» «Letzte 7 Tage», zählte aber ab Montag. Jetzt heisst sie «Diese Woche bisher».',
    'The list under «In focus» is called «This week so far» while the period is «Week»; it counts from Monday to today, like the line «Period: Week · …» above it': 'Die Liste unter «Im Fokus» heisst «Diese Woche bisher», solange der Zeitraum «Woche» ist; sie zählt von Montag bis heute, wie die Zeile «Zeitraum: Woche · …» darüber',
    'Analysis › Overview, under «In focus» (on a phone behind the row «Overview and this week»).': 'Auswerten › Übersicht, unter «Im Fokus» (am Handy hinter der Zeile «Überblick und diese Woche»).',
    'Open Analysis › Overview: the list under «In focus» is called «This week so far»; the line «Period: Week · …» above it shows the same days.': 'Auswerten › Übersicht öffnen: die Liste unter «Im Fokus» heisst «Diese Woche bisher»; die Zeile «Zeitraum: Woche · …» darüber zeigt dieselben Tage.',
    'Tap «Change» and pick «Month»: the list is called after the month, as before.': '«Ändern» tippen und «Monat» wählen: die Liste trägt den Namen des Monats, wie bisher.',
  },
};
