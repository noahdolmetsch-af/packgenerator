# «Ruht am längsten» zählt gleichnamige Aktivitäten als eine

PR (Nummer folgt) · 29.11.2026 · Auftrag: Noahs Meldung vom 29.11.2026 («Gym: Das letzte Mal ist 10 Tage her … ich war viel mal im gym und habe es abgehakt»), Thread «Abhaken auf einen Blick verbessern», Reparatur

## Was ist neu
- Noah hat zwei Aktivitäten, die beide «Gym» heissen (die eingebaute und eine eigene). Er hakte heute auf der einen ab, die Zeile «Ruht am längsten» schaute aber auf die andere (letzter Haken 19.11.) und sagte «10 Tage her». Jetzt zählen Aktivitäten mit demselben Namen (ohne Gross-/Kleinschreibung und Leerzeichen, pausierte nicht) für diese Zeile und für den Satz nach dem Haken als eine.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Es wird nichts zusammengelegt oder gelöscht (das macht Noah selbst über «Zusammenlegen?» auf Aktiv). Der Fix rechnet nur anders.
- Verschiedene Namen werden nie geraten zusammengeführt.
- Nur diese Zeile und der Satz nach dem Haken (`daysOfSame` in `src/lib/flow/satz.js`). Der Haken-Verlauf zeigt weiter beide Aktivitäten als eigene Zeilen, bis Noah sie zusammenlegt.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js`, kein neues «Gut zu wissen».

## Entscheide (eigene Datei `docs/decisions/gleiche-namen-ein-haken-ort.md`)
- 29.11.2026: gleichnamige Aktivitäten zählen in «Ruht am längsten» als eine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen: «Ruht am längsten» nennt nicht mehr das «Gym», das du nicht mehr benutzt.
