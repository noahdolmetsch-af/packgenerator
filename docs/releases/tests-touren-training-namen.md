# Tests: Touren und Training ohne alte Namen und Versionsnummern

Thread «Tests auf den neuen App-Stand bringen» · 02.12.2026 · Auftrag: Noah «1-8» 26.11.2026, Schritt 6 (Bereich für Bereich)

Nichts Sichtbares geändert, nur Dateinamen, Kopfzeilen und eine Zeile auf der Wackelliste.

## Was ist neu
- Dreissig Testdateien haben `// Bereich: …` und keine Versionsnummer mehr im Kopf: Touren (14), Training, Woche und Challenge (14), dazu `seiten-320-passen` (Aussehen und Bedienung) und `velo-problem-diktat-suche` (Velos und Pflege).
- Sieben Dateien heissen jetzt nach dem, was sie prüfen (`at1`, `sn4g`, `trips0301.test`, `v0510`, `ws6-erholung`, `etappe6-320`, `v0461`). Die Tabelle «alt → neu» steht in `docs/tests.md`, Abschnitt «Schritt 6». Verweise in Kommentaren anderer Tests sind nachgezogen, `tests/huerden-basis.json` ist neu geschrieben.
- Die Bereiche Touren und Training, Woche und Challenge haben keine alte Datei mehr; insgesamt sinkt die Zahl der Dateien mit altem Namen oder Versionsnummer von 224 auf 193.
- `docs/wackelliste.md`: eine Zeile «beobachten» für fünf Handy-Tests, die im Prüflauf von PR 2003 einmal rot waren und im Neustart grün (mein-tag Ziehen, packenstrom, pinmarks, PF15 und PF16 der Packliste).

## Was fällt weg
Nichts. Keine Zeile eines Tests ist geändert.

## Selbst entschieden
- Die drei festen Wartezeiten in `seiten-320-passen.spec.js` (früher `etappe6-320`) bleiben, wie sie waren; die Zahl in der Basis ändert sich nicht (es wurde nur umbenannt).
- Die Wackel-Einträge stehen hier statt in PR 2003, damit PR 2003 nach seinem grünen Lauf nicht neu starten musste.

## Prüfschritte (nach dem Merge)
1. `node scripts/test-landkarte.mjs` zeigt für Touren und Training keine alten Dateien mehr.
2. Der Nachtlauf bleibt grün.
