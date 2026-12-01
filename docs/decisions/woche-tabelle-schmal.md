# Ältere Wochen passt auf ein 320-px-Handy

01.12.2026 · Auftrag des Koordinators nach dem Nachtlauf 46621552865 (Befund: `#/flow/review` ist bei 320 px 343 px breit)

- **Ursache:** Die Tabelle «Ältere Wochen» (sechs Spalten, Zellen ohne Umbruch) ist breiter als die Karte eines 320-px-Handys und schiebt die ganze Seite zur Seite. Die Chips unter den Reitern, die der Test nannte, waren nur die ersten fünf Elemente der Liste: sie liegen in einer Reihe, die man absichtlich wischt, und machen die Seite nicht breiter.
- **Entscheid (selbst, kleiner Fehler):** Die Tabelle liegt in einem eigenen Streifen, der in der Karte seitlich scrollt (wie die Chip-Reihe), und unter 360 px sind die Zellen enger. Am normalen Handy und am Computer ändert sich nichts.
- **Test:** `sideways()` in `tests/e2e/gesamttest/lib.js` zählt Elemente in einer absichtlich wischbaren Reihe nicht mehr als «ragt heraus» und nennt so den wahren Verursacher.
