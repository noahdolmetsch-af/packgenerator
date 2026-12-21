# Nachttest: die App wird nur einmal gebaut

PR 2591 · 21.12.2026 · Auftrag: Noah «b ja» und «priorisiert» (Thread «Wackel-Tests zuverlässig machen»)

## Was ist neu
- `volle-pruefung.yml` (Nachtlauf und «Run workflow»): ein neuer Job «build» baut die App einmal (`npm run build`, ohne Container) und legt `dist` als Artefakt «app-dist» ab (1 Tag). Die Teile `e2e-part`, `gesamttest` und `ausprobieren` laden es und starten nur noch den Vorschau-Server (`E2E_PREBUILT=1`).
- `playwright.config.js`: mit `E2E_PREBUILT` startet der webServer nur `vite preview`; ohne die Variable baut er wie bisher selbst (Frist seit PR 2591 480 s).
- Grund: der Bau steckte in der Frist des webServers (300 s). Auf einem langsamen Läufer reichte sie nicht, Teile liefen nie (3 von 4 Nächten, zuletzt 19./20. und 20./21.12.), und die Nacht zählte nicht als grün.
- Zurück zum alten Weg: Repository-Variable `NACHT_EIN_BAU` auf `aus` setzen (GitHub › Settings › Secrets and variables › Actions › Variables). Dann wird «build» übersprungen und jeder Teil baut selbst. Gleiches gilt automatisch, wenn «build» fehlschlägt oder das Artefakt fehlt: die Teile laufen trotzdem (`!cancelled()`, Download mit `continue-on-error`).
- `tests/ci-image.test.js`: die Prüfung «jeder Job wartet auf den Wächter» kennt jetzt `needs: [guard, build]`; neue Prüfungen für den Build-Job, die Schalter und die Konfiguration.

## Was fällt weg oder rutscht tiefer
- nichts. Die Tests, ihre Frist und ihre Reihenfolge bleiben gleich; nur der Bau wandert vor die Teile.

## Selbst entschieden
- «build» läuft ohne das Playwright-Container-Image (der Bau braucht keinen Browser; `tests/ci-image.test.js` zählt genau 3 Image-Zeilen).
- `fetch-depth: 0` im Bau, weil `scripts/news.mjs` die Versionen aus der Merge-Reihenfolge nimmt.
- Artefakt nur 1 Tag (kostet nichts, kleiner Speicher; `dist` ca. 46 MB).
- Der Bericht («report») bleibt unverändert: er schaut nur auf die drei Test-Jobs.

## Entscheide (eigene Datei `docs/decisions/nacht-ein-bau.md`)
- 21.12.2026: Umbau B gewählt (App einmal bauen, Schalter zurück, erster Lauf als Probe von Hand).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nachttest grün machen: Frist-Ausfälle behoben, sobald die Probe grün ist.

## Prüfschritte (nach dem Merge)
1. Actions › «Volle Prüfung» › «Run workflow» von Hand starten.
2. Job «build» läuft und lädt «app-dist» hoch; jeder Teil schreibt im Schritt danach «Shared build found».
3. Alle Teile starten ihre Tests (kein «Timed out waiting … from config.webServer»).
4. Notfalls: Variable `NACHT_EIN_BAU` = `aus`, dann läuft es wie vorher.
