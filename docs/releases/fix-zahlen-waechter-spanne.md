# Zahlen-Wächter liest «Übliche Spanne»

PR #(offen) · 15.12.2026 · Reparatur aus dem Thread «Bereich Auswerten verbessern»

## Was ist neu
- `tests/e2e/gesamttest/zahlen-waechter-seiten.spec.js` (Körperwerte) liest auf Auswerten › Stand die neuen Wörter «Übliche Spanne: a bis b» und «Schnitt der letzten 4 Wochen: n» (seit «Auswerten kompakter», PR 2393). Vorher wartete der Test auf «Üblich: …» und wäre im nächsten vollen Nachtlauf rot geworden (lokal nachgestellt: rot vor, grün nach dem Fix, Handy und Desktop).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Keine Aussage gelockert: dieselben Vergleiche (Bereich, Ruhepuls-Band 51–53), nur die Wörter auf der Seite sind neu. Kein App-Code.

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
1. Der nächste volle Nachtlauf (Gesamttest) zeigt den Körperwerte-Wächter grün.
