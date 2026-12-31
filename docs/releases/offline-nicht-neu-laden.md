# Ohne Netz nicht neu laden

31.12.2026 · Reparatur; gefunden beim Handy-Test zur KI-Suche ohne Internet (Thread «Hören-Bereich mit impeccable testen»).

## Was ist neu
- Fehlt ohne Internet ein kleiner Teil der App (zum Beispiel beim Öffnen der Suche), bleibt die App, wie sie ist. Seit dem Frischladen bei fehlendem Teil (PR «Fehlt ein Teil der App nach einer neuen Version, lädt sie frisch») hat sie sich in diesem Fall frisch geladen und die «Kein Internet»-Seite des Browsers gezeigt, auch unterwegs ohne Netz.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Reparatur ohne Frage; kein Bild (keine sichtbare Änderung ausser dass die Browser-Fehlerseite ausbleibt).
- Das Frischladen bei einer neuen Version bleibt, nur mit Netz.

## Entscheide
- `docs/decisions/offline-nicht-neu-laden.md`.

## Stand im Plan
- keiner betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Handy im Flugmodus, App öffnen, Suche antippen: die Suche öffnet sich, keine «Kein Internet»-Seite.
