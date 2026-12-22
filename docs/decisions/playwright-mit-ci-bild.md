# Playwright nur zusammen mit dem CI-Bild anheben

- 22.12.2026, Reparatur nach Dependabot-PR 2631 (main rot, `tests/ci-image.test.js` und `tests/impeccable-bericht.test.js`): `@playwright/test` steht in `package.json` auf genau 1.66.0, passend zum Bild `mcr.microsoft.com/playwright:v1.66.0-noble` in `deploy.yml` (zwei Stellen), `volle-pruefung.yml` (drei Stellen) und `impeccable-nacht.yml`.
- Regel: die Playwright-Version und das Bild der CI ändern sich immer im selben PR (Version in `package.json` und `package-lock.json`, danach die Bild-Zeilen in allen Workflows; `tests/ci-image.test.js` prüft das). Ein Dependabot-PR, der nur die Version hebt, macht main rot.
