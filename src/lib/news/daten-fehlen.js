// «Deine Daten fehlen» (Noah «1-4a» 18.12.2026, der Speicher des Handys war leer): the app notices it and points to the backup.
export default {
  title: 'The app notices when data is missing',
  lead: 'If the browser clears the storage of the app, it now says so and leads you to your backup, instead of welcoming you like a new user.',
  points: [
    { text: 'A phone that had data before and is empty now shows «Your data is missing on this device» with the button «Load backup»', go: { href: '#/', where: 'Shows at the start of the app when this device had data before and the database is empty now.' } },
    { text: 'On a phone without an auto-backup folder, one quiet line says that nothing is saved outside the app, with the button «Choose folder»', go: { href: '#/me', where: 'Me › «Waiting for you», and as one quiet line on Today.' } },
    { text: 'Me › Data and backup says in words whether the browser keeps your data, and what protects you if website data is cleared', go: { href: '#/me/data', where: 'Me › Data and backup › «Everything in order?».' } },
  ],
  small: [{ box: 'new', text: 'The window «Your data is missing» rests for one day when you tap «Later», not three' }],
  test: [
    'Open Me › Data and backup: under «Everything in order?» a line says whether the browser keeps your data.',
    'On a phone without an auto-backup folder open Me: under «Waiting for you» the line «No backup outside the app yet» has the button «Choose folder».',
    'Only if your data is ever missing: the start window says «Your data is missing on this device»; «Load backup» shows what is in the file before anything is replaced.',
  ],
  since: [],
  de: {
    'The app notices when data is missing': 'Die App merkt, wenn Daten fehlen',
    'If the browser clears the storage of the app, it now says so and leads you to your backup, instead of welcoming you like a new user.': 'Löscht der Browser den Speicher der App, sagt sie es jetzt und führt dich zu deinem Backup, statt dich wie einen neuen Nutzer zu begrüssen.',
    'A phone that had data before and is empty now shows «Your data is missing on this device» with the button «Load backup»': 'Ein Handy, das schon Daten hatte und jetzt leer ist, zeigt «Deine Daten fehlen auf diesem Gerät» mit dem Knopf «Backup laden»',
    'Shows at the start of the app when this device had data before and the database is empty now.': 'Erscheint beim Start der App, wenn dieses Gerät schon Daten hatte und die Datenbank jetzt leer ist.',
    'On a phone without an auto-backup folder, one quiet line says that nothing is saved outside the app, with the button «Choose folder»': 'Auf einem Handy ohne Auto-Backup-Ordner sagt eine ruhige Zeile, dass nichts ausserhalb der App gesichert ist, mit dem Knopf «Ordner wählen»',
    'Me › «Waiting for you», and as one quiet line on Today.': 'Ich › «Wartet auf dich», und als eine ruhige Zeile auf Heute.',
    'Me › Data and backup says in words whether the browser keeps your data, and what protects you if website data is cleared': 'Ich › Daten und Backup sagt in Worten, ob der Browser deine Daten behält, und was dich schützt, wenn Website-Daten gelöscht werden',
    'Me › Data and backup › «Everything in order?».': 'Ich › Daten und Backup › «Ist alles in Ordnung?».',
    'The window «Your data is missing» rests for one day when you tap «Later», not three': 'Das Fenster «Deine Daten fehlen» ruht einen Tag, wenn du «Später» tippst, nicht drei',
    'Open Me › Data and backup: under «Everything in order?» a line says whether the browser keeps your data.': 'Öffne Ich › Daten und Backup: unter «Ist alles in Ordnung?» sagt eine Zeile, ob der Browser deine Daten behält.',
    'On a phone without an auto-backup folder open Me: under «Waiting for you» the line «No backup outside the app yet» has the button «Choose folder».': 'Öffne Ich auf einem Handy ohne Auto-Backup-Ordner: unter «Wartet auf dich» hat die Zeile «Noch keine Sicherung ausserhalb der App» den Knopf «Ordner wählen».',
    'Only if your data is ever missing: the start window says «Your data is missing on this device»; «Load backup» shows what is in the file before anything is replaced.': 'Nur wenn deine Daten einmal fehlen: Das Startfenster sagt «Deine Daten fehlen auf diesem Gerät»; «Backup laden» zeigt, was in der Datei steht, bevor etwas ersetzt wird.',
  },
};
