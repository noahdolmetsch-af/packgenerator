# Analysen: fünf Stellen repariert

30.11.2026 · Auftrag: Noah «a» (Thread «Wochenplan-Vorschläge verlässlich machen»), mit dem Bild von Training › Analysen: fünf Stellen prüfen und als ein Paket reparieren.

- **Monat gegen Monat:** Standard ist dieser Monat gegen den Monat davor (vorher letzter volle Monat gegen vorletzten: am 30.11. standen Oktober und September da). Ist einer der beiden Monate der laufende, zählen beide nur bis zum heutigen Tag des Monats, die Karte sagt es. Verworfen: den laufenden Monat «hochrechnen» (erfindet Werte).
- **Ausdauer-Check:** zwei Zahlen für dieselbe Aussage (Kopf «Trend 25,1 %», Text «9,8 %») heissen jetzt «Trendlinie» und «Mittel aller Fahrten». Die Trendlinie gibt es erst ab 5 Fahrten statt 3 (bei vier verstreuten Fahrten sagte sie wenig).
- **FTP über die Monate:** zeigt die Schätzung aus den Fahrten pro Monat (`ftpGuess`), nicht die feste FTP (die war jeden Monat gleich). Die eingestellte oder von Strava geholte FTP bleibt das, was Zonen und Belastung rechnet.
- **Plan erfüllt?:** die Wochenzeile zählt «noch offen» neben «fällig», der heutige Eintrag heisst «heute noch offen».
- **Belastung pro Woche:** Trainings, die nur die Uhr aufgezeichnet hat, zählen wie auf Heute und im Planvergleich (`withWatch`) als Aktivitäten, geben aber keine Belastung. Wochen mit Aktivitäten ohne Belastungswert stehen nicht mehr unter «ohne Aktivität». Einfache Spaziergänge der Uhr sind kein Training und zählen nicht.
