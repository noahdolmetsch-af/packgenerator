# Wackler «Eine Zahl für die Woche» (einheiten-woche.spec.js:7)

Auftrag: Wackler vom Bündler (22.12.). Kein Test wird gelockert, kein festes Warten, die App bleibt unverändert. PR #2634.

## Was ist neu
- `tests/e2e/einheiten-woche.spec.js:7` («one number for the week on Aktiv …»): Der Test las den Satz der Wochenkarte (`[data-week-glance] .wgl`) nach dem Neuladen genau einmal. Die Karte wird zuerst gezeichnet und danach mit den Zeilen der Woche gefüllt; wer in dieser Zeit liest, bekommt nicht den fertigen Satz, und die Prüfung «passt auf das Muster» schlug fehl (Handy und Computer, lokal 5 von 24 rot). Der Test wartet jetzt (`expect.poll`), bis der Satz «Diese Woche: … (Mo bis So)» da ist, und vergleicht erst dann. Handy 18 von 18 grün.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur der Test geändert, die App nicht. Ob die Karte beim ersten Zeichnen einen anderen Text zeigen darf, ist für Menschen unsichtbar (Bruchteile einer Sekunde); nicht angefasst.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand: die nächsten vollen Läufe zeigen `einheiten-woche.spec.js` grün.
