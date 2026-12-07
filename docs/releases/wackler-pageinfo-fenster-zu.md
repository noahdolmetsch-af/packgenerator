# Volllauf: «Wusstest du» wartet, bis das Fenster wirklich zu ist

Auftrag: Reparatur mit Vorrang (Volllauf auf main 5f034ac vom 07.12., Computer, `tests/e2e/pageinfo.spec.js:116`, auch im zweiten Versuch rot; der Navigation-Thread sah dasselbe auf seiner Maschine: die Seite blieb auf Auswerten). Der Test wird nicht gelockert.

## Was ist neu
- `tests/e2e/pageinfo.spec.js` («Wusstest du: «Passt zu heute» …»): Das Tipps-Fenster wird mit «Schliessen» zugemacht und gleich danach wird mit `page.goto('./#/pack/past')` die nächste Adresse geöffnet. Das Schliessen gibt den Verlaufseintrag des Fensters erst einen Moment später per `history.back()` ab («Zurück an dieselbe Stelle», `backClose`); kommt dieser Schritt nach der neuen Adresse, macht er den Wechsel rückgängig und die Seite steht wieder auf Auswerten. Der Test wartet jetzt an beiden Stellen, bis der Fensterschritt aus dem Verlauf ist (`history.state.pgDialog` leer), wie es andere Tests dort schon tun (z. B. `abfragen.spec.js`). Kein festes Warten.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur ein Test geändert, die App nicht. Auf der Maschine des Wackel-Threads lief der Test auf main in 10 von 10 Läufen grün (6 Prozesse gleichzeitig), im Volllauf auf der CI und beim Navigation-Thread war er rot: der Wettlauf zeigt sich nur unter Last; die Ursache ist durch den Fehlerbefund («Seite stand noch auf Auswerten») belegt, ein lokales Rot gelang nicht.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: der nächste Volllauf zeigt «Wusstest du» grün.
