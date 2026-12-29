# Orte entlang einer langen Rennstrecke

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «1d 2d 3a» (Thread «Verpflegung entlang der Rennstrecke zeigen»)

## Was ist neu
- Rennen › Entlang der Strecke fragt die Orte (Läden, Tankstellen, Restaurants, Wasser, Betten, Bahnhöfe) Stück für Stück, 15 km nach 15 km, statt die ganze Strecke in einer Anfrage. Jedes Stück bleibt gespeichert, sobald es da ist; der Knopf «Orte von OpenStreetMap laden» zählt die Stücke mit («Suche entlang der Strecke … Stück 3 von 19»).
- Ein Stück ohne Antwort wird zur Lücke: eine Zeile nennt, für wie viele km der Kartendienst nicht geantwortet hat, mit «Nochmals suchen» (fragt nur die Lücken). Beim Öffnen der Seite fragt die App die Lücken einer vorhandenen Liste selbst nochmals, höchstens alle zehn Minuten.
- Die Orte liegen in der gemeinsamen Stelle der Strecke (`race-poi:<Tour>`), die auch Live-Karte, Stopps in der Nähe, Rast suchen und Verpflegungsplan lesen: ein gefundener Ort steht überall.

## Was fällt weg oder rutscht tiefer
- nichts. Die Frage selbst (Arten, 1500 m) ist dieselbe; die einzelne grosse Anfrage entfällt.

## Selbst entschieden
- Siehe `docs/decisions/rennen-orte-stuecke.md` (Reihenfolge der Pakete, Lücken, Pausen der Server).
- Seite erklärt sich selbst: ja, gleicher Knopf, gleiche Listen; die Lückenzeile steht nur, wenn etwas fehlt, und sagt, was die App tut. Nichts überladen, nichts schlechter: bei vollständiger Antwort sieht die Seite aus wie vorher.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js`; Sprung und «Gut zu wissen» bestehen schon.

## Entscheide (eigene Datei `docs/decisions/rennen-orte-stuecke.md`)
- 29.12.2026: Rennen fragt in Stücken (Grund: La Gloria mit 291 km lief mit einer Anfrage ins Zeitlimit).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › La Gloria › Entlang der Strecke › «Orte von OpenStreetMap laden»: der Knopf zählt die Stücke.
2. Erscheint eine Zeile «Für … von … km der Strecke hat der Kartendienst nicht geantwortet», tippe «Nochmals suchen»: die Zeile wird kürzer oder verschwindet.
3. «Essen entlang der Strecke» und «Trockene Strecken» zeigen Orte über die ganze Strecke.
