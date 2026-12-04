# Layout-Wächter wartet auf den Seitentitel

PR folgt · Auftrag: Bündler 04.12. («guard layout group 4», Computer, Seite Packen, «0 h1», einmal unter Last rot, allein grün). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/guard.spec.js`, Funktion `settle()`: Der Wächter las die Seite zweimal im Abstand von 250 ms und nahm sie als fertig, sobald beide Lesungen gleich waren. Eine Seite, die unter Last noch leer ist, liest sich zweimal gleich (zweimal «0 Seitentitel»), und der Wächter meldete einen Fehler, den es auf der fertigen Seite nicht gibt. Er wartet jetzt zuerst auf einen sichtbaren Seitentitel (`h1`, höchstens 10 s) und darauf, dass keine «Lädt …»-Zeile mehr steht (höchstens 10 s), und misst erst dann wie bisher.
- Weich: Eine Seite, die wirklich keinen oder zwei Titel hat, wird weiter gemeldet, nur nach der Frist. Keine Frist verlängert, kein Wert gelockert, kein Eintrag in der Basisliste.
- Gruppe 4 am Computer 3 von 3 grün (46 s, 45 s, 29 s, unter Last).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Gleiche Art Wartefix wie beim Bausteine-Wächter (PR 2038): auf den Zustand der Seite warten, nicht auf die Uhr. Für den Handy-Teil und die anderen Gruppen gilt dasselbe, weil `settle()` für alle gleich ist.
- Der Fehler war nicht reproduzierbar, die Ursache ist aus dem Messablauf geschlossen; die Wackelliste führt die Zeile bis zu einer Woche ohne Rot als «beobachten».

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
