// Backup-Datei nicht lesbar: der Grund steht dabei (Noah 19.12.2026, Handy las die Datei nicht)
export default {
  title: 'A backup file that cannot be read says why',
  lead: 'When a backup file cannot be read, the app now says why: cut off, not openable on this device, or too big for the free memory.',
  points: [{ text: 'Me › Data and backup: «Import backup» and «Check backup» name the reason when a file cannot be read, with a hint what to do', go: { href: '#/me/data', where: 'Me › Data and backup › Backup file.' } }],
  small: [],
  test: [
    'Open Me › Data and backup › Backup file and tap «Import backup».',
    'Choose a file that is no backup, for example a photo: the app says that the file could not be read. A backup file that works shows its preview as before.',
  ],
  since: [],
  de: {
    'A backup file that cannot be read says why': 'Eine Backup-Datei, die nicht lesbar ist, sagt warum',
    'When a backup file cannot be read, the app now says why: cut off, not openable on this device, or too big for the free memory.': 'Lässt sich eine Backup-Datei nicht lesen, sagt die App jetzt warum: abgeschnitten, auf diesem Gerät nicht zu öffnen oder zu gross für den freien Arbeitsspeicher.',
    'Me › Data and backup: «Import backup» and «Check backup» name the reason when a file cannot be read, with a hint what to do': 'Ich › Daten und Backup: «Backup importieren» und «Backup prüfen» nennen den Grund, wenn eine Datei nicht lesbar ist, mit einem Hinweis, was zu tun ist',
    'Me › Data and backup › Backup file.': 'Ich › Daten und Backup › Backup-Datei.',
    'Open Me › Data and backup › Backup file and tap «Import backup».': 'Öffne Ich › Daten und Backup › Backup-Datei und tippe «Backup importieren».',
    'Choose a file that is no backup, for example a photo: the app says that the file could not be read. A backup file that works shows its preview as before.': 'Wähle eine Datei, die kein Backup ist, zum Beispiel ein Foto: Die App sagt, dass die Datei nicht gelesen werden konnte. Eine Backup-Datei, die geht, zeigt ihre Vorschau wie bisher.',
  },
};
