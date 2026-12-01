# Blosse Adresse ist Heute: Zurück merkt sich die Stelle

01.12.2026 · Auftrag: Noah (Thread «Sichtbares Neuladen und Scroll-Sprünge beheben»), Nachbesserung zu `docs/decisions/zurueck-stelle-neuladen.md`.

- Befund (live nachgestellt, 390 / 1440×800 / 1440×900): Von «…/?test#/» aus kehrte «Zurück» an 1500 px zurück. Von der blossen Adresse «…/?test» (so startet die installierte App, `start_url`) stand die Seite nach «Zurück» bei 0.
- Ursache: `scrollmem.js` prüfte `if (!current)`; der Schlüssel der blossen Adresse ist `''` und zählte als «nicht merken».
- Entscheid: Ein Schlüssel ist nie leer; die blosse Adresse heisst `#/` (`keyOf`), in `startPage` und `arrivePage`. Tests: `tests/scrollmem.test.js`, `tests/e2e/zurueck-stelle-aufbau.spec.js`.

## Live-Check nach #1951 (01.12.2026)
- Befund: `live.yml` war nach dem Merge rot (`update.spec.js:66` und `:96`). Der Service-Worker prüft mit `clients.matchAll`, ob ein Fenster sichtbar ist; ein Playwright-Browser meldet immer «sichtbar», die Tests täuschten «versteckt» nur im Seitencode vor. Kein Fehler der App.
- `live.spec.js:55` («Service-Worker nicht aktiv nach 3 Minuten») schlug nur im ersten Versuch fehl und war im zweiten grün: der bekannte langsame Erststart, nicht diese Änderung.
- Entscheid: Test-Haken `unseen` (nur wenn ein Test `__PG_QUIET_MS__` setzt). Die Prüfung der sichtbaren Fenster bleibt in der Anwendung unverändert (`tests/update-sw.test.js`).
