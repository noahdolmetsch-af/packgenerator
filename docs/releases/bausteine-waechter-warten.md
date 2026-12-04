# Bausteine-Wächter: misst jede Seite erst, wenn sie fertig ist

Auftrag: Bündler und Koordinator 04.12. (bausteine-waechter.spec.js auch nach PR 2025 rot, blockiert PR 2031). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/bausteine-waechter.spec.js`: Der Wächter öffnet jede Adresse der App-Karte und misst Knöpfe, leere Sätze und Titel. Er maass bisher, sobald die Seite irgendeinen Text hatte. Sammlung zeigt dann noch «Lädt …» und Packen erst seinen Kopf; der Wächter bestand nur, weil er die fertigen Seiten kaum je sah. Wenn der Lauf langsamer oder schneller war, sah er die fertige Seite und wurde rot (PR «Vereinfachen 8+9», 03.12., und beide Läufe von PR 2031, 04.12.). Der erste Fix (PR 2025, wiederholtes Messen) half nicht, weil die Sätze auf der fertigen Seite wirklich stehen bleiben.
- Jetzt wartet er zweistufig auf den Zustand der Seite: erst bis keine Zeile «Lädt …» mehr steht, dann bis 1,5 s lang nichts mehr in die Seite eingefügt oder aus ihr entfernt wurde (höchstens 15 s; eine Uhr, die nur einen Text ändert, zählt nicht). Dann misst er einmal.
- Ein ganzer Lauf am Handy (180 Adressen): die fertigen Seiten zeigen genau vier leere Sätze ohne Knopf oder Link, sonst nichts Neues. Sie stehen unten unter «Selbst entschieden». Der Lauf dauert dafür rund 10 statt 4 bis 7 Minuten.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die vier Sätze sind echte Funde und nicht still ausgenommen. Noah hat am 04.12.2026 «a» gewählt: sie bekommen einen Knopf oder Link, im selben PR (`docs/releases/leere-saetze-mit-knopf.md`). Eine Ausnahme-Liste gibt es nicht. Die Stellen:
  - `#/debrief/sammlung`: «Noch kein Nebelmeer-Tag. An einem Tag mit Nebel und Sonne darüber merkt …» (`NebelRegal.svelte`, der Knopf «Tag hinzufügen» steht im Kopf desselben Fachs).
  - `#/pack`: «Von Komoot, Garmin oder Strava: Distanz, Höhenmeter und eine Schätzung der Fahrzeit.» (`RouteCard.svelte`, darunter steht die Zeile «Passt hier»).
  - `#/pack`: «Nachtbrille: noch nicht in deinem Material» (`TourSky.svelte`, einzeilige Angabe an einer Zeile).
  - `#/pack`: «Noch keine Vorhersage für diese Tage Keine Daten» (Zeile der Vorhersage).
- Nur der Wächter dieser Datei geändert; die Zeile in `docs/wackelliste.md` kommt vom Tests-Thread.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
