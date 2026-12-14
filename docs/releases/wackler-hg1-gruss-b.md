# Wackler hg1.spec.js «Gruss B: adjust the buttons»: Umbenennung geht beim nächsten Tipp verloren

Auftrag: Meldung aus dem Thread «Bereich Auswerten verbessern» (lokaler Lauf mit 3 Prozessen einmal rot, Computer). Kein Test wird gelockert, kein festes Warten, keine Frist verlängert, die App bleibt unverändert.

## Was ist neu
- `tests/e2e/hg1.spec.js:301` («Gruss B: adjust the buttons …»): Nach dem Umbenennen von «Gaht so» in «Geht so» tippt der Test sofort «müde ausblenden». Der Editor der Knöpfe (`HelloButtonsEdit.svelte`) rechnet jede Änderung aus der letzten Kopie des Datensatzes, die er kennt (`cfg`, kommt erst nach dem Speichern aus der Datenbank zurück), und schreibt den ganzen Datensatz. Kommt der zweite Tipp vor der Rückmeldung des ersten, schreibt er den alten Namen zurück (Fehlerbild: «Expected substring: Geht so, Received: Gaht so», Zeile 346). Der Test wartet jetzt nach dem Speichern, bis die Zeile den neuen Namen zeigt, und nach dem Ausblenden, bis «hidden» dasteht (die anderen Schritte des Tests taten das schon). Lokal vorher 2 von 42 rot (Computer, 6 Prozesse, gleiche Meldung), nachher 72 von 72 grün (Handy und Computer, je 36).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur den Test geändert. Der «verlorene Schreibvorgang» in der App tritt nur auf, wenn zwei Änderungen im Abstand von Millisekunden folgen; ein Mensch tippt nicht so schnell (Umbenennen öffnet ein Fenster, Speichern schliesst es). Gebaut wurde nichts. Wer den Editor später ohnehin anfasst, kann `saveButtons` die Änderung als Funktion `(cfg) => next` annehmen lassen (Lesen und Schreiben in einer Dexie-Transaktion wie `changeEntry`).

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `hg1.spec.js:301` grün.
