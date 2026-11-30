# Aktivzonen-Minuten: Zeile in «Ausprobieren» zeigt auf den neuen Ort der Karte

PR (Nummer folgt) · 30.11.2026 · Auftrag: Meldung des Bündlers (die Zeile 0.1338 liess «Ausprobieren» rot werden, sobald ein PR die neuesten Neuigkeiten-Zeilen antippt)

## Was ist neu
- Nichts Sichtbares geändert, nur die Neuigkeiten-Zeile «Aktivzonen-Minuten pro Woche gegen Ruhepuls, HRV oder Schlaf …» (`src/lib/news/haken-analysen.js`): ein Tipp darauf öffnet jetzt Auswerten › Verlauf, wo die Karte «Was Bewegung mit dir macht» seit dem 29.11.2026 steht (vorher Auswerten › Woche). Leuchtet die Karte in den Testdaten nicht, sagt die Zeile, wo sie steht.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Zeile fiel schon auf reinem `main` durch, nicht erst mit einem anderen PR: die Karte zog mit «Meine Uhren und meine Erholung» um, die alte Neuigkeiten-Zeile zeigte noch auf den alten Ort. Kein Fall für die Wackelliste.
- Der Test bleibt unverändert; die Zeile bekommt wie «Garmin gegen Fitbit» einen Ausweich-Text (`where`) mit deutscher Fassung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
