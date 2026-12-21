# Kleine Karte am Profil, Brunnen auch bei langen Touren

Auftrag: Noah 21.12.2026 «teste das selber online auf der live version mit meinen daten. ich glaube, es gibt probleme» (Thread «Höhenprofil und Karte gemeinsam bewegen»).

## Was ist neu
- Ist die grosse Karte weggescrollt, zeigt das Höhenprofil beim Zeigen eine kleine Karte mit Strecke und Punkt in seiner Ecke (Planen › Strecke, Tourenvorschläge).
- Die Suche nach Brunnen und Velo-Werkstätten fragt lange Touren in Stücken von 15 km; La Gloria (291 km) bekam vorher immer «Der Kartendienst hat gerade nicht geantwortet».
- Fehlt für ein Stück die Antwort, sagt die Liste es und bietet «Nochmals suchen».

## Was fällt weg oder rutscht tiefer
- nichts. Ist die grosse Karte im Bild, bleibt alles wie bisher.

## Selbst entschieden
- Kleine Karte statt einer oben klebenden grossen Karte: am Handy bleibt der Platz für das Profil, und die kleine Karte erscheint nur, wenn die grosse fehlt.
- Die kleine Karte steht gegenüber dem Punkt im Profil und lässt Maus und Finger durch.
- Selbsterklärend, nicht überladen, nicht schlechter: die kleine Karte zeigt nur Strecke und Punkt, kein Text; sie verschwindet, sobald die grosse Karte im Bild ist.

## Entscheide (eigene Datei `docs/decisions/profil-minikarte.md`)
- 21.12.2026: Befund aus dem Live-Test mit Noahs Backup, zwei Reparaturen.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. La Gloria › Planen › Strecke, hinunterscrollen bis die Karte weg ist, Maus übers Höhenprofil: kleine Karte mit Punkt in der Ecke.
2. «Brunnen und Werkstätten suchen» bei La Gloria: die Liste füllt sich.
3. Tourenvorschläge › eine Tour › Höhe und Untergrund: kleine Karte beim Zeigen ins Profil.
