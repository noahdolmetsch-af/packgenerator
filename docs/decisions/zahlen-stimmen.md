# Zahlen stimmen: lange Uhr-Aufzeichnungen, alle Karten gleich, Velo-km mit «Zum Prüfen»

30.11.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» auf die fünf Vorschläge zu Meilensteine und Auswerten › Woche (Thread «Abhaken auf einen Blick verbessern»)

- **1a** Eine Aufzeichnung der Uhr über 8 Stunden zählt nirgends; eine ruhige Zeile sagt es; mit eigener Dauer lässt sie sich zurechtrücken.
- **2a** Alle Karten zählen mit denselben Einheiten (Strava, Uhr, Haken): Wochenpensum, Wochenrückblick, Heute-Karte, Meilenstein «Stunden» und Wochenrekord.
- **3a** Die Velo-km zählen auch Fahrten in «Zum Prüfen», mit einer Zeile, wie viel noch wartet (wie «Diese Woche»).
- **4b** Gym doppelt: nichts tun (keine Änderung in diesem PR).
- **5b** (Auswerten › Woche: alles bleibt, nur eine Sprungleiste und klarere Diagramme) gehört in einen eigenen PR, nicht in diesen.
- Umsetzung: `tooLong` (über 8 Stunden = 480 Minuten) filtert zentral in `joinPieces`; die eigene Dauer steht in der Einstellung `training.healthfeel` (`fix`). Verworfen: die lange Aufzeichnung stillschweigend kürzen (die Zahl wäre geraten).
