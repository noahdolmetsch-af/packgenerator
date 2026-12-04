# Auswerten am Computer so breit wie die anderen Orte

PR (Nummer folgt beim Öffnen) · 04.12.2026 · Auftrag: Noah «1a 2a 3a» auf den impeccable-Gesamttest (Punkt 10, Bild 09), «Warteliste aufheben»

## Was ist neu
- Am Computer haben Auswerten › Heute, Woche und Verlauf keine Obergrenze von 880 px mehr: sie füllen die 1120 px der anderen Orte und beginnen bündig unter den Reitern.
- Das Handy ändert sich nicht.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Karten werden am Computer breiter, Diagramme und Zahlen bleiben gut lesbar (geprüft mit Heute, Woche, Verlauf bei 1440 px).

## Selbst entschieden
- Nur die drei Seiten mit der Obergrenze von 880 px (Heute, Woche, Verlauf); Übersicht, Erreicht und Analyse hatten schon die Breite der anderen Orte.
- Keine Mehrspaltigkeit eingeführt (kein neuer Baustein): die Karten stehen weiter untereinander.

## Entscheide (eigene Datei `docs/decisions/auswerten-breit.md`)
- 04.12.2026: Noah «1a» (Punkt 10: wie die anderen Orte, 1120 px).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Am Computer Auswerten › Heute, Woche, Verlauf öffnen: der Inhalt beginnt am linken Rand der Reiter, wie bei Touren oder Aktiv.
2. Diagramme (HFV, Ruhepuls, Tagestotal) sind ganz zu sehen, nichts ist abgeschnitten.
