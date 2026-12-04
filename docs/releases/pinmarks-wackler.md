# Quick Links: Merkzeichen-Test wartet auf die richtige Seite

PR #2024 · Auftrag: Koordinator und Bündler 03.12. (pinmarks.spec.js:43 am Handy auf main rot, Paket 4 blockiert). Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/e2e/pinmarks.spec.js` «a pin lights up its card; a view is pinned at the page title»: Nach dem Wechsel von Heatmap zu Touren steht das Merkzeichen der alten Seite (`[data-pinview="#/heatmap"]`) noch kurz da, bis `PinMarks` nach seiner 300-ms-Pause neu sucht. Der Test nahm dieses alte Zeichen, las dessen Adresse und suchte danach in Quick Links eine Zeile, die es nie gab. Er wartet jetzt auf das Zeichen der Touren-Seite selbst (`[data-pinview^="#/trips"]`). Kein Warten auf Zeit, eine echte Störung scheitert weiter nach der Frist.
- 24 von 24 grün am Handy unter Last (6 Worker plus 4 Dauerläufer); vorher auf main 1 von 4 rot.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Test geändert. Dass die Merkzeichen der alten Seite kurz stehen bleiben, trifft die Nutzerin kaum (ein Tipp in dieser Zehntelsekunde würde die Ansicht der alten Seite merken); als Beobachtung an den Besitzer von Quick Links weitergegeben, nicht gebaut.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
