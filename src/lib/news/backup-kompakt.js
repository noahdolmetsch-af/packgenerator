// «Backup-Datei kompakt» (Noah «1a» 19.12.2026, Thread «App kleiner und schlanker machen»): the backup file loses its indents
export default {
  title: 'The backup file is much smaller',
  lead: 'A backup file now takes about a third of the space it needed before, with the same data in it.',
  points: [
    { text: 'Every new backup file (download, share, automatic folder) is written without indents: 147 MB become about 44 MB', go: { href: '#/me/data', where: 'Me › Data and backup: save a backup and look at the size of the file.' } },
  ],
  small: [{ box: 'new', text: 'Backup files from before still open and load as they did' }],
  test: [
    'Open Me › Data and backup and save a backup: the file is about a third of the size of one from before.',
    'Load that file again with «Load backup»: the preview shows the same numbers as before.',
  ],
  since: [],
  de: {
    'The backup file is much smaller': 'Die Backup-Datei ist viel kleiner',
    'A backup file now takes about a third of the space it needed before, with the same data in it.': 'Eine Backup-Datei braucht jetzt etwa einen Drittel des früheren Platzes, mit denselben Daten darin.',
    'Every new backup file (download, share, automatic folder) is written without indents: 147 MB become about 44 MB': 'Jede neue Backup-Datei (Download, Teilen, automatischer Ordner) wird ohne Einrückungen geschrieben: aus 147 MB werden etwa 44 MB',
    'Me › Data and backup: save a backup and look at the size of the file.': 'Ich › Daten und Backup: ein Backup speichern und die Grösse der Datei ansehen.',
    'Backup files from before still open and load as they did': 'Backup-Dateien von früher lassen sich weiter öffnen und laden',
    'Open Me › Data and backup and save a backup: the file is about a third of the size of one from before.': 'Öffne Ich › Daten und Backup und speichere ein Backup: Die Datei ist etwa einen Drittel so gross wie eine von früher.',
    'Load that file again with «Load backup»: the preview shows the same numbers as before.': 'Lade diese Datei mit «Backup laden» wieder: Die Vorschau zeigt dieselben Zahlen wie vorher.',
  },
};
