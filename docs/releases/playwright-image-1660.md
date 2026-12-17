# Bibliotheken-Erneuerung: das Bild der Prüfläufe passt zu Playwright 1.66.0

Auftrag: Wächter-Reparatur (Noah 17.12.2026 «Ja, anheben»). Die gesammelte Bibliotheken-Erneuerung hebt `@playwright/test` auf 1.66.0, die Prüf-Workflows nannten noch das Bild 1.65.2. Nichts Sichtbares in der App.

## Was ist neu
- `.github/workflows/deploy.yml`, `volle-pruefung.yml`, `impeccable-nacht.yml`: das Playwright-Bild der Browser-Läufe heisst jetzt `v1.66.0-noble`, wie `@playwright/test` in `package.json`. Die zwei Wächter `tests/ci-image.test.js` und `tests/impeccable-bericht.test.js` werden wieder grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur die Versionsnummer des Bildes geändert, kein Test gelockert.
- Weil Workflow-Dateien betroffen sind, gilt der PR als «schwer» (alle fünf Teile mit `voll`).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die Prüfläufe laufen mit dem Bild 1.66.0 und der Teil «build» ist grün.
