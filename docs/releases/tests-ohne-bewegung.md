# Tests laufen mit «Bewegung: Aus»

PR #1956 · 01.12.2026 · Auftrag: Noah «2a» (Antwort auf «wie sollten wir unsere Wackeltests optimieren?»)

## Was ist neu
- Nichts Sichtbares geändert, nur die Tests: `playwright.config.js` startet jeden Test-Browser mit der App-Einstellung «Bewegung: Aus» (`theme.motion = 'off'`). Keine Animation und kein Übergang läuft, ein Tipp trifft kein Fenster, das noch gleitet (Ursache der Wackler `livequellen:111` am 30.11. und des «element is not stable»-Hängers in `wochenplan-fokus`).
- Sieben Test-Dateien prüfen die Bewegung selbst und schalten sie mit `test.use({ storageState: MOTION_FULL })` (neu in `tests/e2e/settle.js`) wieder ein: bewegung, bewegung-schalter, einblenden, markierung, packen-rollverschluss, schwung-bewegung, uebergaenge.
- Lokal geprüft am Handy (26 Test-Dateien mit Animation, Übergang oder Bewegung im Text): 8 Fehler beim ersten Lauf, nach `MOTION_FULL` in den sieben Dateien Handy und Computer grün (`uebergaenge` mit frischem Bau). Der Rest der Tests läuft einmal komplett in der Prüfung (Label «voll», weil `playwright.config.js` eine Konfigurationsdatei ist).
- `docs/regeln.md` Block 7: neue Zeile «Tests ohne Bewegung»; `docs/decisions/tests-ohne-bewegung.md`.

## Was fällt weg oder rutscht tiefer
- Tests laufen nicht mehr mit der echten Bewegung der App, ausser den sieben Dateien oben. Eine Animation, die unter Bewegung ein Element verdeckt, würde ein Test nur noch dort finden; diese Tests prüfen sie weiter.

## Selbst entschieden
- Die App-Einstellung «Bewegung: Aus» statt `reducedMotion: 'reduce'` des Browsers: Sie setzt wirklich alle Übergänge auf 0, die Geräte-Einstellung lässt Fenster weiter einblenden (`mv-fade`).
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts.

## Entscheide
- `docs/decisions/tests-ohne-bewegung.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
