# Pause ist keine Pulslücke, Vergleich mit der echten Uhr

29.12.2026 · Auftrag: Noah «1a 2a» (Thread «Heutige Doppel-Aufzeichnung genau analysieren»),

- **1a: Pulsquelle der Fahrt-Seite.** Eine Pause des Garmin-Timers (Strava `pauses.secs`) gilt nicht mehr als Lücke des Brustgurts; die Fahrt-Seite zeigt wie Heute und «Alle Aktivitäten» den Brustgurt, die Uhr bleibt Vergleich. Verworfen: die Lückenregel (20 %) lockern; ein echter Ausfall zählt weiter.
- **2a: Vergleichskarte.** «Fitbit hat diese Fahrt auch aufgezeichnet» vergleicht mit der eigenen Aufzeichnung der Uhr, nicht mit der Strava-Fahrt, die Google Health nochmals als Training führt (gleiche Startminute, Länge gleich der Bewegungszeit; `mirrorsStrava`), und rechnet den Uhr-Puls nur für die Fahrminuten, in denen der Garmin lief und die Uhr aufzeichnete. Fehlt die Uhr-Kurve, bleibt der Durchschnitt des Trainings.
- Dasselbe gilt für die Wahl der Uhr-Zeile beim Puls-Ersatz (`pairedWatch`): die eigene Aufzeichnung vor der gespiegelten Zeile.
