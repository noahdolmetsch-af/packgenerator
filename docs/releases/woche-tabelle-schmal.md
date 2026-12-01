# Ältere Wochen passt auf ein 320-px-Handy

PR (Nummer folgt beim Öffnen) · 01.12.2026 · Auftrag: Befund des Nachtlaufs (Run 46621552865), Thread «Abhaken auf einen Blick verbessern»

## Was ist neu
- Die Tabelle «Ältere Wochen» im Wochenrückblick macht die Seite auf einem sehr schmalen Handy (320 px) nicht mehr breiter: sie scrollt in ihrer Karte zur Seite. Unter 360 px sind die Zellen etwas enger.
- Nichts Sichtbares geändert bei normaler Handybreite und am Computer.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Wisch-Streifen statt Spalten weglassen: alle sechs Zahlen bleiben da.
- Der Test-Helfer `sideways()` nennt jetzt den echten Verursacher (nicht die Chips der Wisch-Reihe).

## Entscheide (eigene Datei `docs/decisions/woche-tabelle-schmal.md`)
- 01.12.2026: Ursache und Lösung, siehe Datei.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Am Handy mit schmaler Breite (oder Browser auf 320 px) Auswerten › Woche › Wochenrückblick öffnen und zu «Ältere Wochen» scrollen: Seite bleibt stehen, die Tabelle lässt sich wischen.
