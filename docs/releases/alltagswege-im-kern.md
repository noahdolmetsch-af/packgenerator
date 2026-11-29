# Alltagswege laufen in jedem PR

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «1-8» 26.11.2026, «3a» (Thread «Tests auf den neuen App-Stand bringen», Schritt 2 und 5)

Nichts Sichtbares geändert, nur die Auswahl der Browser-Tests in einem PR und je eine Kopfzeile in sieben Testdateien.

## Was ist neu
- Die sieben Alltagswege (`tests/e2e/alltagsweg-*.spec.js`: Morgen, Tag planen, Wi gaht's, Auswerten, Suchen, Challenge und Meditation, Alles selbst ändern) stehen in `CORE_SPECS` (`scripts/ci-scope.mjs`). Damit laufen sie bei jedem PR mit App-Code, nicht erst im Nachtlauf. Ein Umbau auf einer Seite, der einen Weg über mehrere Orte bricht, wird so im PR rot.
- `tests/ci-scope.test.js` prüft, dass jede Datei `alltagsweg-*.spec.js` im Kern steht.
- Jede der sieben Dateien nennt in der zweiten Zeile `// Bereich: Ganze App` (Hürde aus Schritt 4, PR 1881).
- `docs/tests.md`: Schritte 5 und 7 stehen als erledigt (PR 1803, PR 1807).

## Was fällt weg
Nichts. Es laufen im PR mehr Tests, nie weniger.

## Selbst entschieden
- Nur die sieben neuen Wege kommen in den Kern, nicht die fünf Durchspiele (`ablauf-*`): `flow.spec.js` ist schon im Kern, die anderen vier laufen weiter, wenn ihre Seiten berührt sind.
- Kosten: etwa 3 bis 4 Minuten mehr je PR mit App-Code (Noah «3a»); jeder Weg läuft rund 5 bis 10 Sekunden, der Rest ist Start und Aufbau.
- Der PR zählt als «Schwer» (Datei unter `scripts/`): `e2e (phone)` bleibt rot, bis der Bündler «voll» setzt.

## Prüfschritte (nach dem Merge)
1. `node scripts/ci-scope.mjs main` in einem PR mit einer einzelnen Seite nennt die sieben `alltagsweg-`-Dateien unter `specs=`.
2. Der Nachtlauf bleibt grün.
