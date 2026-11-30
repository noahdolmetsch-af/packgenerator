# Tests: Vergangene Touren mit «weitere zeigen» und Stern in der Tour-Kopfzeile

Reparatur von main (Handy-Tests rot nach PR 1908 «Lange Listen» und PR 1904 «Favoriten»). Nichts Sichtbares geändert, nur Tests.

## Was ist neu
- `tests/e2e/v0490.spec.js` (c) Vergangene Touren): nach dem Wechsel auf «Alle» klickt der Test «… weitere zeigen», weil das Handy zuerst sechs Touren zeigt (PR 1908).
- `tests/e2e/trips-0301.spec.js` (N8, N9): der Knopf mit dem Namen der Tour in der Kopfzeile wird mit `exact: true` gesucht. Der Favoriten-Stern daneben (PR 1904) trägt den Namen der Tour in seiner Beschriftung, darum fand der Test zwei Knöpfe.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Beide Tests bleiben so streng wie vorher: sie prüfen dieselben Dinge, nur der Knopf wird genauer gesucht beziehungsweise der Rest der Liste zuerst aufgeklappt.
- Dass die Handy-Auswahl (`scripts/ci-map.mjs`) diese Dateien bei den beiden PRs nicht mitlaufen liess, ist noch zu klären (Bündler).

## Prüfschritte (nach dem Merge)
1. Die beiden Tests laufen auf dem Handy grün.
