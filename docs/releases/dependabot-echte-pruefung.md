# Dependabot: Update erst nach den echten Tests

PR 2634 · 22.12.2026 · Auftrag: Noah «Dependapot verbessern» (via Koordinator, Variante a)

## Was ist neu
- `.github/workflows/dependabot-automerge.yml`: ein Bibliotheken-Update von Dependabot wird erst gemergt, wenn `build` und `e2e (desktop)` des Kopf-Commits mit «success» fertig sind. Übersprungene Läufe (die «labeled»-Läufe von `deploy.yml`) zählen nicht mehr. Ist ein echter Lauf rot, bleibt der PR offen, und der Job meldet es rot.
- Vorher stellte der Job `gh pr merge --auto` ein; mit übersprungenen Checks mergte GitHub sofort (PR 2631, Playwright 1.66.1, main rot).
- `tests/dependabot-automerge.test.js`: prüft, dass kein `--auto` mehr drinsteht, `check-runs` mit «success» verlangt wird und `deploy.yml` danach auf main gestartet wird.

## Was fällt weg oder rutscht tiefer
- Die Updates kommen später online (nach ca. 25 Minuten statt sofort), dafür geprüft.

## Selbst entschieden
- `e2e (phone)` wird nicht verlangt (ohne Etikett «ok» läuft es bei Dependabot nie, wie bisher). Wer es zusätzlich will: Etikett «ok» setzen.
- Wartezeit höchstens 110 Minuten, wie bisher.

## Entscheide (eigene Datei `docs/decisions/dependabot-echte-pruefung.md`)
- 22.12.2026: Noah «Dependapot verbessern», Variante a.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Der nächste Dependabot-PR (04:00 Zürich): «Dependabot auto-merge» wartet; erst nach grünen `build` und `e2e (desktop)` steht «merged after the real checks» im Log und der PR ist gemergt.
2. Ein roter Dependabot-PR bleibt offen.
