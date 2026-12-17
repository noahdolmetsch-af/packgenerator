# Quelle und «fertig» je Punkt der Rennplanung

Auftrag: Noah 17.12.2026 06:02 («überall checken und fortfahren»), P1 des UX-Entwurfs «Rennplanung Soll–Ist». Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Im Fenster jedes Planungspunkts stehen zwei Zeilen unter dem Stand: «Quelle: …» (woher die App den Stand nimmt, zum Beispiel «Deine Rennliste; das ist deine Angabe, keine Bestätigung») und «Fertig, wenn …» (zum Beispiel «die ganze Strecke geladen ist und zur Rennliste passt»). Hast du den Punkt abgehakt, folgt «Dein Haken zählt».

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Die Sätze stehen fest im Code (pro Punkt), nicht pro Rennen; Daten ändern sich nicht.
- Prüfregel (Block 1): zwei kleine Zeilen im Fenster, nichts über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/planung-quelle-fertig.md`)
- 17.12.2026: Noah «überall fortfahren».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert. Offen aus dem Entwurf: Szenarien (P2).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen › Planung › einen Punkt antippen: unter dem Stand stehen «Quelle» und «Fertig, wenn».
2. Punkt abhaken, Fenster wieder öffnen: «Dein Haken zählt».
