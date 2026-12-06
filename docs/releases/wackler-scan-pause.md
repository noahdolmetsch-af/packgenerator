# Wackel-Tests: Scan in die Notiz und Pause der Live-Fahrt warten auf den Zustand

Auftrag: Noah 05.12.2026 «1a 2a 3a» (Nachtlauf wieder grün machen, Thread «Wackel-Tests zuverlässig machen»); die beiden Tests meldete der Bündler als je einmal rot (PR 2068, Handy, Wiederholung grün). Nichts Sichtbares geändert, nur Tests.

## Was ist neu
- `tests/e2e/notizen-anhaenge.spec.js` «scan straight into a note»: Der Test setzte das Bild auf die Scan-Seite, sobald die Adresse stimmte. Unter Last war das Aufräumen beim Start der App (`data-ready`) noch nicht fertig, die Seite baut sich dann nochmal auf und das Bild ging verloren (Screenshot: die Scan-Seite steht noch auf «Foto machen», kein Fehler). Der Test wartet jetzt mit `ready(page)`, bis das Aufräumen fertig ist. Vorher 3 von 18 rot (6 parallele Läufer am Handy), nachher 0 von 30.
- `tests/e2e/livepause.spec.js` «Pause: the band says Paused …»: Der Test las die Pause-Zeile aus IndexedDB gleich, nachdem das Band «Pausiert» sichtbar war; die App schreibt den Eintrag einen Moment später (Zeit-Rennen). Er wartet jetzt mit `expect.poll` auf den Eintrag und ebenso auf das Ende der Pause nach «Weiter». 12 von 12 grün unter Last.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Frist verlängert, nichts gelockert, kein neues `waitForTimeout`.
- `packenstrom.spec.js:48` bleibt auf der Beobachtungsliste (sechs Läufe unter Last grün, Notizen in der Wackelliste).

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Tests.
