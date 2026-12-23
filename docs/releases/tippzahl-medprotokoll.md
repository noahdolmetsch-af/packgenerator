# Reparatur: «Protokoll» der Meditation wieder höchstens 3 Tipps von Heute

PR folgt · 23.12.2026 · Reparatur (Regel 5: bricht main einen Test, geht die Reparatur vor), gefunden im Thread «Beste Tourenplanung aller Welten skizzieren»

## Was ist neu
- «Alles hier» im Bereich Aktiv zeigt jetzt auch die Funktion «Protokoll» (Meditation › Reiter «Protokoll»), gleich nach dem «Meditationslog». Damit ist die Seite wieder in höchstens 3 Tipps von Heute erreichbar.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Test «jede Funktion höchstens 3 Tipps von Heute» (`tests/e2e/tippzahl.spec.js`) war seit dem Merge des Meditationsprotokolls (PR 2680) auf dem Handy rot, weil die Seite `#/flow/act/meditation/log?view=protokoll` nur über den Reiter erreichbar war. Der Thread dazu ist abgeschlossen; die kleinste Reparatur ist ein Eintrag in `src/lib/alleshier.js`, so wie die Regel es nennt («Alles hier»). Kein Test gelockert, `tests/tipps-basis.json` unverändert.
- Geprüft: `tests/e2e/tippzahl.spec.js` auf dem Handy gegen den Quelltext grün (196 Seiten, 11 weiter als 3 Tipps, alle in der erlaubten Liste); vitest alleshier, tippzahl, tipps, appstand, newsgo, whatsnew grün.

## Entscheide
- Keine neuen.
