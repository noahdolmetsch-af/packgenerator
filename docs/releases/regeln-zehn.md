# Zehn Regeln statt neun Blöcken

PR (Nummer steht im PR) · 21.12.2026 · Auftrag: Noah «1-5a» 21.12.2026 17:13, Frage 4 «b» 17:14 (Thread «Regeln vereinfachen und kürzen»)

## Was ist neu
- `docs/regeln.md` hat nur noch zehn Regeln auf einer Seite (Ziel, So schreibe ich dir, Kleinigkeiten selbst, Selbständig weiter, So geht etwas online, Was nur du auslöst, Qualität vor Tempo, Nach dem Merge, Privat/gratis/Daten sicher, Eine Quelle).
- Neu: `docs/ablauf-technik.md` mit den Abläufen für Bündler, Koordinator und Tests (verschoben aus den alten Blöcken).
- Nachtlauf: Ab zwei roten Nächten nacheinander kommen keine neuen Funktionen online, bis er grün ist.
- `tests/regeln-doku.test.js` prüft die neue Form (zehn Regeln, Datum, Quelle, höchstens zwei Sätze); `CLAUDE.md` und fünf Doku-Seiten verweisen auf «Regel N» statt «Block N».
- Regel 3 neu (Noah «1a 2a und b 3a 4a» 21.12.2026 18:13): Noah entscheidet mit; vor jedem neuen Baustein kommen 2 bis 4 Ideen als a/b/c/d, gebaut wird erst nach seiner Wahl; Reparaturen und Tests laufen ohne Frage.
- Nichts Sichtbares geändert, nur Regeln und Doku.

## Was fällt weg oder rutscht tiefer
- «Fünf Orte, ein PR pro Ort», «höchstens 5 Ort-PRs offen», «Fertige Pakete lokal abwarten», «Pushen erst mit Noahs Nachricht», der Funktionsstopp und die Ausnahme für Auswerten P0 bis P2 (Wortlaut im Archiv).
- Die Technik (Konflikt-Merge, Wächter-Runde, Testauswahl, Zahlen-Wächter) rutscht nach `docs/ablauf-technik.md`.

## Selbst entschieden
- Siehe `docs/decisions/regeln-zehn.md` und `docs/decisions/ideen-mitwirken.md` (dort auch, wie ich «2a und b» gelesen habe). Selbsterklärend-Prüfung: keine Seite der App geändert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 21.12.2026: Zehn Regeln, siehe `docs/decisions/regeln-zehn.md`
- 21.12.2026: Noah entscheidet mit, was gebaut wird, siehe `docs/decisions/ideen-mitwirken.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: zehn nummerierte Regeln, jede mit Datum und Quelle.
2. `docs/ablauf-technik.md` öffnen: die Abläufe stehen dort, ohne die Regeln zu wiederholen.
