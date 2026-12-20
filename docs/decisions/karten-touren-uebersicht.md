# Karten auf der Touren-Übersicht

20.12.2026 · Noah «karten nicht mehr sichtbar» (Bildschirmfoto von Touren › Übersicht, Chrome am Computer) · Thread «Karten auf der Touren-Übersicht reparieren»

## Befund
- Eine geplante Tour wird an ihrem ersten Tag zur Zeile «Unterwegs» (`kind: 'ride'` in `src/lib/drafts.js`). Die Karte in «Geplant» zeichnete Form und Profil aber nur für `kind: 'trip'`: am Tourtag verschwand die Strecke (Beispiel: die Skitour von heute).
- Eine Strecke ohne Höhenprofil (Skirouten aus swisstopo haben nur Linie, km, Hm und höchsten Punkt) zeigte nur die kleine Form, sonst nichts.
- Kein PR von heute hat das ausgelöst; es fiel auf, weil die Skitour heute ihr Tourtag war.

## Entscheid (selbst, Reparatur)
- Die Karte zeigt Form und Profil auch am Tourtag (`onTrip` in `src/pages/Trips.svelte`).
- Ohne Profil steht neben der Form eine Zahlenzeile «9 km · ↑ 510 Hm · höchster Punkt 3’244 m» (gleiche Schreibweise wie mit Profil, keine neuen Texte).
- Das Velo-Symbol einer laufenden Tour bleibt (es sagt «unterwegs»); nicht Teil dieser Reparatur.
