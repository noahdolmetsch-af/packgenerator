# Backup-Datei ohne Einrückungen

19.12.2026 · Noah «1a» (Antwort auf: «Backup-Datei kleiner schreiben: a) nur ohne Einrückungen, 147 → 44 MB, b) zusätzlich gepackt»), Thread «App kleiner und schlanker machen»

- Gemessen am Backup vom 18.12.2026: 44 MB echte Daten, aber 147 MB Datei, weil `backupText` mit `JSON.stringify(…, null, 2)` schrieb. Ohne Einrückungen sind es 44 MB (gepackt wären es 17 MB; das wählte Noah nicht).
- **Entscheid:** Download, Teilen und Auto-Backup-Ordner schreiben ohne Einrückungen (`backupText` in `src/lib/backupcrypt.js`). Der Inhalt ist derselbe JSON-Text; Dateien von früher (mit Einrückungen) lassen sich unverändert laden, gesperrte wie ungesperrte.
- Nebenwirkung: Der Text, den die App im Speicher zusammenbaut, ist 3-mal kürzer (am Handy weniger Gefahr, dass beim Schreiben der Speicher ausgeht).
- Daten-Ausnahme: Noah hat Ja gesagt; getestet mit `tests/backup-kompakt.test.js` und mit der Kopie seines Backups vom 18.12.2026 (nur privat, gleicher Inhalt nach dem Einlesen).
