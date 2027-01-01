# Ablauf: neue Namen in eine eigene Datei je PR statt ans Tabellenende

PR #2878 · 01.01.2027 · Auftrag: Koordinator (Bündler-Vorschlag: `docs/namen.md` verursacht laufend Konflikte, am 01.01. bei PR 2857, 2873 und 2854 je dreimal)

## Was ist neu
Nichts Sichtbares in der App, nur der Ablauf für PRs.

- **Vorher:** Jeder PR mit einer neuen Sache hängte seine Zeile ans Ende der Tabelle in `docs/namen.md`. Zwei offene PRs trafen sich dort immer, jeder Merge brachte dem nächsten einen Konflikt.
- **Jetzt:** Ein PR legt seine Zeile in die eigene Datei `docs/namen/<name>.md` und fasst `docs/namen.md` nicht an. Dadurch kann nichts mehr am selben Ende zusammenstossen.
- **Aufräumen:** `node scripts/namen-aufraeumen.mjs` (`--pruefen` zeigt nur) übernimmt alle Dateien mit den nächsten freien Nummern in die Tabelle und löscht sie. Der Bündler oder der Regeln-Thread ruft es bei Bedarf auf.
- **Prüfung:** `tests/namen-dateien.test.js` prüft das Format jeder Datei (vier Felder, leere Nummer, Name in «…») und das Anhängen mit den Nummern.
- **Nachgeführt:** `CLAUDE.md` (Punkt «Names»), `docs/namen.md` (Regel oben) und `docs/namen/README.md`; der Landkarte der Tests (`scripts/test-landkarte.mjs`) ist die Gruppe «namen-» statt «namen-de».

## Was fällt weg oder rutscht tiefer
- Die Regel «Zeile ohne Nummer ans Ende der Tabelle und nach dem `go` nummerieren» von 06.12.2026 entfällt (ersetzt durch diese).

## Selbst entschieden
- Eine Datei je PR statt alphabetisch einsortieren: alphabetisch verteilt die Konflikte nur, eine eigene Datei vermeidet sie ganz. Begründung in `docs/decisions/namen-je-pr-datei.md`.
- Das Skript läuft nicht automatisch (kein Workflow, der in `main` schreibt).
- Keine Bilder nötig: keine Änderung an der App.

## Entscheide (für decisions.md)
- `docs/decisions/namen-je-pr-datei.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand. Beim nächsten PR mit einer neuen Sache: Zeile in `docs/namen/<name>.md`, keine Änderung an `docs/namen.md`.
