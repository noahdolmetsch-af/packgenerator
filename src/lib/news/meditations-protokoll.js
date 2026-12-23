// «Protokoll» der Meditation (Noah 23.12.2026 «1c 2b 3a»): every finished meditation as a row of the same table as «Alle Aktivitäten»
export default {
  title: 'Your meditations as a table',
  lead: 'Meditation › Sessions has a new tab «Protocol»: every finished meditation as one row.',
  points: [
    { text: 'The tab «Protocol» shows date, length, planned time, time after the gong, depth, mood, pulse, place, what helped and your note, all switched on from the start', go: { href: '#/flow/act/meditation/log?view=protokoll', where: 'Meditation › Sessions › Protocol.' } },
    { text: 'A tap on a column head sorts; «Columns» switches columns off; chips and the search narrow the rows, and the line under them adds up your choice', go: { href: '#/flow/act/meditation/log?view=protokoll', where: 'Meditation › Sessions › Protocol, button «Columns», once you have a session.' } },
    { text: '«As file» saves the rows and columns of your choice for Excel; the file stays on this device', go: { href: '#/flow/act/meditation/log?view=protokoll', where: 'Meditation › Sessions › Protocol, button «As file», once you have a session.' } },
  ],
  small: [{ box: 'new', text: 'Training › Activities and the protocol use the same table part, so both look and sort alike' }],
  test: [
    'Open Meditation › Sessions and tap «Protocol»: the newest meditation stands first, with its length, depth, mood and pulse.',
    'Tap the head «Depth»: the deepest sessions come first; tap «Columns» and switch one column off.',
    'Tap «As file»: the rows of your choice are saved as a file for Excel.',
  ],
  since: ['f.medprotocol'],
  ohneBild: 'The new tab is shown in the pictures of the pull request (390, 1440×800 and 1440×900).',
  de: {
    'The new tab is shown in the pictures of the pull request (390, 1440×800 and 1440×900).': 'Der neue Reiter steht in den Bildern des Pull Requests (390, 1440×800 und 1440×900).',
    'Your meditations as a table': 'Deine Meditationen als Tabelle',
    'Meditation › Sessions has a new tab «Protocol»: every finished meditation as one row.': 'Bei Meditation › Sitzungen gibt es einen neuen Reiter «Protokoll»: jede abgeschlossene Meditation als eine Zeile.',
    'The tab «Protocol» shows date, length, planned time, time after the gong, depth, mood, pulse, place, what helped and your note, all switched on from the start': 'Der Reiter «Protokoll» zeigt Datum, Dauer, geplante Zeit, Zeit nach dem Gong, Tiefe, Stimmung, Puls, Ort, was geholfen hat und deine Notiz, alles von Anfang an eingeschaltet',
    'Meditation › Sessions › Protocol.': 'Meditation › Sitzungen › Protokoll.',
    'A tap on a column head sorts; «Columns» switches columns off; chips and the search narrow the rows, and the line under them adds up your choice': 'Ein Tipp auf einen Spaltenkopf sortiert; «Spalten» schaltet Spalten aus; Chips und Suche grenzen die Zeilen ein, und die Zeile darunter zählt deine Auswahl zusammen',
    'Meditation › Sessions › Protocol, button «Columns», once you have a session.': 'Meditation › Sitzungen › Protokoll, Knopf «Spalten», sobald du eine Sitzung hast.',
    '«As file» saves the rows and columns of your choice for Excel; the file stays on this device': '«Als Datei» speichert die Zeilen und Spalten deiner Auswahl für Excel; die Datei bleibt auf diesem Gerät',
    'Meditation › Sessions › Protocol, button «As file», once you have a session.': 'Meditation › Sitzungen › Protokoll, Knopf «Als Datei», sobald du eine Sitzung hast.',
    'Training › Activities and the protocol use the same table part, so both look and sort alike': 'Training › Aktivitäten und das Protokoll nutzen denselben Tabellenteil, beide sehen gleich aus und sortieren gleich',
    'Open Meditation › Sessions and tap «Protocol»: the newest meditation stands first, with its length, depth, mood and pulse.': 'Öffne Meditation › Sitzungen und tippe auf «Protokoll»: Die neuste Meditation steht zuerst, mit Dauer, Tiefe, Stimmung und Puls.',
    'Tap the head «Depth»: the deepest sessions come first; tap «Columns» and switch one column off.': 'Tippe auf den Kopf «Tiefe»: Die tiefsten Sitzungen stehen zuerst; tippe auf «Spalten» und schalte eine Spalte aus.',
    'Tap «As file»: the rows of your choice are saved as a file for Excel.': 'Tippe auf «Als Datei»: Die Zeilen deiner Auswahl werden als Datei für Excel gespeichert.',
  },
};
