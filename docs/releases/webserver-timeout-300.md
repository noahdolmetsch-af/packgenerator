# Testserver-Zeitlimit: 300 statt 180 Sekunden

PR #PRNR · 30.11.2026 · Auftrag: Noah «a» (Entscheidungskarte, 30.11.2026 16:35); Bündler-Hinweis auf gehäufte Zeitlimits (1899, 1914, 1915)

## Was ist neu
- Nichts Sichtbares geändert, nur `playwright.config.js`: Der Start des Testservers (App bauen und Vorschau starten) darf 300 statt 180 Sekunden dauern.
- Messung vom 30.11.: guter Lauf Bauen 110 s, Server bereit nach 156 s (24 s Reserve); langsamer Lauf Bauen 170 s, dann Zeitlimit, ohne dass ein Test lief.
- `docs/decisions/webserver-timeout-300.md`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Nur die Zahl und ein Kommentar mit der Messung; kein Umbau des Ablaufs (Variante b, einmal bauen und teilen, bleibt offen).
- «Schwer» (Datei `playwright.config.js`): Label «voll» vor dem Merge, nach dem letzten Push.

## Entscheide
- `docs/decisions/webserver-timeout-300.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
