# Tests: Bereich «Heute» ohne alte Namen und Versionsnummern

Thread «Tests auf den neuen App-Stand bringen» · 02.12.2026 · Auftrag: Noah «1-8» 26.11.2026, Schritt 6 (Bereich für Bereich)

Nichts Sichtbares geändert, nur Dateinamen und Kopfzeilen von Testdateien.

## Was ist neu
- Sechzehn Testdateien haben `// Bereich: …` und keine Versionsnummer mehr im Kopf: dreizehn in «Heute», zwei in «Packen» (`vorlagen-lernen-erste-hilfe`, `pruefaelle-packliste`), eine in «Touren» (`schritte`).
- Sechs Dateien heissen jetzt nach dem, was sie prüfen (`aj1`, `home-0460`, `v038`, `home0460.test`, `ap25`, `pf`). Die Tabelle «alt → neu» steht in `docs/tests.md`, Abschnitt «Schritt 6».
- Verweise auf die alten Namen in anderen Tests (`clock-fixture.test.js`, `ci-scope.test.js`) und in Kommentaren sind nachgezogen; `tests/huerden-basis.json` neu geschrieben.
- Der Bereich «Heute» hat keine alte Datei mehr; insgesamt sinkt die Zahl der Dateien mit altem Namen oder Versionsnummer von 239 auf 224.

## Was fällt weg
Nichts. Keine Zeile eines Tests ist geändert.

## Selbst entschieden
- Die grossen Mischdateien (`heute-startseite`, `heute-menue-material-pflege`, `pruefaelle-packliste`) bekommen nur einen Namen, kein Aufteilen; das wäre eine eigene Frage an Noah.

## Prüfschritte (nach dem Merge)
1. `node scripts/test-landkarte.mjs` zeigt für «Heute» keine alten Dateien mehr.
2. Der Nachtlauf bleibt grün.
