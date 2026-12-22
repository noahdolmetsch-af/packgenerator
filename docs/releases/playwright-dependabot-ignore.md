# Dependabot schlägt Playwright nicht mehr allein vor

PR 2632 · 22.12.2026 · Auftrag: Koordinator (nach der Reparatur zu Dependabot-PR 2631)

## Was ist neu
- `.github/dependabot.yml`: für `@playwright/test` gibt es keinen automatischen Vorschlag mehr (`ignore`). Grund: Dependabot hob Playwright in PR 2631 allein auf 1.66.1, das CI-Bild blieb auf 1.66.0, main wurde rot.
- Playwright wird nur noch von Hand angehoben, in einem PR zusammen mit dem Bild `mcr.microsoft.com/playwright:v…-noble` (`deploy.yml`, `volle-pruefung.yml`, `impeccable-nacht.yml`); `tests/ci-image.test.js` prüft das.

## Was fällt weg oder rutscht tiefer
- Automatische Playwright-Updates fallen weg. Alle anderen Bibliotheken und alle Actions bleiben im Dependabot-Sammel-PR.

## Selbst entschieden
- Nur `@playwright/test` ist eingetragen (`playwright` und `playwright-core` sind keine eigenen Abhängigkeiten, sie folgen dem Lock). Kein Workflow angefasst.

## Entscheide
- 22.12.2026: siehe `docs/decisions/playwright-mit-ci-bild.md` (Reparatur-PR 1.66.0).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Der nächste Dependabot-Sammel-PR (04:00 Zürich) enthält kein `@playwright/test`.
