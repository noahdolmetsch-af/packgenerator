# Touren liest die Aktivitäten schlank

05.12.2026 · Auftrag: Noah 05.12.2026 19:13 «app schneller machen» (Thread «App doppelt so schnell machen»)

- Eine Liste, die nur kleine Felder zeigt, liest `loadActsLite(db)` (`src/lib/review/actdata.js`, die geteilte Lesung der Zusammenfassung `activitiesLite`). Nur die Seite einer einzelnen Fahrt und alles, was eine Zeile zurückschreibt oder Rohkurven zeichnet, liest `loadActs(db)` (die ganze Tabelle).
- Vor jeder Umstellung wird geprüft, dass die Kette (`tourRows`, `ftpEstimate`, `linesOf`, Zeilen-Komponenten) keine der Rohkurven (`HEAVY_KEYS` in `actlite.js`) liest.
- Messung vor und nach der Änderung im selben Lauf, abwechselnd, mit Noahs Backup nur privat (Regel vom 29.11.2026).
