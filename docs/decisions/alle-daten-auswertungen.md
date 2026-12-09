# Alle Auswertungen mit allen Daten

09.12.2026 · Noah «a» (Auftrag, Ausnahme vom Ideenstopp) und «Ja, automatisch im Hintergrund» (Entscheidkarte, Thread «Alle Auswertungen mit allen Daten sicherstellen»).

- **Erholung nach 1 Minute** liest nicht mehr nur die 60 behaltenen Pulskurven: jedes Training behält eine kleine Ergebniszeile `watch.recov.<id>` (`{ key, day, drop, at }`, höchstens 1500, `src/lib/flow/erholungspeicher.js`). Sie liegt nur auf dem Gerät, nie im Backup und nie im Abgleich; die Kurven bleiben wie bisher begrenzt.
- Fehlende Kurven der letzten 5 Wochen holt die Karte beim Öffnen von selbst (Noah «automatisch im Hintergrund»), bis zu 120 je Besuch, mit dem bestehenden Schritt `hr-curve`, Stopp beim ersten Fehler; der Knopf bleibt zum Wiederholen. Kein `api/`-Umbau, kein Eingriff in Daten oder Backup.
- **Zusammenhänge/Analyse** zählen Trainings, die nur die Uhr kennt, wie einen abgehakten Tag derselben Sportart (`withStrava` mit `watch`, Quelle `loadWatchUnits` in `wochenzahlen.js`); Strava-Gegenstücke zählen nie doppelt.
- **Wächter** `tests/auswertungen-vollstaendig.test.js`: eine erfundene Woche in Noahs Form mit Handzählung (Minuten, gemessen/ca., Einheiten, Haken ohne Minuten, Ringe) gegen jede Rechenstelle; Ruhe/Achtsamkeit zählen nie als Sportstunden. Nicht gelockert.
