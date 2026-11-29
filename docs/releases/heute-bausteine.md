# Heute in Bausteine aufteilen

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «a» (Thread «Heute in Bausteine aufteilen»)

## Was ist neu
- Nichts Sichtbares: Heute (`src/pages/Home.svelte`, vorher 2643 Zeilen) ist jetzt ein Rahmen (rund 1280 Zeilen) mit den Daten; was man auf der Seite sieht, steht in eigenen Dateien unter `src/lib/home/heute/`:
  `Gruss` (Gruss, Datum, Wetter, Chips), `TourKarte`, `JetztKarte` («Jetzt dran»), `Kacheln` (was jede Kachel der Wand zeigt), `AnpassenLeiste`, `Ende`, dazu 20 kleine Bausteine in `bausteine/` (Favoriten, Heute abhaken, «Was ist neu»-Banner, Satz, Tagessatz, Idee, Foto, Weitermachen, Heute fällig, Tasche, Wochenrückblick, Neu heute, Gemeinden, Abenteuer, Strava-Fragen, Warnzeile, Wetter, Stopps, Wochen-km, «N Neuheiten seit …»).
- Neue Bausteine docken sich selbst an: eine Datei in `bausteine/` (Platz und Reihenfolge im Modul-Skript), eine Kachel in `kacheln/`, eine Zeile von «Jetzt dran» in `jetzt/`. An `Home.svelte` ändert sich dafür nichts (Anleitung: `src/lib/home/heute/README.md`).
- Die Stile jedes Bausteins stehen bei ihm; aus `Home.svelte` sind sie weg (und 16 tote Stil-Regeln, die nie etwas trafen).

## Was fällt weg oder rutscht tiefer
- nichts. Gleiche Darstellung, gleiche Adressen, gleiche Daten.

## Selbst entschieden
- Heute reicht seinen Stand über einen Kontext (`setHeute`/`heute()`, Getter, nur lesen) an die Bausteine; ein Baustein liest alles andere (Dexie, Stores, `src/lib`) selbst, wie jede Komponente.
- Die Berechnung der Tour-Karte und der Zeilen von «Jetzt dran» bleibt in `Home.svelte` (viele Teile der Seite brauchen sie); ausgelagert sind Darstellung und Stile. Neue Zeilen von «Jetzt dran» kommen aus `jetzt/*.js`.
- Drei Tests lesen jetzt die neue Datei statt `Home.svelte` (gleiche Prüfung, anderer Ort): `tests/zahlen-gleich.test.js` (Tour-Karte), `tests/sterne-g.test.js` (alle Dateien unter `src/lib/home`), die Stil-Prüfung (`scripts/style-lint.mjs`, die bestehenden Verstösse zogen mit um, keiner neu).
- Neuer Wächter `tests/heute-bausteine.test.js`: jeder Baustein hat Platz und Reihenfolge, nie dieselbe Reihenfolge zweimal, jeder Platz wird gezeichnet, und alles, was Bausteine bei Heute ablesen, gibt es.

## Entscheide (eigene Datei `docs/decisions/heute-bausteine.md`)
- 29.11.2026: Heute wird technisch in Bausteine geteilt (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Dient «Klarheit» und «Auffindbarkeit» nur mittelbar: mehr PRs auf Heute gleichzeitig, ohne sich in die Quere zu kommen. Keine Änderung an roadmap oder vorhaben.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen (Handy und Computer): sieht genau so aus wie vorher, Gruss, Wetter, Chips, Tour-Karte, «Jetzt dran», Kacheln, Ende.
2. «Diese Seite anpassen» am Ende antippen: die Leiste oben erscheint, Name, Schalter und «Zurücksetzen» wie vorher; «Fertig».
3. Unten «Was ziehe ich an?» antippen: das Fenster öffnet sich.
