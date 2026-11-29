# Rennatlas: Art, Unterstützung und Ziel

Auftrag: Noah 29.11.2026 «ja» und «1a 2a 3 weglassen» (Thread «Bikepacking-Rennen: Stand und Ideen zeigen»). Stützt das Ziel Auffindbarkeit (Filter) und Klarheit (Ziel auf einen Blick).

## Was ist neu
- Rennatlas › Liste › Filter: neue Gruppe «Art» nach Länge (bis 250 km, 250 bis 800 km, 800 bis 2000 km, über 2000 km) und neue Gruppe «Unterstützung» mit den Angaben der Datei, jede mit der Zahl der Rennen. Gewählte Filter stehen als Pillen und lassen sich speichern.
- Rennatlas › Karte: Hat ein Rennen ein Ziel abseits vom Start, führt eine gestrichelte Linie (Luftlinie) zu einem Ring am Ziel.
- Im Rennen-Fenster gibt es die Zeile «Ziel»: Ort wählen, «Wie der Start (Rundkurs)» oder «Noch nicht bekannt». Ein selbst gewähltes Ziel bleibt, auch wenn eine neuere Datei geladen wird. Bringt die Datei das Ziel mit, steht dort die Quelle und der Tag der Prüfung.
- Die Datei kennt neue Felder: `goalCity`, `goalLat`, `goalLon`, `loop`, `goalSource`, `goalChecked`.

## Was fällt weg oder rutscht tiefer
- nichts. Keine Kilometer-Marken (Noah: «weglassen»).

## Selbst entschieden
- «Art» nach Länge, weil die Datei keine Spalte «Art» hat.
- Ort-Auswahl im Rennen-Fenster nutzt die Ortsliste der Karte (`atlas-cities.js`); Ziele ausserhalb davon kommen aus der Datei.
- Ein Ziel unter 2 km vom Start zählt als Rundkurs, es gibt keine Linie.
- Die Karte passt ihren Ausschnitt weiter nach den Startorten an; eine lange Linie kann den Ausschnitt verlassen (Zoom 1 zeigt sie ganz).
- Kein neuer Absprung und keine neue Funktion in `features.js`: Teile des bestehenden Rennatlas.

## Entscheide (eigene Datei `docs/decisions/rennatlas-teil2.md`)
- 29.11.2026: Art nach Länge, Ziele suchen mit «Übernehmen», keine Kilometer-Marken

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennatlas Teil 2: Filter, Ziel-Linie fertig; offen: Versorgung und Anreise, Ziele für die übrigen Rennen suchen.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Rennatlas › Filter: «800 bis 2000 km» tippen, die Liste wird kürzer.
2. «Karte» tippen: Rennen mit Ziel zeigen Linie und Ring.
3. Ein Rennen öffnen, bei «Ziel» einen Ort wählen: die Linie steht auf der Karte.
