// «Das darf nicht wieder passieren» (Noah «1a 2a 3a» 19.12.2026): Weg zurück im Willkommen, Code als Datei, grosse Backups in Stücken
export default {
  title: 'If a device ever loses its data',
  lead: 'The start window always shows how to get your data back, the sync code can be kept as a file, and big backups are read in pieces.',
  points: [
    { text: 'The start window offers «Connect with a code» and «Load backup» first, also on a device that never held data', go: { href: '#/', where: 'Only on a new or emptied device: the start window.' } },
    { text: 'After pairing, you can keep the code as a file outside the app and choose that file again later', go: { href: '#/me/data', where: 'Me › Data and backup › Phone and computer.' } },
    { text: 'Big backup files (over 16 MB) are read in small pieces, so a phone can import them', go: { href: '#/me/data', where: 'Me › Data and backup › Backup file.' } },
  ],
  small: [],
  test: [
    'Open Me › Data and backup › Phone and computer, pair a device with a code: the card «Keep the code outside the app» appears. Tap «Save code as file».',
    'Switch sync off, tap «I have a code» and «Choose code file»: the file you saved fills the code field.',
    'Me › Data and backup › Backup file › «Import backup»: choose a backup, its preview shows as before.',
  ],
  since: [],
  de: {
    'If a device ever loses its data': 'Wenn ein Gerät einmal seine Daten verliert',
    'The start window always shows how to get your data back, the sync code can be kept as a file, and big backups are read in pieces.': 'Das Startfenster zeigt immer, wie du deine Daten zurückholst, der Abgleich-Code lässt sich als Datei aufbewahren, und grosse Backups werden in Stücken gelesen.',
    'The start window offers «Connect with a code» and «Load backup» first, also on a device that never held data': 'Das Startfenster bietet zuerst «Mit Code koppeln» und «Backup laden» an, auch auf einem Gerät, das nie Daten hatte',
    'Only on a new or emptied device: the start window.': 'Nur auf einem neuen oder geleerten Gerät: das Startfenster.',
    'After pairing, you can keep the code as a file outside the app and choose that file again later': 'Nach dem Koppeln kannst du den Code als Datei ausserhalb der App aufbewahren und die Datei später wieder wählen',
    'Me › Data and backup › Phone and computer.': 'Ich › Daten und Backup › Handy und Computer.',
    'Big backup files (over 16 MB) are read in small pieces, so a phone can import them': 'Grosse Backup-Dateien (über 16 MB) werden in kleinen Stücken gelesen, damit ein Handy sie importieren kann',
    'Me › Data and backup › Backup file.': 'Ich › Daten und Backup › Backup-Datei.',
    'Open Me › Data and backup › Phone and computer, pair a device with a code: the card «Keep the code outside the app» appears. Tap «Save code as file».': 'Öffne Ich › Daten und Backup › Handy und Computer und koppel ein Gerät mit einem Code: Die Karte «Den Code ausserhalb der App aufbewahren» erscheint. Tippe «Code als Datei sichern».',
    'Switch sync off, tap «I have a code» and «Choose code file»: the file you saved fills the code field.': 'Schalte den Abgleich aus, tippe «Ich habe einen Code» und «Code-Datei wählen»: Die gesicherte Datei füllt das Codefeld.',
    'Me › Data and backup › Backup file › «Import backup»: choose a backup, its preview shows as before.': 'Ich › Daten und Backup › Backup-Datei › «Backup importieren»: Wähle ein Backup, die Vorschau erscheint wie bisher.',
  },
};
