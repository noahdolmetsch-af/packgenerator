# Verlauf je Sportart: Laufen und Skitour

09.12.2026 · Noah «alle 1-12» (Analysen 2 und 6), Fortsetzung von `docs/decisions/verlauf-rad.md`, gleiche Karte und gleiche Rechenstelle `src/lib/flow/sportverlauf.js`.

- **Laufen:** Tempo bei ruhigem Puls = mittlere Zeit je km der Läufe ab 10 Minuten mit mittlerem Puls zwischen 130 und 150, Halbjahr für Halbjahr (die Mitte, mindestens 3 Läufe je Halbjahr, die letzten 6), mit einem Satz gegen das Halbjahr davor (unter 5 Sekunden Unterschied heisst «etwa gleich»). Halbjahre statt Monate, weil nur 15 von 44 Läufen so einen Puls haben.
- **Skitour:** Höhenmeter, Zahl der Touren je Saison (Juli bis Juni, «2025/26»), nur Touren mit Höhenmetern. Aufstiegstempo gegen Puls entfällt: nur 1 von 8 Touren hat einen Puls.
- Nur lesen, keine neue Datenart, kein `api/`.
