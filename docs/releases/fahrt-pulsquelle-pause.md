# Eine Pause ist keine Pulslücke, die Uhr wird fair verglichen

PR #<Nummer> · 29.12.2026 · Auftrag: Noah «1a 2a» (Thread «Heutige Doppel-Aufzeichnung genau analysieren»)

## Was ist neu
- Auf der Seite einer Fahrt bleibt der Puls des Brustgurts, auch wenn der Garmin-Timer lange stillstand (Kaffeehalt). Vorher zählte eine Pause von 20 Minuten als Lücke, die Seite wechselte zur Uhr und zeigte andere Zahlen als Heute und «Alle Aktivitäten».
- Die Karte «Fitbit hat diese Fahrt auch aufgezeichnet» vergleicht mit dem eigenen Training der Uhr (nicht mit der Strava-Fahrt, die Google Health nochmals als Training führt) und rechnet deren Puls nur für die Fahrminuten, in denen der Garmin lief und die Uhr aufzeichnete (zum Beispiel «40 von 55 min»).
- «Erholung am Ende» steht nur, wenn die Aufzeichnung der Uhr etwa mit der Fahrt endete (höchstens 10 Minuten daneben).

## Was fällt weg oder rutscht tiefer
- nichts. Ohne Uhr-Kurve zeigt die Karte wie bisher den Durchschnitt des Trainings.

## Selbst entschieden
- Seiten-Check «erklärt sich selbst, nichts überladen, nichts schlechter»: kein neuer Block, eine Zeile in der bestehenden Karte; die Zahlen auf Heute, Liste und Fahrt-Seite stimmen jetzt überein.
- Die Pause wird nur so weit angerechnet, wie die Kurve wirklich Lücken hat (`pauseMin`), ein echter Ausfall des Gurts zählt weiter.
- Die gleiche Wahl der echten Uhr-Zeile gilt auch dort, wo die Uhr den Puls ersetzt (`pairedWatch`), damit Seite, Liste und Karte dieselbe Uhr-Zeile meinen.
- «Erholung am Ende» wird bei einer Uhr-Aufzeichnung, die mitten in einer Pause der Fahrt endet, nicht mehr gezeigt (Reparatur, keine neue Funktion).
- Die Kurve der Uhr wird pro Training nur einmal gleichzeitig geholt (`loadCurve`), weil Seite und Karte jetzt dieselbe brauchen.

## Entscheide (eigene Datei `docs/decisions/fahrt-pulsquelle-pause.md`)
- 29.12.2026: Pulsquelle der Fahrt-Seite und Vergleichskarte repariert (Noah «1a 2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung: Reparatur im Rahmen von «Eine Pulsquelle pro Training».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Alle Aktivitäten öffnen und eine Fahrt mit Garmin-Velocomputer und langer Pause antippen.
2. Oben steht Ø/max Puls wie auf Heute, darunter «Puls: Brustgurt», die Zonen kommen vom Brustgurt.
3. Karte «Fitbit hat diese Fahrt auch aufgezeichnet»: «Fitbit Ø …» und die Zeile «… Fahrminuten, die die Uhr aufgezeichnet hat».
