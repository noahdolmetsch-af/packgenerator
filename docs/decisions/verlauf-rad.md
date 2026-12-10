# Verlauf je Sportart: Rad (Watt pro Herzschlag, Pulsanstieg)

09.12.2026 · Noah «alle 1-12» (Analyse-Ideen, Thread «Alle Auswertungen mit allen Daten sicherstellen»), Aufteilung mit dem Thread «Mehr Beobachtungen der Woche»: dort die Sätze der Woche, hier die Verläufe über Monate in einer gemeinsamen Rechenstelle `src/lib/flow/sportverlauf.js`, die Sätze später lesen können.

- Karte «Wie dein Körper antwortet» unten auf «Rückblick pro Sportart», nur wo Strava-Fahrten Leistung und Puls haben und mindestens 2 Monate zusammenkommen. Unabhängig vom Zeitraum oben (letzte 12 Monate mit Fahrten).
- «Ruhige Fahrt»: mittlerer Puls bis zum Ende von Zone 2 (die Zonen der App, `zones.bounds[1]`), Leistung und Puls bekannt, mindestens 30 Minuten. Watt pro Herzschlag = mittlere Leistung durch mittleren Puls; je Monat die Mitte. Vergleich nur mit je mindestens 3 ruhigen Fahrten in den letzten 90 und den 90 Tagen davor. Nichts wird bewertet.
- Pulsanstieg: dieselbe Rechnung wie auf der Seite einer Fahrt (`anstiegPct` in `einheitfakten.js`; Fahrten ab einer Stunde, Hälften mit etwa gleicher Leistung), über die letzten 180 Tage, erst ab 3 Fahrten.
- Nur lesen: keine neue Datenart, kein `api/`, nichts gespeichert; die Zusammenfassungszeilen (`actlite.js`) reichen.
