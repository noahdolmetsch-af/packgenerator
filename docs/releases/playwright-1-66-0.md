# Reparatur: Playwright wieder auf 1.66.0 (main rot)

PR 2632 · 22.12.2026 · Auftrag: Koordinator (dringende Reparatur nach Dependabot-PR 2631)

## Was ist neu
- `@playwright/test` (und damit `playwright` und `playwright-core` im Lock) steht wieder auf genau 1.66.0, wie das Bild `mcr.microsoft.com/playwright:v1.66.0-noble` der CI. Die anderen Bibliotheken aus dem Sammel-PR 2631 (read-excel-file, svelte, vite, lucide, maplibre-gl) bleiben auf dem neuen Stand.
- Grund: 2631 hob Playwright auf 1.66.1, die Bild-Zeilen in `deploy.yml` und `impeccable-nacht.yml` blieben auf 1.66.0; `tests/ci-image.test.js` und `tests/impeccable-bericht.test.js` waren rot.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein Workflow angefasst (Auftrag). Playwright wird nur zusammen mit dem CI-Bild angehoben: Entscheid in `docs/decisions/playwright-mit-ci-bild.md`.
- Keine neue Neuigkeit: nichts, was die App zeigt, ändert sich.

## Entscheide (eigene Datei `docs/decisions/playwright-mit-ci-bild.md`)
- 22.12.2026: Playwright-Version und CI-Bild ändern sich nur zusammen.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. `tests/ci-image.test.js` und `tests/impeccable-bericht.test.js` laufen grün, `npm ci` zieht 1.66.0.
