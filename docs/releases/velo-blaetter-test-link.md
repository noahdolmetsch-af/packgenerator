# Test: Link «Auftrag als Blatt» (velo-blaetter)

PR folgt · 01.01.2027 · Reparatur ohne App-Änderung. Der PR «Werkstatt-Seite, zweite Runde» (2844) nannte den Link unter dem Auftrag «Auftrag als Blatt»; `tests/e2e/velo-blaetter.spec.js` suchte noch «Werkstatt-Auftrag». Die Reparatur kam nach dem Merge an, darum hier einzeln.

## Was ist neu
- Nichts in der App; der Test sucht den Link unter seinem neuen Namen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Nur diese eine Zeile im Test; Blattname «Werkstatt-Auftrag» im Blatt selbst bleibt.

## Entscheide
- keine
