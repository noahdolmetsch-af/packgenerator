# Die Zahl «gefahrene Touren» ist ein Link, dazu «Ohne Datum planen»

Noah 27.12.2026 14:34 (Handy-Bild der Touren-Seite, «6 geplant · 19 Touren gefahren in 12 Monaten»), Thread «Karte «Datum vorbei» am Handy reparieren»: «Link zu allen 19 (also immer zu allen) gefahrenen touren mit der option als nicht gefahren oder ohne datum zu planen». Noah 14:35 wählt auf der Karte **a) Tour bleibt, ohne Datum**.

## Regel
- Die Zahl «n Touren gefahren in 12 Monaten» im Kopf von Touren ist ein Link (`data-ridden-go`): er öffnet die Liste «Meine Touren» mit genau diesen Touren, ohne dass noch ein Filter gesetzt ist (`showAllRidden`, `clearAll`).
- Jede Zeile hat im Menü ⋯ «Ohne Datum planen» (neu) und «Nicht gemacht» (seit 23.12.). Beide mit Rückgängig.
- «Ohne Datum planen» (`undatedChanges` in `trip/fixed.js`): wie «Wieder öffnen» (`reopened`, Ende zurückgenommen) und `startDate: null`. Die Tour steht wieder unter «Geplant» mit «Kein Datum gesetzt», zählt nicht mehr als gefahren; Packliste und Rückblick bleiben gespeichert.

## Selbst entschieden
- Der Link steht nur im Kopf von Touren; die gleichen Zahlen in Vergangene Touren und im Rückblick bleiben Text (dort steht die Liste schon darunter).
- Das Menü gilt für Touren, nicht für hochgeladene Fahrten ohne Tour.
- Eine Tour ohne Datum kann wie eine Idee aus Inspiration später wieder ein Datum bekommen (Datum antippen).
