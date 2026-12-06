# Favoriten: Chips am Handy in einer Reihe

PR #2134 · 06.12.2026 · Reparatur zu «Favoriten verlässlich» (PR 2112), Auftrag des Bündlers: der Handy-Dichte-Wächter war auf `#/quick@330` rot («28 % halbleere Zeilen, Basis 21 %»).

## Was ist neu
- Die Gruppen-Chips über der Favoriten-Liste stehen am Handy (bis 700 px Breite) in **einer** Reihe, die seitlich scrollt, statt in drei bis vier Zeilen, die vor der Hälfte der Breite enden (`src/lib/quick/FavList.svelte`). Am Computer brechen sie wie bisher um. Die Reihe gilt auf der Seite «Favoriten» und im Fenster «Alle».

## Was fällt weg oder rutscht tiefer
- Nichts fällt weg. Am Handy sieht man nicht mehr alle Gruppen auf einmal; die Reihe wischt man zur Seite («Alle» steht vorn).

## Selbst entschieden
- Prüfregel (Block 1): (1) erklärt sich selbst: dieselben Chips, dieselbe Bedeutung. (2) Nicht überladen: weniger Höhe vor der Liste, mehr Favoriten auf dem ersten Bildschirm. (3) Nichts ist schlechter: kein Chip fehlt, alle sind erreichbar; die Tippfläche bleibt 44 px.
- Keine Änderung der Handy-Dichte-Basis: der Wert wird wieder besser, die Basis bleibt.
- Keine «Was ist neu»-Zeile: dieselbe Neuheit wie «Favoriten verlässlich», nur eine Nachbesserung.

## Entscheide (eigene Datei `docs/decisions/favoriten-handy-dichte.md`)
- 06.12.2026: Bündler: Wert muss wieder ≤ Basis sein, kein Basis-Nachzug.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts ändert sich.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy «Favoriten» öffnen: die Chips stehen in einer Reihe und lassen sich zur Seite wischen; darunter beginnt die Liste höher als vorher.
2. Einen Chip tippen: nur diese Gruppe; «Alle»: wieder alles.
