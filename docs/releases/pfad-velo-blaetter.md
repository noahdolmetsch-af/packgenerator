# Velo-Blätter behalten den Weg zurück

Reparatur zu PR 2078 «Ein ruhigerer Seitenanfang» (Noah «1-5a» 05.12.2026, Design-Potenzial). Vorrang, weil main sonst rote Velo-Tests hatte.

## Was ist neu
- Blätter und Unterseiten eines Velos (Mappe, Werkstatt-Auftrag, Abhol-Check, Pflege eines Velos) zeigen den Weg zurück über dem Titel wieder. PR 2078 hatte ihn dort mitgestrichen, weil die Adresse (`#/bikes?bike=…&…`) wie der Reiter aussieht.
- Die Regel gilt jetzt genau: Der Pfad entfällt auf Orten, Reitern und Chips auch bei eigenem Titel. Im Velo-Kopf (`VeloHead` ruft `fitSteps(…, { bars: false })`) zählt die echte Adresse: steht ein Velo oder ein Blatt darin (`#/bikes?tab=care&bike=7`, `…&sheet=plan`), bleibt der Weg zurück wie vor PR 2078; nur die genaue Adresse eines Ortes, Reiters oder Chips (zum Beispiel Nächstes Abenteuer) hat keinen.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Reparatur in `fitSteps`, nicht in den Tests: der Weg zurück gehört nach «nie stecken bleiben» auf diese Seiten.

## Entscheide (eigene Datei `docs/decisions/pfad-velo-blaetter.md`)
- 05.12.2026: Pfadzeile nur auf der genauen Adresse von Ort, Reiter und Chip weglassen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte
1. Ein Velo öffnen, seine Mappe, den Werkstatt-Auftrag: über dem Titel steht der Weg zurück.
2. Woche am Handy: weiterhin keine Zeile «Woche › Diese Woche».
