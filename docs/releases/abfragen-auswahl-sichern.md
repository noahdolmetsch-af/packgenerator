# Deine Auswahl bei «Wi gaht's?» wird beim Abgleich nicht mehr überschrieben

PR folgt · 20.12.2026 · Auftrag: Noah «irgendwie kommen die Fragen aus Wi gahts zu wenig sichtbar» (Thread «Wi gaht's + Datenanalyse»), Teil 1 des Befunds

## Was ist neu
- In jedem Backup seit 22.11. stand die Standardliste von «Deine Abfragen» (22 Fragen an); die Liste wurde zweimal neu angelegt (22.11. 18:27, 18.12. 20:39), die Auswahl war weg. Eine frisch angelegte Liste (nur `since`) ersetzt beim Abgleich zwischen zwei Geräten jetzt nie mehr die geänderte Liste des anderen Geräts (`mergeAbfragen` in `src/lib/sync/merge.js`): je Frage gewinnt der neuere Stand, Fragen und eigene Fragen von nur einer Seite bleiben, der Startzeitpunkt ist der ältere.
- Nichts ändert sich sichtbar. Die Ursache der zwei Rücksetzungen ist nicht bewiesen; die Sicherung schliesst den wahrscheinlichsten Weg (Handy und Computer).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend, nicht überladen, nichts schlechter: keine neue Oberfläche, nur eine Regel im Abgleich; der Preis ist, dass ein auf dem neueren Gerät zurückgesetzter Schalter vom älteren zurückkommen kann (nichts geht verloren).
- Kein Bild nötig (unsichtbar), keine News.

## Entscheide (eigene Datei)
- Keine neue Entscheidung.

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge)
1. Ich › Wi gaht's? › einen Schalter ändern, auf dem anderen Gerät «Jetzt abgleichen»: die Änderung ist auch dort da und steht nach einem weiteren Abgleich noch.
