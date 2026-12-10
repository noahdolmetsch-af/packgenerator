# Verlauf je Sportart: Laufen und Skitour

09.12.2026 · Noah «alle 1-12» (Analysen 2 und 6), Fortsetzung von `docs/decisions/verlauf-rad.md`, gleiche Karte und gleiche Rechenstelle `src/lib/flow/sportverlauf.js`.

- **Laufen:** Tempo bei ruhigem Puls = mittlere Zeit je km der Läufe ab 10 Minuten mit mittlerem Puls zwischen 130 und 150, Halbjahr für Halbjahr (die Mitte, mindestens 3 Läufe je Halbjahr, die letzten 6), mit einem Satz gegen das Halbjahr davor (unter 5 Sekunden Unterschied heisst «etwa gleich»). Halbjahre statt Monate, weil nur 15 von 44 Läufen so einen Puls haben.
- **Skitour:** Höhenmeter, Zahl der Touren je Saison (Juli bis Juni, «2025/26»), nur Touren mit Höhenmetern. Aufstiegstempo gegen Puls entfällt: nur 1 von 8 Touren hat einen Puls.
- Nur lesen, keine neue Datenart, kein `api/`.
- **Zonen-Mix** (Analysen 4 und 8, Noah «alle 1-12»): bei jeder Sportart mit Puls Locker (Z1–Z2) · Tempo (Z3) · Hart (Z4–Z5) der letzten 90 Tage und der 90 Tage davor, an der gemeinsamen Stelle der Woche (`zonesWeek` in `weekmore.js`, `pulsZahlen`/`partsLine`); unter 60 % locker steht ein ruhiger Satz («Viele halten ihn bei etwa vier Fünfteln»), nichts bewertet. Tennis und Eishockey sind dünn belegt (6 und 2 Uhr-Einheiten mit Zonen), sie bekommen den Mix, sobald die Strava- oder Uhrdaten reichen.
