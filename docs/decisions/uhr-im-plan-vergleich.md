# Fitbit-Training im Plan-Vergleich

29.11.2026 · Auftrag: Noah «a» auf die Frage, ob die Fitbit-Werte in den Plan-Vergleich einfliessen sollen, und «aaa» auf die drei Fragen (Thread «Wie war's? nach Fitbit-Aktivität reparieren»)

- Entscheid 1 (a): Eine Einheit, die nur die Uhr aufgezeichnet hat, zählt in «Plan erfüllt?» als erledigt (heute stand sie als «nicht gemacht»).
- Entscheid 2 (a): Sie zählt auch ohne Antwort (leicht, gut, hart); die Zone bleibt dann unbekannt. Mit Antwort steht sie für die Pulszone, wie bei Strava ohne Puls.
- Entscheid 3 (a): Die Zeile trägt den kleinen Hinweis «von der Uhr» (ohne Link, ein Training der Uhr hat keine eigene Seite).
- Regel: ein Training der Uhr zählt nur, wenn es kein Spaziergang ist und Strava dieselbe Einheit nicht hat (`flow/dieselbe.js`, Garmin gewinnt, nichts zählt doppelt). Der Vorschlag «Verpasste Einheit auf einen freien Tag legen» (Training › Pläne) schlägt für eine von der Uhr erledigte Einheit nichts mehr vor.
- Nicht geändert: Wochenplan-Seite, Abhaken, Einstellungen, Datenmodell. Die Rechnung (`training/inhalt/inhalt-woche.js`) bleibt unverändert; die Uhr-Trainings kommen als gleichwertige Einträge in dieselbe Liste (`flow/uhreinheiten.js`).
