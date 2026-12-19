# Das darf nicht wieder passieren: Code-Datei, Wege zurück, grosse Backups

PR · 19.12.2026 · Anlass: Noahs Handy war zum zweiten Mal leer; die Merker waren diesmal auch weg, und die 150-MB-Backup-Datei liess sich am Handy nicht importieren.

## Was ist neu
- **Willkommen zeigt immer den Weg zurück** (`FirstStart.svelte`): «Mit Code koppeln» und «Backup laden» stehen in beiden Fenstern, auch auf einem Gerät ohne Merker.
- **Code als Datei** (`SyncPanel.svelte`): nach dem Koppeln der Vorschlag «Den Code ausserhalb der App aufbewahren»; unter «Ich habe einen Code» die Wahl «Code-Datei wählen».
- **Grosse Backup-Dateien in Stücken** (`src/lib/backupstream.js`): ab 16 MB liest die App 4 MB auf einmal und verarbeitet Zeile für Zeile, ohne die ganze Datei als einen Text im Speicher.

## Was fällt weg oder rutscht tiefer
- Die leise Zeile «Ich nutze die App schon auf einem anderen Gerät» unten im Willkommen-Fenster steht jetzt als Überschrift der beiden Knöpfe oben. Sonst nichts.

## Selbst entschieden
- Im gewöhnlichen Willkommen-Fenster stehen die Knöpfe unter dem Leitsatz, nicht über ihm, damit neue Nutzer zuerst lesen, worum es geht. Keine Änderung an Schema, Tabellen oder Backup-Format; die Datei wird nur anders gelesen.
