# Wackler «Test-Reste» und «Auftrag für den Velomech», dazu Meldung für «Strom im Teil»

Auftrag: Wackler vom Bündler (22.12., je einmal rot, Retry grün). Kein Test wird gelockert, keine feste Wartezeit, die App bleibt unverändert. PR #2661.

## Was ist neu
- `tests/e2e/testdata-reste.spec.js:16` («Test and example leftovers …», Handy): Der Test maass den unteren Rand des Fensters, während es noch von unten hochfuhr (1637 px statt höchstens 845). Er wartet jetzt, bis die Ränder des Fensters 10 Bilder lang gleich bleiben (Zustand, keine Zeit), und misst dann. 30 von 30 grün.
- `tests/e2e/impeccable2-velos.spec.js:17` («Auftrag für den Velomech …»): Der Test zählte die Aufträge in «Pflege» sofort nach der Überschrift. Die Liste entsteht aus vier getrennten Abfragen (Velos, Touren, Aufgaben, Besuche) und wächst mit jeder; gezählt wurde 0, die Werkstatt-Seite zeigte danach 3. Der Test zählt jetzt erst, wenn die Zahl 15 Bilder lang gleich bleibt. Die Ursache folgt aus dem Wert im CI-Lauf (erwartet 0, erhalten 3); mit gebremster CPU war sie nicht nachzustellen (der grosse Testdatensatz hält schon 1,5-fach nicht durch).
- `tests/e2e/packenstrom.spec.js:49` («Strom im Teil …»): Im CI blieb der Test einmal 90 s ohne Fehlerbild hängen, auch mit den Änderungen aus PR 2634. Lokal nicht nachzustellen (24 von 24 mit 4-fach gebremster CPU grün). Der Lesehelfer `item` (Datenbank lesen) meldet jetzt, wenn die Datenbank nicht antwortet, nach 8 s mit dem Namen des Schritts statt stumm zu warten. Das ist eine Diagnose, keine Ursachenbehebung; der Eintrag bleibt auf der Wackelliste «beobachten».

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests geändert, die App nicht.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen die drei Tests grün; bleibt `packenstrom.spec.js:49` wacklig, nennt die Meldung jetzt den Schritt.
