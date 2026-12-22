# Reparatur: «Past trips»-Test legt seine Tour als gefahren an

PR folgt · 22.12.2026 · Auftrag: Koordinator (main rot nach PR 2615, geplante Touren nachfragen)

## Was ist neu
- `tests/e2e/hubs.spec.js`: die Test-Tour «Jura» (3 Tage, vor 6 Tagen gestartet) ist jetzt in der App beendet (`finished`). Vorher war sie nur «Datum vorbei» und zählt seit PR 2615 nicht mehr als gefahren, darum stand sie nicht mehr in «Past trips».

## Was fällt weg oder rutscht tiefer
- nichts (nur Test, kein App-Code)

## Selbst entschieden
- Nichts gelockert: alle Aussagen des Tests bleiben, nur der Ausgangszustand stimmt mit der neuen Regel (`docs/decisions/tour-nachfragen.md`) überein.

## Entscheide
- Keine neue.

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte
1. `hubs.spec.js` läuft grün (Handy und Computer, 8 Tests).
