# Tests laufen mit «Bewegung: Aus»

PR #1960 · 01.12.2026 · Auftrag: Noah «2a» (Antwort auf «wie sollten wir unsere Wackeltests optimieren?»)

## Was ist neu
- Nichts Sichtbares geändert, nur die Tests: `playwright.config.js` startet jeden Test-Browser mit der App-Einstellung «Bewegung: Aus» (`theme.motion = 'off'`). Keine Animation und kein Übergang läuft, ein Tipp trifft kein Fenster, das noch gleitet (Ursache der Wackler `livequellen:111` am 30.11. und des «element is not stable»-Hängers in `wochenplan-fokus`).
- Fünfzehn Test-Dateien schalten die Bewegung mit `test.use({ storageState: MOTION_FULL })` (neu in `tests/e2e/settle.js`) wieder ein. Sieben prüfen die Bewegung selbst: bewegung, bewegung-schalter, einblenden, markierung, packen-rollverschluss, schwung-bewegung, uebergaenge. Acht verhalten sich mit «Aus» anders: fünf lesen Werte direkt nach einer Änderung (jeder Übergang läuft noch 0,01 ms statt gar nicht, die erste Lesung sieht den Startwert): abfahren, umschalter-gleiten, v0473, wetter-erlebt, wiestrava (Zonenfarben); bei livequellen blieb ein Fenster von «Vor dir» über dem Griff des Blatts stehen; bei livepause (Pause-Band und Blatt der Live-Karte) schlugen zwei Tests fehl: der Pausen-Eintrag fehlte beim Lesen, das Antippen im Blatt lief in die 90 Sekunden; bei heute-gewohnheiten wurde im Fenster nur eine von zwei Gewohnheiten übernommen (das zweite Antippen kam, bevor die Liste ruhig stand).
- Der erste Versuch (PR 1956) zeigte in der vollen Prüfung fünf zusätzliche Dateien (dazu livequellen im Probelauf) als rot und wurde deshalb herausgenommen; die Sammel-Reparatur der Kernfragen ging ohne ihn. Lokal geprüft am Handy (26 Test-Dateien mit Animation, Übergang oder Bewegung im Text): 8 Fehler beim ersten Lauf, nach `MOTION_FULL` in den sieben Dateien Handy und Computer grün (`uebergaenge` mit frischem Bau). Der Rest der Tests läuft einmal komplett in der Prüfung (Label «voll», weil `playwright.config.js` eine Konfigurationsdatei ist).
- `docs/regeln.md` Block 7: neue Zeile «Tests ohne Bewegung»; `docs/decisions/tests-ohne-bewegung.md`.

## Was fällt weg oder rutscht tiefer
- Tests laufen nicht mehr mit der echten Bewegung der App, ausser den fünfzehn Dateien oben. Eine Animation, die unter Bewegung ein Element verdeckt, würde ein Test nur noch dort finden; diese Tests prüfen sie weiter.

## Selbst entschieden
- Die App-Einstellung «Bewegung: Aus» statt `reducedMotion: 'reduce'` des Browsers: Sie setzt wirklich alle Übergänge auf 0, die Geräte-Einstellung lässt Fenster weiter einblenden (`mv-fade`).
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts.

## Entscheide
- `docs/decisions/tests-ohne-bewegung.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
