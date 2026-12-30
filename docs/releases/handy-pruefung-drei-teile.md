# Prüfung: die volle Handy-Prüfung läuft in drei Teilen statt fünf

PR #2795 · 29.12.2026 · Auftrag: Noah «ja» (29.12. 21:37) und «Auf drei Teile» (Entscheid-Karte, 23:12)

## Was ist neu
Nichts Sichtbares in der App, nur die Prüfung auf GitHub (`.github/workflows/deploy.yml`, `scripts/ci-scope.mjs`). Workflow-Änderung mit Noahs Ja.

- **Warum:** GitHub gibt nur etwa 20 Rechner gleichzeitig. Eine volle Prüfung nahm 7 (Bau, Computer, fünf Handy-Teile). Mit drei Handy-Teilen sind es 5; drei volle Prüfungen brauchen 15 und haben sicher Platz.
- **Neu:** Der Modus «alles» startet die Handy-Teile 1 bis 3 (`--shard=n/3`), nicht mehr 1 bis 5. Kleine Prüfungen nehmen weiterhin einen Teil je 20 Tests, aber höchstens drei. Die Teile eines vollen Laufs dauern etwa 60 bis 80 Minuten (vorher 24 bis 54, gemessen an Lauf 52596284584: 35, 34, 54, 29, 24 Minuten); das Zeitlimit des Jobs steigt deshalb von 70 auf 120 Minuten.
- `tests/ci-image.test.js` prüft, dass die Liste der Teile, die Obergrenze im Skript und `--shard=n/3` übereinstimmen und das Zeitlimit genug Platz hat; `tests/ci-scope.test.js` ist auf höchstens drei Teile angepasst.

## Was fällt weg oder rutscht tiefer
- Nichts: keine Prüfung entfällt und kein Test wird gelockert; dieselben Tests laufen auf weniger Rechnern. Ein voller Lauf braucht dadurch länger bis zum Ergebnis (etwa 60 bis 80 statt bis 54 Minuten).

## Selbst entschieden
- Zeitlimit des Jobs auf 120 Minuten (vorher 70): ein Rechner-Limit, kein Test-Limit; beim jetzigen Messwert (längster Teil 54 Minuten bei fünf Teilen, zusammen etwa 176 Minuten) bleibt auch ein langsamer Teil darunter.
- Die Nachtläufe bleiben unverändert.

## Entscheide (eigene Datei `docs/decisions/handy-pruefung-drei-teile.md`)
- 29.12.2026: drei Handy-Teile statt fünf (Noah «Auf drei Teile»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge)
Nichts von Hand. Beim ersten vollen Lauf (Label `voll`): drei Handy-Teile starten, jeder endet unter dem Zeitlimit; die Laufzeit des längsten Teils beim Bündler und im Memo festhalten. Liegt ein Teil über etwa 100 Minuten, die Aufteilung der Tests zwischen den Teilen prüfen.
