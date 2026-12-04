# Test-Fix: Jetzt dran hat am Tag vor der Tour vier Zeilen

Nichts Sichtbares geändert, nur der Test `heute-startseite.spec.js` («sections, greeting …») kennt jetzt die vierte Zeile «Kurzcheck am Velo» (PR 2027, Warteliste 1). Er erwartet vier Zeilen statt drei und prüft die neue Zeile; nichts wurde gelockert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Zahl bleibt eine harte Erwartung (4), damit eine weitere ungewollte Zeile auffällt.

## Nachtrag
- Die News-Datei hatte nur einen Prüfschritt; `tests/wasneu.test.js` verlangt mindestens zwei. Ein zweiter Schritt steht jetzt drin, der Test wurde nicht gelockert.
