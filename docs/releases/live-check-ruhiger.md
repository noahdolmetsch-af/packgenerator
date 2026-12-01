# Live-Check ruhiger: ein Ausrutscher von GitHub Pages ist keine Meldung

PR #1977 · 01.12.2026 · Auftrag: Noah 01.12.2026 («jede rote Meldung kostet Aufmerksamkeit …»)

## Was ist neu
- Nichts Sichtbares geändert, nur Prüfung. `tests/e2e/live/live.spec.js`: Scheitert die Installation des Service Workers, weil GitHub Pages bei einer Datei mit 503 oder 404 antwortet, besucht der Test die App noch einmal (wie der nächste Start einer Person, höchstens drei Besuche). Er verlangt weiter, dass der Service Worker aktiv wird und die App ohne Netz startet; nichts ist gelockert.
- `.github/workflows/live.yml`: Die Meldung (Issue und Mail) kommt erst, wenn auch der Lauf davor rot war. Ein einzelnes Rot steht nur im Lauf selbst und in seiner Zusammenfassung («Einmal rot …»). Der Lauf bleibt rot.
- Neuer Test `tests/live-check-ruhe.test.js` (Regel im Workflow, Wiederholung im Test, nichts gelockert).
- Lokal nachgestellt mit einem Server, der die erste Anfrage für eine Datei mit 503 beantwortet: alte Logik rot wie im Lauf («no registration», `503 assets/Reise-….js`), neue Logik grün in 15 s.
- Offen und nicht Teil dieses PR: `update.spec.js:66` ist seit PR 1951 (Updates erst nach einer Pause) bei jedem Lauf rot; das repariert der Neuladen-Thread.

## Was fällt weg oder rutscht tiefer
- Eine einzelne rote Live-Check-Meldung per Mail fällt weg (der Lauf bleibt rot). Ab dem zweiten roten Lauf hintereinander kommt sie wie bisher.

## Selbst entschieden
- Der Test lässt die Wartezeit (3 Minuten) und den einen Wiederholungsversuch unverändert; geändert ist nur, dass ein gescheiterter Start nicht mehr drei Minuten angestarrt wird.
- Regel in `docs/regeln.md` Block 7 und Entscheidungsdatei `docs/decisions/live-check-ruhiger.md`.
- «Schwerer» PR (Datei im Ordner `.github/`): vor dem Merge das Label `voll`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
