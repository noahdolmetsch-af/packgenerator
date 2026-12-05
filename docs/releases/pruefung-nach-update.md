# Nach dem Aktualisieren nur die berührten Handy-Tests

PR (Nummer steht im PR) · 05.12.2026 · Auftrag: Noah 05.12.2026 17:34 (Thread «App doppelt so schnell machen»)

## Was ist neu
- `scripts/ci-scope.mjs` und `.github/workflows/deploy.yml`: Wird ein grüner PR auf den neuesten `main` gebracht, laufen die Handy-Tests danach nur noch für die Seiten, die dieses Update berührt, nicht mehr für alle Seiten des PR. Ziel: ein PR geht in etwa 10 statt 25 Minuten online.
- `docs/regeln.md` Block 7, `CLAUDE.md` und `docs/tests.md` nennen die Regel mit ihren Bedingungen.
- Nichts Sichtbares geändert, nur die Prüfung. **Sie ist beim Merge noch aus** (Noah «2a»): erst wenn die Repository-Variable `PRUEFUNG_NACH_UPDATE` auf `an` steht, wirkt sie; das geschieht, wenn der Nachtlauf wieder grün ist.

## Was fällt weg oder rutscht tiefer
- nichts. Die Prüfung beim ersten Push, bei jeder eigenen Änderung des PR, bei schweren PRs und bei schweren Änderungen von `main` bleibt wie bisher. Kein Test wird gelockert.

## Selbst entschieden
- Docs-, News-, Text- und Unit-Test-Dateien von `main` lösen am Handy nichts aus, genau wie sie es schon bei einem eigenen PR tun («Texte lösen nichts aus»).
- Bringt `main` eine Startdatei oder einen Stil, läuft nur der Kern (wie bei jedem PR), nicht alle Seiten des PR; das ist dieselbe Regel wie für eigene Änderungen.
- Schlägt die Abfrage von GitHub fehl, läuft die bisherige Auswahl (sichere Seite).
- Keine News-Datei, weil nichts Sichtbares.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 05.12.2026: Nach dem Aktualisieren nur die berührten Handy-Tests – siehe `docs/decisions/pruefung-nach-update.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App.
2. Erst nach dem Einschalten (Variable `PRUEFUNG_NACH_UPDATE` = `an`): beim nächsten PR, den der Bündler auf den neuesten `main` bringt, steht im Lauf «e2e (phone)» beim Schritt «scope» «update=yes» und die Zahl der Tests, die laufen. Vorher steht dort nichts davon.
