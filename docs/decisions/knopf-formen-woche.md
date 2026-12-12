# Knopf-Formen in Woche

12.12.2026 · Auftrag: Noah «3 4 jetzt» (Fund F-07 des täglichen Tests)

- **Befund:** `WeekNav.svelte` und `WeekBar.svelte` hatten Pfeil-Knöpfe mit der Klasse `ib`, aber ohne eigenes Aussehen (Standard-Knopf des Browsers: eckig, grau, 29 px hoch am Handy). `AllHere.svelte` hatte `text-button` ohne Stil (nur Pack und Fuel definieren ihn).
- **Entscheid:** Pfeile mit `btn dots`, «Ändern» mit `btn sm`, «Wie am Anfang» mit `btn btn-link sm`: die vorhandenen Knopf-Formen, keine neue.
- **F-06 Pin-Knöpfe:** gemessen, kein Fehler (alle 26 px, von 215 Seiten haben 13 zwei Pins, so gewollt). Nicht geändert.
- **Test:** `tests/e2e/knopf-formen-woche.spec.js` (schlägt mit dem alten Code fehl).
