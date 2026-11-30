# Auf Kurs?: Zeile in «Ausprobieren» zeigt auf eine Karte, die es immer gibt

PR (Nummer folgt) · 30.11.2026 · Auftrag: Meldung eines anderen Threads (der Test «Ausprobieren» war rot, sobald ein PR die Neuigkeiten-Zeilen antippt)

## Was ist neu
- Nichts Sichtbares geändert, nur die Neuigkeiten-Zeile «Die Challenge «Draussen» sagt, ob du heute noch ans Ziel kommst …» (`src/lib/news/auf-kurs.js`): ein Tipp darauf öffnet jetzt die Seite Challenges und leuchtet die Zeile «Auf Kurs», und ohne laufende Challenge den Knopf «Start». Vorher zeigte sie auf Aktiv, wo es ohne laufende Challenge nichts zum Leuchten gibt.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Fehler hängt nicht vom Tag ab: die Zeile fand von Anfang an keine laufende Challenge im Test (die Testdaten haben keine). Im PR «Auf Kurs?» lief «Ausprobieren» für diese Zeile nicht mit, darum fiel es erst auf, als ein anderer PR die neuesten Zeilen antippte. Kein Fall für die Wackelliste.
- Der Test bleibt unverändert; die Zeile bekommt wie die anderen Draussen-Zeilen einen Ausweich-Ort (`[data-outdoor-start]`).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
