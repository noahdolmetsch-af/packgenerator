# Gipfelbuch ruhiger, zweiter Teil: Position setzen, «neue Orte», Zahlen-Wächter

01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), auf meine Vorschläge 2 bis 4 und die Fragen 1 bis 4 (alle ★).

- **Position setzen** (Vorschlag 4b): `positionOffers()` in `src/lib/gipfelkatalog.js` bietet bis zu drei Katalogorte gleichen Namens (auch ohne «Pass», Höhe höchstens 400 m daneben), dazu den höchsten Punkt der Fahrt eines Besuchs (`topOfRide`); `parseLatLon()` in `src/lib/gipfelbuch.js` liest zwei Zahlen aus einer Karten-App. Geschrieben wird nur nach einem Tipp (`editPlace` mit `lat`/`lon`, mit Rückgängig). Kein neues Datenformat: die Felder `lat`/`lon` gibt es schon.
- **«n neue Orte»** (Frage 3a, Noahs ★): das Album sortiert nach dem Jahr des ersten Besuchs, die Liste zählt Besuche und «n neu». Die Albumjahre sagen jetzt «n neue Orte» (nicht «n Karten»); so heisst dieselbe Zahl überall «neu».
- **Zahlen-Wächter** (Frage 4a): `tests/e2e/gesamttest/zahlen-waechter-gipfelbuch.spec.js` vergleicht neue Orte, Orte, höchsten Punkt, Höhenmeter, Besuche, Temperatur und Orte ohne Position von Hand gezählt mit Kachel, Album, Liste, Karte und Ortsseite.
- **Kleinigkeiten** (Frage 2a): Vorschlagszeile einzeilig und niedriger, Zahlenzeile am Handy in drei Spalten, Gerätewert ohne Umbruch (geschützte Leerzeichen).
- **Nicht in diesem PR:** die drei Ideen a (offene Orte auf der Route), b (Zeiten als Linie) und c (Gipfelbuch im Jahresrückblick), je ein eigener PR; c wird mit den Threads «Mein Jahr 2026» und «Dein Jahr 2026» abgestimmt, damit es nur einen Jahresrückblick gibt.
