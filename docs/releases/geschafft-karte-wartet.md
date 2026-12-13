# Geschafft-Tests: erst tippen, wenn die Karte «Satz nach dem Haken» geladen ist

Auftrag: Wackler `geschafft.spec.js:205` («own length», Handy), im e2e-part 2 von PR 2354 rot (Kopf blieb auf «45 Min» statt «75 Min»), beim zweiten Lauf grün; der PR berührt den Test nicht (Koordinator). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert.

## Was ist neu
- `tests/e2e/geschafft.spec.js`: Auf der Seite «Geschafft» lädt die Karte unter dem Kopf («Der Satz nach dem Haken») einen Moment später als der Rest, weil sie alle Haken liest. Bis dahin steht ein Platzhalter (`[data-geschafft-satz-wait]`, 112 px hoch). Die echte Karte ist am Handy etwa 109 px höher: Wenn sie ankommt, rutschen die Dauer-Knöpfe, das Feld «Eigene Dauer» und der Knopf «Setzen» nach unten. Auf einer langsamen CI geschieht das mitten in der Folge Knopf antippen, Zahl tippen, «Setzen» antippen. Das Antippen zielt auf die alte Stelle, «Setzen» wird nicht getroffen, nichts wird gespeichert, der Kopf bleibt auf der zuerst gewählten Dauer (45 Min). Lokal gemessen: Knopf «Setzen» liegt bei 423 px mit Platzhalter, bei 532 px danach. Die drei Tests, die auf dieser Seite tippen («Haken zuerst», «Eigene Dauer», Strava-Gefühl), warten jetzt, bis der Platzhalter weg ist (`cardLoaded`), und tippen erst dann.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests geändert. Der Fund selbst ist ein kleiner App-Mangel (der Platzhalter soll laut Kommentar verhindern, dass die Knöpfe «unter dem Finger springen», ist aber zu niedrig): Vorschlag an den Besitzer der Seite, die Höhe des Platzhalters an die Karte anzupassen. Das ändert Sichtbares und gehört nach den Regeln mit Bildern in einen eigenen PR, nicht in diesen.
- Beweis siehe Meldung; die App wurde nicht geändert.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten Läufe zeigen `geschafft.spec.js` grün.
