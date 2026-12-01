# Die Neuigkeiten-Datei in Teilen laden

PR (offen) · 01.12.2026 · Auftrag: Bündler und Koordination «DRINGEND: whatsnew-all ist 3.00 MB, size-guard bricht jeden PR mit News-Datei, Grenze nicht anheben» (Thread «Alle Releases mit Testanleitung auflisten»)

Nichts Sichtbares geändert, nur wie die Liste «Alle Versionen» geladen wird.

## Was ist neu
- Die Datei `whatsnew-all` (alle älteren Updates mit ihren Texten) war mit 3,00 MB über der Grenze von 3,0 MB und hat seit dem Merge von PR 1962 (Woche am Handy kürzer) `main` rot gemacht. Jedes neue Update machte sie grösser.
- Die älteren Updates liegen jetzt in Teilen zu höchstens 250 Updates (`src/lib/news/archiv-teil-NN.gen.js`, vom ältesten her gezählt). Jeder Teil ist eine eigene Datei von rund 0,5 MB und lädt mit Ich › Was ist neu, genau wie vorher (`src/lib/whatsnew-all.js`, `src/lib/whatsnew-join.js`). Ein volles Teil ändert sich nie wieder; nur das neueste wächst, ein neues Teil beginnt von selbst. Die Datei `whatsnew-all` ist jetzt 0,4 MB gross.
- Tests und Werkzeuge lesen weiter alles auf einmal (`whatsnew-full.js`, `archiv.gen.js`).
- Tests: `tests/whatsnew-split.test.js` (die App-Liste ist dieselbe Liste wie die ganze; die Teile; nur `whatsnew-all.js` lädt sie).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Grenze von 3 MB und der Wächter bleiben unverändert, kein Test ist gelockert.
- Zähl-Richtung vom ältesten her, damit volle Teile gleich bleiben (der Offline-Speicher behält sie, nur ein Teil ändert sich pro Update).
- Die Datei `warum.gen.js` (229 KB, «Warum» pro Update) hängt nicht daran; sie wächst ebenfalls und wird beobachtet.

## Entscheide (eigene Datei `docs/decisions/news-in-teilen.md`)
- 01.12.2026: Bündler: Update-Doku baut den Fix, Vorrang vor allem.

## Stand im Plan (roadmap.md / vorhaben.md)
- Tempo: keine Änderung am Plan.
