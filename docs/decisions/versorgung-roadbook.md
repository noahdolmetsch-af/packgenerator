# Roadbook-Orte auf der Versorgungs-Karte

31.12.2026 · Noah «a) ja» auf die Frage, ob die Karte «Versorgung an der Strecke» auch Orte aus dem eingelesenen Roadbook (La Gloria) aufnehmen soll.

- Quelle: `race.pois` mit Nummer `rb-…` (`race/roadbookkeep.js`). `orte/versorgung-roadbook.js` übersetzt sie (Laden → Laden, Essen, Brunnen, Velo-Laden → Velo; Unterkunft und Warnung: keine) und führt sie mit den OSM-Orten zusammen (`withRoadbook`, `MERGE_KM` 0.5).
- OSM gewinnt bei Lage und Zeiten; das Roadbook füllt nur fehlende Zeiten (`rb: 'hours'`). Rein aus dem Roadbook: `rb: 'place'`, Zeile ohne Link.
- Gelesen, nicht kopiert: bleibt gleich, wenn das Roadbook neu gelesen oder entfernt wird. Verworfen: Einschreiben in `race-poi:<Tour>` (blieben nach dem Entfernen stehen).
