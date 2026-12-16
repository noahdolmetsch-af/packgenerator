# Zwei Wackler aus PR 2356 (Lauf 49175672977): Adresswechsel in «Übergänge» und «Zurück an die Stelle»

Auftrag: Reparatur mit Vorrang (Volle Prüfung von PR 2356, Teil 5; Tests-Thread). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert, die App bleibt unverändert.

## Was ist neu
- `tests/e2e/uebergaenge.spec.js:143` («U004, U005, U008, U25a», Handy) und früher `:221` («U006») haben dieselbe Ursache im Hilfsschritt `go` (Adresse öffnen, neu laden). Wer eine Adresse nur im Hash ändert, öffnet kein neues Dokument: `goto` kehrt schon zurück, bevor der Browser die neue Adresse hält, und das darauf folgende `reload` lädt dann noch die Adresse des vorherigen Antippens (Fehlerbild: «Notiz» statt «Weiter zu Unterwegs», Seite steht auf `#/ride`). Der Verlauf der Seite zeigt es: Hash `#/pack` gesetzt, dann «load» mit `#/ride`. Passiert, wenn das Antippen (hier «Tour wieder öffnen») nur etwa 30 ms vor dem `goto` zurückliegt. `go` wartet jetzt, bis die Adresse im Browser die neue ist (`toHaveURL`), und lädt dann neu. Lokal vorher 4 von 36 rot (gleiche Meldung wie in der CI), nachher 60 von 60 grün. Der frühere Fix für U006 (auf Touren-Reiter und `pgDialog` warten) bleibt richtig, ist aber nur ein Teil davon.
- `tests/e2e/zurueck-stelle-aufbau.spec.js:162` («Eingang legt Heute darunter») und vier gleichartige Stellen der Datei: Die Seite merkt sich ihre Stelle einen Frame nach dem Scrollen (`keep` in `scrollmem.js`, per `requestAnimationFrame`). Wechselt der Test im selben Frame die Adresse, ersetzt die Unterseite die Seite schon vor dem Merken, der Browser klemmt die Stelle auf 765 statt 900, und «Zurück» landet dort (genau die gemeldete Abweichung 135, bei 120 erlaubt). Nachgestellt: scrollen und Adresse im selben Schritt ändern gibt 3 von 6 rot mit «Received 135». Ein Mensch kann das nicht (zwischen Wischen und Tippen liegen Frames). Der Test wartet jetzt vor jedem Adresswechsel zwei Frames (`placeKept`, der eigene Schritt der Seite), nicht eine Zeit.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Tests geändert, die App nicht. Ob die App den Zustand «Stelle noch nicht gemerkt» selbst abfangen soll (`leavePage` ohne vorheriges `keep`), betrifft nur Menschen, die im selben Frame scrollen und die Adresse wechseln; nicht gebaut.
- `go` wartet bei jedem der 21 Aufrufe auf die gleiche Adresse (`url.hash === hash`); die ganze Datei läuft damit grün (Handy und Computer).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `uebergaenge.spec.js` und `zurueck-stelle-aufbau.spec.js` grün.
