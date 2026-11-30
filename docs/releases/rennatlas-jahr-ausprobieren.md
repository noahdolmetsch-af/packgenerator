# Rennatlas Jahr: Zeilen in «Ausprobieren» zeigen nur auf das, was es in den Testdaten gibt

PR (Nummer folgt) · 30.11.2026 · Auftrag: Meldung des Bündlers (zwei Zeilen von 0.1368 machten «Ausprobieren» am Handy rot, sobald ein PR die neuesten Neuigkeiten-Zeilen antippt)

## Was ist neu
- Nichts Sichtbares geändert, nur zwei Neuigkeiten-Zeilen in `src/lib/news/rennatlas-jahr.js` («Rennatlas › Jahr …» und «Favoriten werden auf der Liste und der Karte gleich gezählt …»): ein Tipp darauf öffnet den Rennatlas wie bei den anderen Rennatlas-Zeilen. Der zweite Schritt («Tippe auf «Jahr»» / «Tippe auf «Karte»») ist aus dem Pfad der Zeile gefallen: er braucht eine geladene Rennliste, die die Testdaten nicht haben; die Testanleitung der Meldung nennt ihn weiter.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Zeilen fielen schon auf reinem `main` am Handy durch (nicht von einem anderen PR verursacht); es fiel erst auf, als ein PR die neuesten Zeilen antippte. Am Computer waren die Zeilen in meinem Lauf grün, am Handy rot: ein Schritt, der auf einen Reiter des Rennatlas zeigt, findet am Handy nichts, solange keine Rennliste geladen ist. Kein Fall für die Wackelliste.
- Der Test bleibt unverändert; die Zeilen bekommen denselben einen Schritt wie die anderen Rennatlas-Zeilen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
