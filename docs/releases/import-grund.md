# Backup-Datei nicht lesbar: die App nennt den Grund

PR · 19.12.2026 · Anlass: Noahs Handy war zum zweiten Mal leer (Speicher 97 % voll); «Backup importieren» sagte bei der Datei vom Vortag und der Datei von heute nur «Diese Datei konnte nicht gelesen werden», ohne Grund.

## Was ist neu
- **Grund statt immer derselbe Satz** (`src/lib/backupreaderr.js`, `readFailureText` in `DataPanel.svelte`, gilt für «Backup importieren» und «Backup prüfen»): unvollständig oder beschädigt (JSON abgeschnitten), das Gerät kann die Datei nicht öffnen (Rechte, Cloud-Datei, kein Platz), zu gross für den freien Arbeitsspeicher, sonst der alte Satz. Am Ende steht in Klammern der Name des Fehlers (z. B. `NotReadableError`), damit ein Bild genügt, um die Ursache zu sehen.

## Was fällt weg oder rutscht tiefer
- nichts. Ein Ein-Zeilen-Satz im bestehenden Meldefeld, kein neuer Block.

## Selbst entschieden
- Der Fehlername steht nur bei Fehlern, die nicht «leer» sind. Daten: keine Änderung an Schema, Tabellen oder Backup-Format; nichts wird gelesen oder geschrieben, das nicht schon so war.
