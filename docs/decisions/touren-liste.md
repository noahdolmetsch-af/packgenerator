# Touren neu ordnen: eine Stelle für Vergangenes, mit Umschalter

14.12.2026 · Auftrag: Noah «A» auf die Karte «Wie sollen Tourenbuch, Vergangene Touren und Fahrten zu einer Liste werden?» (Thread «Täglichen impeccable-Test um 4:40 einrichten», Touren neu ordnen, Paket 4); dazu Noah «a» im Zahlen-Abgleich vom 13.12.

- Auf Fahrten steht oben ein Umschalter **«Rückblicke · Tourenbuch · Tabelle»**. Rückblicke ist die Seite Fahrten selbst, Tourenbuch die Liste aller Touren, Tabelle die frühere Seite «Vergangene Touren». Alle Adressen (`#/debrief`, `#/debrief/logbook`, `#/pack/past`) und alle Daten bleiben.
- Die Zeilen «Tourenbuch» und «Vergangene Touren» auf der Seite Fahrten und der Abschnitt «Alle Touren und Fahrten» fallen weg; der Umschalter ersetzt sie.
- Dieselben Wörter für dieselbe Zahl: «n Touren gefahren in 12 Monaten» (oder «im Jahr 2026», «in allen Jahren»), «n Einträge in allen Jahren» (Tourenbuch) und «n ohne Rückblick», in Fahrten, Tourenbuch und Tabelle. Eine Stelle baut die Zeile: `ridesLine` in `src/lib/review/state.js`.
