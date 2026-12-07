# Haupt-Zweig rot: das Bild der Prüfläufe passt wieder zu Playwright

Auftrag: Reparatur mit Vorrang (main war im Teil «build» rot, nachdem die gesammelte Bibliotheken-Erneuerung PR 2165 `@playwright/test` auf 1.65.2 angehoben hatte, die Prüf-Workflows aber noch das Bild 1.65.1 nannten). Nichts Sichtbares in der App.

## Was ist neu
- `.github/workflows/deploy.yml`, `volle-pruefung.yml`, `impeccable-nacht.yml`: das Playwright-Bild der Browser-Läufe heisst jetzt `v1.65.2-noble`, wie `@playwright/test` in `package.json`. Die zwei Wächter `tests/ci-image.test.js` und `tests/impeccable-bericht.test.js` sind wieder grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Workflow wurde nur um die Versionsnummer des Bildes geändert, sonst nichts; kein Test gelockert.
- Weil Workflow-Dateien betroffen sind, gilt der PR als «schwer» (alle fünf Teile mit `voll`).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die Prüfläufe laufen mit dem Bild 1.65.2 und der Teil «build» ist grün.
