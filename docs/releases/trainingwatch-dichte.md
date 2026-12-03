# Dichte-Regel: ein übrig gebliebener Wert auf «Training an der Uhr»

PR (Nummer folgt beim Öffnen) · 03.12.2026 · Auftrag: Noah «1-5a» 01.12.2026 (Mausmodus, Dichte-Wächter), Reparatur des Stils-Prüfers auf main

## Was ist neu
- Nichts Sichtbares geändert, nur: `src/pages/flow/TrainingWatch.svelte` schrieb nach dem Merge von «Fitbit-Einheiten mit Pulsverlauf» noch `min-height: 44px`. Die Dichte-Regel (`scripts/style-lint.mjs`, Regel `dichte`) wurde zeitgleich online gestellt und fand den Wert erst danach. Jetzt steht dort `var(--tap)`: am Handy bleibt es 44 px, am Computer mit Maus wird es 36 px.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine eigene kleine Reparatur, weil der Stils-Prüfer sonst bei jedem offenen PR rot würde.

## Entscheide (eigene Datei `docs/decisions/trainingwatch-dichte.md`)
- Keine neue Entscheidung; die Regel steht in `docs/decisions/dichte-mausmodus.md`.
