# Wackelliste: 23 Zeilen nach drei echten grünen Nächten auf «stabil»

PR #2731 · 29.12.2026 · Auftrag: Wackel-Thread (Liste der Zeilen) nach der Lesung des Nachtlaufs durch den Tests-Thread

## Was ist neu
- Reine Doku (`docs/wackelliste.md`): 23 Zeilen von «beobachten» auf «stabil». Jede hat eine #PR in der Fix-Zelle, eine belegte Ursache und einen Fix, der vor dem 27.12. gemergt war.
- Beleg: drei echte grüne Nächte in Folge, alle 35 Aufgaben gelaufen, nichts übersprungen: Handlauf 52187545197 (27.12.), regulär 52307343109 (28.12.), regulär 52442938156 (29.12.). Der übersprungene Lauf 52199433547 (28.12. 01:03 UTC) zählt nicht.
- Neuer Absatz unter dem Kopfsatz sagt das und nennt, was auf «beobachten» bleibt: Zeilen ohne belegte Ursache (aktiv-neu:123, ankunft:9, tote-knoepfe:63, livequellen:114, touren-a2:60, au/termine/daumen, wunschanfrage:139, packenstrom:49) und hoehe-ski:39 (Fix #2713 erst seit 28.12., stabil frühestens nach der Nacht auf den 30.12.).

## Was fällt weg oder rutscht tiefer
- Nichts. Kein Test wird gelockert oder übersprungen; die Liste ändert nur den Stand.

## Selbst entschieden
- Keine Zeile ohne #PR gesetzt (Regel von `tests/wackelliste.test.js`). Die Liste der 23 Zeilen kam vom Wackel-Thread; ich habe pro Zeile geprüft, dass sie auf «beobachten» stand und eine #PR trägt.

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung
