# Kleine PRs nur betroffene Tests, Bilder-Freigabe gilt als «ok»

07.12.2026 · Quelle: Noah «1a 2a» 07.12.2026 23:12 (vom Koordinator weitergegeben; Thread «Regeln und Anweisungen auf neuen Stand bringen» trägt die Regeln ein). Grund laut Koordinator: Der Weg eines PR ist langsam (volle Prüfung 25 bis 30 Minuten, eine Spur, zwei Freigaben hintereinander).

## Was gilt

- **1a:** Kleine PRs laufen nur durch die betroffenen Tests (Wächter, Kern, Tests der berührten Seiten); die volle Prüfung läuft nachts über alles. Schwere PRs (Daten, Backup, Sync, Speicher, `api/`, Build- und Workflow-Dateien) bleiben voll geprüft, mit Label «voll».
- **2a:** Noahs geschriebene Bilder-Freigabe im Thread gilt zugleich als «ok» für den PR. Er schreibt nicht mehr getrennt «ok NNNN».

## Selbst entschieden

- Die Regel 1a gilt seit 22.11.2026 schon (`docs/decisions/ci-kleine-pr-schnell.md`, `scripts/ci-scope.mjs`); ich habe sie in Block 7 sichtbar gemacht. Soll die Prüfung noch kürzer werden als heute (zum Beispiel nur Wächter), ist das Sache des Test-Threads und braucht eine eigene Änderung an `scripts/ci-scope.mjs`; hier steht nur die Regel.
- Die Daten-Ausnahme (vorher Noah fragen) bleibt: Eine Bilder-Freigabe ersetzt sie nicht.
- Zu 2a: Die Regel macht aus der Bilder-Freigabe das «ok». Wer das Label `ok` setzt, ist weiter der Bündler.
