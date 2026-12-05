# Nachthalt-Routine: zwei schnelle Haken zählen beide

PR (Nummer folgt) · 05.12.2026 · Auftrag: Wackel-Fund im Test «Night stop routine» (rennen-check.spec.js:305, am Computer), Thread «Rennen»

## Was ist neu
- Hakt man in Rennen › Rennen-Check › «Nachthalt-Routine» zwei Schritte schnell hintereinander ab, ging der erste Haken manchmal verloren: der zweite Tipp baute die Liste aus dem Stand, den die Seite vor dem Zurückkommen des ersten Speicherns hatte, und überschrieb ihn. Der Haken baut seine Änderung jetzt aus dem Stand, wie er im Speicher gerade ist (`StopRoutine.svelte`, `ctx.save` mit Funktion).

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Der Test (`rennen-check.spec.js:305`, zwei `check()` hintereinander, dann «2 von 8 erledigt») bleibt unverändert; er war am Computer zweimal rot (einmal im grossen Lauf, einmal einzeln) und deckt den Fehler genau ab.
- Dasselbe Muster (Änderung aus dem Stand der Seite gebaut) gilt vermutlich auch an anderen Stellen, etwa beim Nachtlauf-Fund «Packtag S2b»; hier nur Rennen, die anderen gehören den anderen Threads.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Rennen-Check › Nachthalt-Routine: zwei Schritte schnell hintereinander abhaken: «2 von 8 erledigt», auch nach dem Neuladen.
