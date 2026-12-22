# Wackler «Runden-Zeile» (mittagsrunde.spec.js:81)

Auftrag: Wackler vom Bündler (22.12., Retry grün im Nachtlauf). Kein Test wird gelockert, keine feste Wartezeit, die App bleibt unverändert. PR #2653.

## Was ist neu
- `tests/e2e/mittagsrunde.spec.js:81` («the line on top of Heute names the open round …»): Der Test tippt zweimal auf `[data-step="8"]` in der Karte der Mittags-Runde. Die Zeile oben («1 Frage wartet») zählt aus der gespeicherten Antwort, die Karte springt erst einen Moment später zur zweiten Frage. Tippt der Test in dieser Lücke, trifft er noch die erste Frage und nimmt ihre Antwort wieder weg («dieselbe Zahl noch einmal nimmt sie weg»): die Zeile bleibt bei «2 Fragen warten» und verschwindet nie. Lokal vorher 3 von 25 rot (Computer), nachher 40 von 40 grün. Der Test wartet jetzt auf «Frage 2 von 2», wie es der Nachbartest schon tut.
- `paket-q.spec.js:155` (einmal rot im Nachtlauf, Retry grün) war lokal nicht nachstellbar (0 von 25) und bleibt auf der Wackelliste «beobachten».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Test geändert, die App nicht: ein Mensch tippt nicht in der Lücke von wenigen Millisekunden.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `mittagsrunde.spec.js` grün.

## Zusatz: Wackelliste nach dem grünen Lauf von PR 2634

Im grünen Lauf auf dem Stand 69d305 liefen vier Tests erst im Retry grün: `packenstrom.spec.js:49` (trotz der Reparatur aus PR 2634, die Zeile geht deshalb von «stabil» zurück auf «beobachten», eine zweite Ursache ist offen), `dazu-noetig.spec.js:106` (steht schon als «beobachten»), `impeccable2-velos.spec.js:17` und `testdata-reste.spec.js:16` (neu, «offen»). Dazu `paket-q.spec.js:155` (einmal rot, lokal 0 von 25, «beobachten»). Selbst entschieden: keine Test- oder App-Änderung dafür, nur die Liste ehrlich halten.
