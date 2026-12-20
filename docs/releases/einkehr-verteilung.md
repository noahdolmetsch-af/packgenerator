# Einkehr: dieselbe Verteilung beim Planen, beim Rennen und bei «Rast suchen»

PR #2562 · 20.12.2026 · Auftrag: Noah «1-5a», Punkt 4a (Thread «Einkehr entlang der ganzen Strecke zeigen»)

## Was ist neu
- «Wo willst du einkehren?» (Als Tour planen, Packliste): bei langen Listen die Haken und 8 Orte über die ganze Tour verteilt, «Alle n zeigen» den Rest.
- Rennen › Strecke › «Essen entlang der Strecke»: 25 Orte über das ganze Rennen verteilt statt der ersten 25.
- Live-Karte › «Rast suchen»: drei Orte an verschiedenen Stellen (mindestens 2 km auseinander, wenn es die Wahl gibt).

## Was fällt weg oder rutscht tiefer
- In «Wo willst du einkehren?» stehen bei mehr als 10 Orten nicht mehr alle sofort da, sondern hinter «Alle n zeigen» (ein Tipp).

## Selbst entschieden
- Siehe `docs/decisions/einkehr-verteilung.md`. Das Routenbuch lädt schon die ganze Strecke und fasst Orte zusammen; dort war nichts zu ändern.
- Seite erklärt sich selbst, nichts überladen (Listen werden kürzer), nichts schlechter (jeder Ort bleibt erreichbar).

## Entscheide (eigene Datei `docs/decisions/einkehr-verteilung.md`)
- 20.12.2026: Noah «1-5a», Punkt 4a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Mit diesem Schritt sind alle fünf Punkte von Noahs «1-5a» gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine lange Tour durch eine Stadt › «Als Tour planen»: unter «Wo willst du einkehren?» Orte bis zum Ende der Tour, «Alle n zeigen».
2. Rennen › Beispielrennen › Strecke › «Essen entlang der Strecke»: Orte weit nach dem Start.
3. Live-Karte mit Strecke › Rast › «Rast suchen»: drei Orte an verschiedenen km.
