# Stimmungs-Knöpfe und Pfeil bei «Gut zu wissen»

01.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» auf die Probe «besseres Interface»

- **3a:** Die Funde 1 (Stimmungs-Knöpfe bei 320 px abgeschnitten) und 2 («Gut zu wissen · n» ohne Pfeil) kommen zusammen in einen kleinen PR.
- **Fund 1:** unter 360 px sind die fünf Spalten mindestens so breit wie ihr längstes Wort (`minmax(min-content, 1fr)`) mit weniger Abstand; die Schrift bleibt (Schrift-Leiter). Ab 360 px unverändert.
- **Fund 2:** `summary.lrow` mit `ChevronRight` (16) statt einer eigenen Zeile; die Hooks `data-good` und `.good` bleiben.
