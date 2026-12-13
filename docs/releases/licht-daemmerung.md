# Licht und Dämmerung bei den Tourenvorschlägen

PR · 12.12.2026 · Auftrag: Noah «1-5a» (Ausbau der Tourenvorschläge, Idee 5); Thread «Mehr schwere MTB-Touren»

## Was ist neu
- Auf der Tourseite unter «Wetter für diese Tour» steht eine Zeile, wenn der beste Start der Tour erst nach Sonnenuntergang endet: «Zurück gegen 16:10 (Mi., 16.12.), die Sonne geht um 16:50 unter: Nimm Licht mit.» Ist die Tour vorher zurück, steht keine Zeile.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Siehe `docs/decisions/licht-daemmerung.md`. Keine neue Anfrage: die Sonnenzeiten stehen schon in der Stundenvorhersage, die für die Startzeiten geladen wird.
- Selbsterklärend: eine Zeile bei den vorhandenen Wetterzeilen der Tour, nichts über dem Inhalt. Die Zeile steht nur auf der Tourseite (die Liste kennt keine Stundenwerte).

## Entscheide (eigene Datei `docs/decisions/licht-daemmerung.md`)
- 12.12.2026: Noah «1-5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge öffnen, eine lange Tour (9 Stunden oder mehr) öffnen: unter den besten Startzeiten sagt eine Zeile, wann du zurück bist und wann die Sonne untergeht (im Winter bei langen Touren).
2. Eine kurze Tour: keine solche Zeile.
