# Traum der Woche: Test wartet, bis das Fenster seinen Verlaufsschritt abgegeben hat

PR #1928 · 30.11.2026 · Auftrag: Meldung des Bündlers (Wackler `traum-der-woche.spec.js:59` auf PR 1920)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/traum-der-woche.spec.js`.
- Ursache: Der Test schloss das Traum-Fenster und ging sofort mit `goto('./#/')` zu Heute. Das geschlossene Fenster nimmt seinen Verlaufsschritt (`backClose`) eine Aufgabe später zurück; unter Last machte das den Wechsel zu Heute rückgängig, die Kachel «Traum der Woche» kam nie ins Bild (10 s Zeitlimit, im Retry grün).
- Behebung: Der Test wartet, bis `history.state.pgDialog` weg ist, und geht erst dann weiter (dieselbe Regel wie in den schon behobenen Fällen, siehe `docs/wackelliste.md`). Kein Warten auf Zeit, kein längeres Limit.
- Ehrlich: Lokal nicht nachgestellt (32 von 32 Wiederholungen grün, auch mit 3 Arbeitern); die Ursache folgt aus dem Code von `src/lib/ui/backclose.js` und der Fehlerzeile in der CI («element(s) not found» bei `toBeVisible` der Kachel nach dem Wechsel).
- `docs/wackelliste.md`: neue Zeile, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein Neuigkeiten-Eintrag: für den Nutzer ändert sich nichts.
- Keine Entscheidungsdatei: keine neue Regel, nur eine bekannte Regel angewendet.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
