# Wackelliste: Fenster «Diese Woche einplanen» messen

Auftrag: Eintrag des Wackel-Threads vom 07.12. in `docs/wackelliste.md`.

## Was ist neu
- Drei Zeilen in `docs/wackelliste.md`: `einplanen-heute.spec.js:87` (Fenster wurde gemessen, während es noch einfährt, einmal rot bei PR 2185; Fix liegt im PR 2192 des Wochenplan-Threads (die Zeile für einplanen-heute:87 stand schon auf main)), `einplanen-vorschlaege.spec.js:111` (gleiche Messung, noch nicht rot) und eine Beobachtungszeile für `hg1.spec.js:148`, `knoepfe.spec.js:249` und `testdata-reste.spec.js:35` (gleiches Muster «einmal lesen gleich nach sichtbar», bisher kein Rot).
- Kein Test und keine App geändert.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur Eintrag, kein eigener Fix: PR 2192 deckt beide `einplanen-*`-Tests ab, die drei übrigen Tests wurden nie rot.

## Entscheide (für decisions.md)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
Nichts von Hand.
