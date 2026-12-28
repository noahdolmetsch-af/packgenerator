# Prüfung: ein Label bricht keinen laufenden Handy-Teil mehr ab

PR #2718 · 28.12.2026 · Auftrag: Noah «Ja» auf die Frage des Koordinators (Handy-Prüfung bricht manchmal grundlos ab)

## Was ist neu
Nichts Sichtbares in der App, nur die Prüfung auf GitHub (`.github/workflows/deploy.yml`, Aufgabe `e2e-part`). Workflow-Änderung mit Noahs «Ja».

- **Ursache:** `ok` und `voll` starten je einen Lauf mit denselben Handy-Teilen derselben Gruppe. Mit `cancel-in-progress: true` bricht der zweite Lauf die Teile des ersten ab, obwohl beide denselben Stand prüfen. Der Sammel-Haken «e2e (phone)» des abgebrochenen Laufs blieb rot und hielt den Merge auf (Beispiel: Läufe 52194054909 und 52194055128 vom 28.12. 00:19 UTC, vier Teile abgebrochen, «e2e (phone)» rot, ohne dass ein Test fehlschlug).
- **Neu:** `cancel-in-progress: ${{ github.event.action != 'labeled' }}`. Ein Label wartet hinter dem laufenden Teil und bricht nichts ab. Ein Push (neuer Stand) bricht den alten Lauf wie bisher ab. `tests/ci-image.test.js` prüft beides.
- Preis: wird `voll` gesetzt, während der schnelle Lauf noch läuft, beginnt der volle Lauf erst nach ihm (bis etwa 13 Minuten später).

## Was fällt weg oder rutscht tiefer
- Nichts (kein Test, keine Prüfung entfällt; nur das gegenseitige Abbrechen derselben Stand-Läufe).

## Selbst entschieden
- Variante «Label wartet» statt «abgebrochener Lauf zählt nicht rot»: Die zweite Variante würde einen von Hand abgebrochenen Lauf als bestanden zählen lassen, das wäre eine Lockerung.

## Entscheide (eigene Datei `docs/decisions/ci-label-bricht-nicht-ab.md`)
- 28.12.2026: Label bricht keinen Handy-Teil desselben Stands ab (Noah «Ja»).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge)
Nichts von Hand. Zu beobachten: ein PR, bei dem `ok` und `voll` kurz nacheinander gesetzt werden, hat danach keinen abgebrochenen Lauf mit rotem «e2e (phone)» mehr; der zweite Lauf startet nach dem ersten.
