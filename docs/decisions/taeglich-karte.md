# Täglich: eine Karte für tägliche Erinnerungen (Noah «4a», 13.12.2026)

Thread «Wi gaht's + Datenanalyse», Auftrag «Morgenfragen besser machen … Erinnerungen in der App (jeden Morgen aufs Handy)». Abgestimmt mit dem Thread «Meditation».

- **4a** Gemeinsame Karte «Täglich» unter Ich › Erinnerungen aufs Handy: Morgen (6:45) und Abend (20:30), beide zu Beginn aus. Zwei tägliche Mitteilungen zur gleichen Zeit kommen als **eine** Mitteilung (Meditation und Fragen am Morgen).
- Die eine Stelle ist `src/lib/push/taeglich.js` (Liste `DAILY`, `dailyItems`). Ein weiterer täglicher Eintrag (die Meditation) fügt eine Zeile in `DAILY`, einen Schalter in `KINDS` und sein Erledigt-Feld in `push/client.js` hinzu; der Server (`api/`) ändert sich nicht.
- Die Abendfrage (`moment`) ist in die Karte gezogen und steht nicht mehr doppelt in der Gruppe «Alltag»; ihre Zeit und Logik bleiben (`momentRemind`).
