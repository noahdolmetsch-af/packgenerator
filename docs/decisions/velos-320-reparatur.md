# Velos bei 320 px: Knopfreihe und Werte erfassen

12.12.2026 · Auftrag: Noah «jetzt» (Funde des täglichen Tests, Bericht vom 12.12.2026)

- **Befund:** Bei 320 px war in Velos › Pflege der Knopf «Ersetzen» abgeschnitten, und «Werte erfassen» liess sich seitlich schieben (327 px breit).
- **Ursache 1:** `.rowacts > .btn:not(.dots):not(.btn-link)` (min-width 128 px) war genauer als die Handy-Regel `min-width: 0`; zwei Knöpfe und «…» waren breiter als die Karte. Jetzt hat die Handy-Regel dieselbe Genauigkeit.
- **Ursache 2:** Das Raster der Karten in `ValuesPage.svelte` hatte eine Spalte mit `auto`-Breite, die so breit wurde wie die breiteste Zeile; jetzt `minmax(0, 1fr)`.
- **Test:** `tests/e2e/velos-320-reparatur.spec.js` (schlägt mit dem alten Code fehl).
