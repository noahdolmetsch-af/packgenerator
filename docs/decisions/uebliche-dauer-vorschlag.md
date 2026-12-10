# Übliche Dauer aus deinen Einträgen

09.12.2026 · Noah «a) Vorschlag aus deinen Daten» (Karte, Thread «Alle Auswertungen mit allen Daten sicherstellen»).

- Wo du die Minuten selbst eingetragen hast (von Hand oder mit dem Timer, nie Strava, Uhr oder automatisch), schlägt die Zeile «Übliche Dauer» in Meine Aktivitäten die Mitte der letzten 12 Einträge vor, auf 5 Minuten gerundet. Voraussetzung: mindestens 4 Einträge und ein Unterschied von mindestens 10 Minuten und einem Fünftel zur geltenden Dauer. «Nur abhaken» bekommt nie einen Vorschlag.
- Nichts ändert sich ohne Tipp. Ein Tipp schreibt dieselbe Einstellung `sport.usualMin` wie der Schalter davor, mit Rückgängig; in Haken wird nichts geschrieben. Kein `api/`, keine neue Datenart, kein Eingriff in Backup oder Abgleich.
- Rechenstelle `src/lib/flow/usualvorschlag.js`; die Auswertungen lesen weiter nur `usualFor`.
