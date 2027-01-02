# Neue Namen: eine Datei je PR statt eine Zeile am Tabellenende

01.01.2027 · Quelle: Vorschlag des Bündlers (Konflikte in `docs/namen.md`: PR 2857, 2873 und 2854 stiessen am 01.01. je dreimal zusammen), über den Koordinator als Reparatur-Auftrag an den Thread «Tests auf den neuen App-Stand bringen». Ablauf ohne sichtbare Änderung in der App: entschieden vom Thread, «Ändern» von Noah stoppt es.

## Regel

Ein PR schreibt die Zeile einer neuen Sache **nicht** mehr ans Ende von `docs/namen.md`, sondern in eine eigene Datei `docs/namen/<name>.md` (gleicher Name wie die Release-Datei; Aufbau in `docs/namen/README.md`). Die Nummern vergibt das Aufräum-Skript `node scripts/namen-aufraeumen.mjs`, wenn die Dateien in die Tabelle übernommen werden (Bündler oder Regeln-Thread, nie in einem PR). `tests/namen-dateien.test.js` prüft, dass jede Datei das Format hat.

## Warum diese Lösung

- **Alphabetisch einsortieren** hätte die Konflikte nur verteilt: zwei PRs, die neben derselben Nachbarzeile einsortieren, stossen weiter zusammen, und die Tabelle ist nicht nach Alphabet geordnet.
- **Eine Datei je PR** kann nie im selben Text kollidieren (jeder PR legt eine neue Datei an), braucht keine Abstimmung zwischen PRs und kein Zusammenführen beim Bauen. Die Tabelle bleibt die eine Liste; das Skript übernimmt die Dateien später in einem Schritt.
- Das ersetzt die Regel von 06.12.2026 («Zeile ohne Nummer ans Ende, Nummer nach dem `go`», `docs/decisions/namen-nummer-spaet.md`); deren Ziel (keine doppelten Nummern) erfüllt das Skript, weil nur es Nummern vergibt.

## Selbst entschieden

- Die Regel steht in `CLAUDE.md` beim Punkt «Names», nicht in `docs/regeln.md`: sie ist eine technische Handhabung einer Datei, keine Arbeitsregel mit Verlauf (wie schon bei `namen-nummer-spaet.md`).
- Bestehende Zeilen ohne Nummer in der Tabelle bleiben, wie sie sind; das Skript nummeriert nur, was es übernimmt (ab der höchsten vergebenen Nummer).
- Das Skript läuft nicht von selbst (kein Workflow, der in `main` schreibt): wer es will, ruft es auf und macht daraus einen kleinen Doku-PR.
