# Test «Vorlagen»-Reiter kennt den Chip «Automatik» (Reparatur)

Auftrag: Packvorlagen auffindbar, Schritt 5 (PR 2555) brachte den Chip «Automatik» unter Vorlagen; `tests/e2e/mitnehmen.spec.js` erwartete noch drei Chips.

## Was ist neu
- Der Test erwartet jetzt Vorlagen, Bausteine, Automatik, Taschen. Keine App-Änderung.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Kein Lockern: der Test prüft weiter jeden Chip in seiner Reihenfolge, nur mit dem neuen dazu.

## Entscheide
- keine

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert
