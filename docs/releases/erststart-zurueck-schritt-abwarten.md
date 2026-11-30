# Erststart-Tests: auf den Zurück-Schritt des Startfensters warten

PR #PRNR · 30.11.2026 · Auftrag: Meldung des Koordinators, `erststart.spec.js:120` «Beispiele anpassen» war im PR 1894 (Testkopie) rot

## Was ist neu
- Nichts Sichtbares geändert, nur Tests: In `tests/e2e/erststart.spec.js` wartet jetzt jeder Test, der nach dem Schliessen des Startfensters eine neue Adresse aufruft, zuerst auf den Zurück-Schritt des Fensters (`backDone`).
- **Ursache:** Das Schliessen des Fensters macht einen Schritt zurück im Verlauf (`src/lib/ui/backclose.js`). Ging der Test vorher mit `goto('./#/me/data')` weiter, konnte dieser Schritt noch laufen und den Wechsel wieder rückgängig machen: die Seite stand auf Heute, der Klick auf «Beispiele anpassen» fand die Zeile nie (Zeitüberschreitung). Das war im PR 1894 einmal in CI so (Handy, Teil 1), lokal nicht nachzustellen.
- **Fix:** `await backDone(page)` vor dem `goto` im Test «Beispiele anpassen» und, gleiche Lücke, in drei weiteren Tests derselben Datei (mit Beispielen, Sprache im Fenster, «Ich nutze die App schon auf einem anderen Gerät»). Keine feste Wartezeit, nichts gelockert.
- Lokal: die ganze Datei, Handy und Computer, zweimal hintereinander 24 von 24 grün.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die drei weiteren Tests bekommen dieselbe Zeile gleich mit, weil die Lücke gleich ist und ein weiterer roter Lauf sonst nur eine Frage der Zeit wäre.
- Kein Neuigkeiten-Eintrag: es ändert sich nichts für den Nutzer.

## Entscheide
- keine.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
