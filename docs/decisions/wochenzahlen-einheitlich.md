# Wochenzahlen: «x von y geplanten Einheiten» auf Aktiv, Woche und im Wochen-Abschluss

Teil 2 von `docs/decisions/letzte-woche-zahlen.md` (Noah «a» 14.12.2026). Eine Rechenstelle: `weekShareOf` und `planShare` in `src/lib/training/wochenzahlen.js`; der Aktiv-Kopf liest den Store `weekShare` (`flow/weekunits.js`), die Woche und der Wochen-Abschluss (`closeWithShare`) dieselbe Zahl. Training, Ziele und Auswerten folgen in eigenen PRs.
