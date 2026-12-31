# Roadbook-Orte auf der Versorgungs-Karte

31.12.2026 · Auftrag: Noah «a) ja» (31.12.2026 08:53): Läden und Brunnen mit Zeiten aus dem eingelesenen Roadbook (La Gloria) sollen auf die Karte «Versorgung an der Strecke».

## Was ist neu
- Die Orte, die «Roadbook einlesen» ins Rennen geschrieben hat (Läden, Essen, Brunnen, Velo-Läden mit Öffnungszeiten), stehen auf der Versorgungs-Karte der Tour mit dem Vermerk «Aus dem Roadbook». Sie zählen bei den Chips, bei «Offen, wenn du ankommst», bei der Strecke ohne Wasser/Laden/Tankstelle und auf Karte und Profil mit.
- Kennt OpenStreetMap denselben Ort (gleiche Art, höchstens 0.5 km entlang der Strecke), bleibt es ein Ort (die Lage von OpenStreetMap ist genau); das Roadbook ergänzt nur Öffnungszeiten, die OpenStreetMap nicht hat («Zeiten aus dem Roadbook»). Es überschreibt nie Zeiten von OpenStreetMap.
- Nichts wird kopiert: die Karte liest die Orte aus dem Rennen. Wer das Roadbook neu einliest oder wieder entfernt, ändert damit auch die Karte.
- Unterkünfte und Warnungen bleiben auf der Rennen-Seite (keine Versorgung).

## Was fällt weg oder rutscht tiefer
- nichts. Ohne Roadbook ist die Karte wie vorher.

## Selbst entschieden
- Seite erklärt sich selbst: ja, keine neue Zeile, nur ein Vermerk an der Zeile.
- Die Roadbook-Orte erscheinen, sobald die Karte durchsucht wurde (wie alle Orte); vor der ersten Suche bleibt die Karte leer wie bisher.
- Roadbook-Orte haben keinen Link auf openstreetmap.org (es gibt dort keine Seite dazu).
- Die Orte gehen nicht in die gemeinsame Liste der Strecke (Einkehr, «Rast suchen»): dort stünden sie noch, wenn das Roadbook entfernt wird. Das wäre ein eigener Schritt, wenn du es willst.

## Entscheide (eigene Datei `docs/decisions/versorgung-roadbook.md`)
- 31.12.2026: Roadbook-Orte als eigene Quelle der Karte, gelesen aus dem Rennen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen mit eingelesenem Roadbook (La Gloria) öffnen, Planen › Strecke › Versorgung suchen.
2. In der Liste stehen Läden, Bars und Brunnen mit «Aus dem Roadbook»; die rote Warnung nennt kürzere Strecken als vorher.
