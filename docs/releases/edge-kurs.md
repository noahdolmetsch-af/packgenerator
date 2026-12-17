# Jede Tour an den Edge schicken

PR · 16.12.2026 · Auftrag: Noah «1 2 4 5» (Routenplanung ausbauen, Idee 5; Karte «Ja, FIT-Kurs ergänzen»); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Auf der Seite eines Vorschlags (auch deiner eigenen Route) und unter «Einkehr» speichert «An den Edge schicken» die Tour als FIT-Kurs für den Edge 850 und 1040: mit den Einkehr-Orten (und Brunnen) und den Abbiegepunkten als Kurspunkte. Der Edge meldet sie unterwegs, auch bei ausgeschaltetem Handy.
- Jede Karte von «Runde für mich» hat denselben Knopf.
- Es ist dieselbe Datei wie auf der Routenkarte, bei Verpflegung und auf der Rennkarte (`src/lib/route/fitkurs.js`).

## Was fällt weg oder rutscht tiefer
- nichts. Das GPX mit Einkehr-Orten bleibt, wo es war.

## Selbst entschieden
- Siehe `docs/decisions/edge-kurs.md`.

## Entscheide (eigene Datei `docs/decisions/edge-kurs.md`)
- 16.12.2026: Noah «1 2 4 5», Karte «Ja, FIT-Kurs ergänzen».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Tour in den Tourenvorschlägen öffnen und zur Einkehr scrollen.
2. «An den Edge schicken» tippen: eine .fit-Datei wird gespeichert, darüber steht die Zahl der Kurspunkte.
3. Dasselbe bei einer Karte von «Runde für mich».
