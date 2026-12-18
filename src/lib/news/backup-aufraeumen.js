// Auto-Backup in einen Ordner räumt alte Tagesdateien weg (Noah «1 ja» 18.12.2026): sonst füllt es den Cloud-Speicher
export default {
  title: 'Auto-backup tidies up old day files',
  lead: 'The auto-backup folder no longer fills up: day files older than 14 days are removed, the newest backup always stays.',
  points: [{ text: 'The auto-backup keeps the last 14 day files and removes older ones; «latest» and every file with another name stay', go: { href: '#/me/data', where: 'Me › Data and backup › Auto-backup to a folder.' } }],
  small: [],
  test: [
    'Open Me › Data and backup on a computer with a chosen auto-backup folder: under «Auto-backup to a folder» a line says that day files older than 14 days are removed.',
    'Look into the folder after the next backup: files named pack-generator-YYYY-MM-DD.json older than 14 days are gone, pack-generator-latest.json is there with today\'s time.',
  ],
  since: [],
  de: {
    'Auto-backup tidies up old day files': 'Das Auto-Backup räumt alte Tagesdateien weg',
    'The auto-backup folder no longer fills up: day files older than 14 days are removed, the newest backup always stays.': 'Der Auto-Backup-Ordner läuft nicht mehr voll: Tagesdateien, die älter als 14 Tage sind, werden gelöscht, das neueste Backup bleibt immer.',
    'The auto-backup keeps the last 14 day files and removes older ones; «latest» and every file with another name stay': 'Das Auto-Backup behält die letzten 14 Tagesdateien und löscht ältere; «latest» und jede Datei mit anderem Namen bleiben',
    'Me › Data and backup › Auto-backup to a folder.': 'Ich › Daten und Backup › Auto-Backup in einen Ordner.',
    'Open Me › Data and backup on a computer with a chosen auto-backup folder: under «Auto-backup to a folder» a line says that day files older than 14 days are removed.': 'Öffne Ich › Daten und Backup an einem Computer mit gewähltem Auto-Backup-Ordner: unter «Auto-Backup in einen Ordner» sagt eine Zeile, dass Tagesdateien älter als 14 Tage weggeräumt werden.',
    "Look into the folder after the next backup: files named pack-generator-YYYY-MM-DD.json older than 14 days are gone, pack-generator-latest.json is there with today's time.": 'Sieh nach dem nächsten Backup in den Ordner: Dateien «pack-generator-JJJJ-MM-TT.json», die älter als 14 Tage sind, sind weg, «pack-generator-latest.json» ist mit der heutigen Uhrzeit da.',
  },
};
