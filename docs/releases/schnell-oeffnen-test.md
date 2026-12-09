# Test «Schnell öffnen»: die Zeile auf Heute lässt aus, was der Gruss schon anbietet

PR folgt · 09.12.2026 · Auftrag: Koordinator (Reparatur mit Vorrang, main rot im langen Handy-Teil)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/schnell-oeffnen.spec.js`: Er erwartet auf Heute vier Favoriten in der einzeiligen Zeile statt sechs, weil «Heute fahren» und «Was ziehe ich an?» dort fehlen, wenn der Gruss sie schon als Knopf anbietet (Noah «3a» 08.12.2026, PR 2229). Das Fenster zum Ändern zeigt weiter alle sechs.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Test ist nicht gelockert: Er prüft jetzt genau, welche zwei Favoriten fehlen (die beiden Knöpfe des Grusses) und dass die übrigen vier da sind.
- Die Ursache war PR 2229 («Eine laufende Tour steht nur einmal auf Heute»), nicht PR 2227 («Heute ruhiger»); das Fenster zum Ändern prüft der Test weiter mit sechs.

## Entscheide
- Keine neuen; folgt Noahs «3a» vom 08.12.2026 (`docs/decisions/` des PR 2229).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
- Nichts Sichtbares: nach dem Merge ist der lange Handy-Teil auf main wieder grün.
