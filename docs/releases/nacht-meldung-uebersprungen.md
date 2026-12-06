# Nacht-Meldung: ein übersprungener Lauf zählt nie als grün

Auftrag: Hinweis des Koordinators 06.12.2026 (zu PR 2098, «Seit N Nächten nicht grün»): Der geplante Lauf von 02:19 UTC wurde vom Wächter als «success» gemeldet, obwohl alle Testjobs übersprungen waren; der echte Lauf um 05:24 UTC war rot. Ein übersprungener Lauf darf die Serie nie beenden. Nichts Sichtbares geändert, nur Test.

## Was ist neu
- `tests/nacht-meldung.test.js`: neuer Test. «Grün» heisst nur, wenn Browsertests und Gesamttest wirklich `success` sind; `skipped` oder leer gibt «ROT» und `gruen()` ist falsch. Dazu prüft er, dass der Bericht-Schritt in `volle-pruefung.yml` bei einem übersprungenen Start nicht läuft (`if: always() && needs.e2e-part.result != 'skipped'`): so schreibt ein übersprungener Lauf weder «alles grün» noch ändert er die Serie (der Beginn der roten Serie bleibt im Issue).
- An der Zählung selbst ändert sich nichts: sie war schon richtig, der Test hält es fest.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Nächte zählen als Kalendertage seit dem Beginn der roten Serie; eine übersprungene Nacht verlängert die Serie, beendet sie aber nicht.

## Entscheide (für decisions.md)
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts Sichtbares geändert, nur Test.
