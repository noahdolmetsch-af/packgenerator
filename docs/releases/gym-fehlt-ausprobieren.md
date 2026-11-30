# Zählen? und Zusammenlegen: Zeilen in «Ausprobieren» sagen, wo es sie gibt

PR (Nummer folgt) · 30.11.2026 · Auftrag: Meldung des Bündlers (zwei Zeilen von 0.1347 machten «Ausprobieren» am Handy rot, sobald ein PR die neuesten Neuigkeiten-Zeilen antippt)

## Was ist neu
- Nichts Sichtbares geändert, nur zwei Neuigkeiten-Zeilen in `src/lib/news/gym-fehlt.js` («Zählen?» steht auf Aktiv unter den Kacheln … und «Dieselbe Sportart zweimal … Zusammenlegen …»): leuchtet die Karte oder der Hinweis nicht (die Testdaten haben keine Trainings der Uhr ohne Haken und keine doppelte Sportart), nennt die Zeile jetzt, wo und wann sie erscheinen. Deutsche Fassung ist dabei.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Zeilen fielen schon auf reinem `main` am Handy durch (lokal mit den neuesten 200 Zeilen reproduziert), nicht erst mit einem anderen PR. Kein Fall für die Wackelliste.
- Der Test bleibt unverändert; die Zeilen bekommen wie andere Zeilen, die Daten brauchen, einen Ausweich-Text (`where`).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
