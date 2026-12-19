# Auto-Backup räumt alte Tagesdateien weg

PR · 18.12.2026 · Auftrag: Noah «1 ja» (Thread «Leere App am Handy dringend reparieren»), Anlass: Das Auto-Backup liegt jetzt in Google Drive, und jede Tagesdatei ist rund 149 MB gross (etwa 54 GB im Jahr)

## Was ist neu
- **Tagesdateien älter als 14 Tage werden gelöscht** (`pruneDayFiles`, `oldDayFiles` in `src/lib/folderBackup.js`): höchstens einmal am Tag, erst nachdem `pack-generator-latest.json` und die Tagesdatei von heute geschrieben sind. Es bleiben heute und die 13 Tage davor.
- **Nur eigene Tagesdateien**: Der Name muss genau `pack-generator-JJJJ-MM-TT.json` lauten. `…-latest.json`, Testkopien, Dateien mit Zusatz im Namen (z. B. `…-2026-12-18-920.json`), fremde Dateien und Unterordner bleiben, ebenso Daten in der Zukunft.
- **Fehler im Aufräumen** zählen nicht als Fehler des Backups: Das Backup gilt als geschrieben, der nächste Lauf versucht es wieder.
- **Ein Satz** in Ich › Daten und Backup › «Auto-Backup in einen Ordner»: «Tagesdateien, die älter als 14 Tage sind, räumt die App weg.»

## Was fällt weg oder rutscht tiefer
- Tagesdateien, die älter als 14 Tage sind, bleiben nicht mehr im Ordner (Noah: «1 ja»). Wer sie länger will, kopiert sie aus dem Ordner weg.

## Selbst entschieden
- 14 Tage als Zahl (Vorschlag an Noah, mit «ja» bestätigt). Nur ein Satz Text, kein neuer Block (Content first).
- Daten: keine Änderung an Schema, Tabellen oder Backup-Format. Gelöscht werden nur Dateien im gewählten Ordner. Getestet mit einem Ordner im Speicher (Tagesdateien, «latest», Fremdes, Unterordner, Aufräumen scheitert); Noahs Backup wird nicht angefasst.
