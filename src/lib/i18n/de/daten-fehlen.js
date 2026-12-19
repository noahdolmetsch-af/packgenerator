// «Deine Daten fehlen» (Noah «1-4a» 18.12.2026, der ganze Speicher des Handys war leer): Fenster, Zeile auf Heute und in Ich, Satz zum dauerhaften Speicher
export default {
  // Willkommens-Fenster, wenn dieses Gerät schon Daten hatte (src/lib/firststart/FirstStart.svelte, hadData.js)
  'Your data is missing on this device': 'Deine Daten fehlen auf diesem Gerät',
  'This device had data before, last seen on {date}. The browser has probably cleared it; no update of the app did this. Your data is safe in your last backup file.':
    'Dieses Gerät hatte schon Daten, zuletzt am {date}. Der Browser hat sie wohl gelöscht, ein Update der App war es nicht. Deine Daten liegen sicher in deiner letzten Backup-Datei.',
  'Load backup': 'Backup laden',
  'Choose your backup file («pack-generator-….json»). You see what is in it before anything is replaced.': 'Wähle deine Backup-Datei («pack-generator-….json»). Du siehst, was drin ist, bevor etwas ersetzt wird.',
  'Start new instead': 'Stattdessen neu beginnen',
  // Heute und Ich › «Wartet auf dich» (src/lib/home/zustand.js)
  'Nothing is saved outside the app yet. If the browser clears its storage, everything here is gone. One folder is enough: the app then writes the newest backup there after every change.':
    'Noch ist nichts ausserhalb der App gesichert. Räumt der Browser seinen Speicher auf, ist hier alles weg. Ein Ordner genügt: Die App schreibt dann nach jeder Änderung das neueste Backup dorthin.',
  'No backup outside the app yet': 'Noch keine Sicherung ausserhalb der App',
  'Done: the app now writes the newest backup into your folder.': 'Fertig: Die App schreibt das neueste Backup jetzt in deinen Ordner.',
  'That folder did not work. Choose another one: some system folders are not allowed.': 'Dieser Ordner hat nicht geklappt. Wähle einen anderen: Manche Systemordner sind nicht erlaubt.',
  // Ich › Daten und Backup › «Ist alles in Ordnung?»
  'The browser keeps your data for good. That does not help when you or Android clear the website data: only a backup outside the app protects you then.':
    'Der Browser behält deine Daten dauerhaft. Das hilft nicht, wenn du oder Android die Website-Daten löschen: Dann schützt dich nur ein Backup ausserhalb der App.',
  'The browser may delete your data when the device runs low on space.': 'Der Browser darf deine Daten löschen, wenn der Platz knapp wird.',
  'A backup outside the app protects you meanwhile.': 'Bis dahin schützt dich ein Backup ausserhalb der App.',
  'Put the app on your home screen (Chrome menu › Add to home screen) and use it every day: then the browser keeps the data.':
    'Lege die App auf den Startbildschirm (Chrome-Menü › Zum Startbildschirm hinzufügen) und nutze sie täglich: Dann behält der Browser die Daten.',
};
