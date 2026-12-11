# Rennplanung: Nachtfahrten dort gezählt, wo du gefahren bist

Auftrag: Noah «1a» (10.12.2026), Reparatur an Idee 3.1 (Thread «Rennen»)

## Was ist neu
- Der Punkt «Nachtfahrten» der Rennplanung rechnet das Dunkel jetzt am Anfangspunkt jeder Fahrt (erster Punkt der Spur von Strava oder Uhr, sonst dein Wohnort), nicht mehr mit der Sonne am Start des Rennens (`placeOf`, `darkHoursOf` in `src/lib/race/planung-lib.js`).
- Die Zeile nennt zusätzlich die längste Strecke im Dunkeln: «18 Fahrten im Dunkeln im letzten Jahr, die längste 8.3 Std im Dunkeln».
- Eigene, von Hand erfasste Fahrten mit Startzeit (`startAt`) zählen jetzt auch mit. Eine Fahrt ohne Uhrzeit oder ohne Ort (keine Spur, kein Wohnort) wird nicht beurteilt.
- Keine neuen Daten, keine neue Tabelle, kein Backup-Format: gelesen werden nur vorhandene Aktivitäten, Fahrten und der Wohnort.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zahl der Nachtfahrten kann sich ändern, weil sie jetzt am richtigen Ort gerechnet wird.

## Selbst entschieden
- Der Wohnort ist nur der Ersatz, wenn eine Fahrt keine Spur hat; die Spur geht vor.
- Die Lichter-Rechnung des Punkts «Lichter» bleibt bei der Sonne am Start des Rennens, denn dort wird die Nacht des Rennens gefahren.
- Die Neuheit hat keine Bilder (`ohneBild`): der Reiter liegt im einzelnen Rennen, das Bilder-Werkzeug erreicht ihn nicht.

## Entscheide (eigene Datei `docs/decisions/rennplanung-dunkel.md`)
- 10.12.2026: Noah «1a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen öffnen › Reiter «Planung»: der Punkt «Nachtfahrten» nennt Zahl und längste Strecke im Dunkeln.
2. Auf «Nachtfahrten» tippen: im Fenster dieselbe Zeile unter «Aus deinen Fahrten».
