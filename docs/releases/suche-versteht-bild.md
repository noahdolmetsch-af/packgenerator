# Reparatur: Neuigkeit «Die Suche versteht Sätze»

PR #<Nummer> · 19.12.2026 · Auftrag: Reparatur nach PR 2504 (Thread «Suche verbessern und mit KI verknüpfen»)

## Was ist neu
- Das Vorher/Nachher-Bild der Neuigkeit «Die Suche versteht Sätze» (Ich › Suche, Karte «Versteht mehr»), `public/news/suche-versteht/`.
- Das Kästchen «Behoben» heisst im Code `fixed` (vorher falsch `fix`, `tests/whatsnew.test.js` war darum rot).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- PR 2504 ging online, bevor diese Korrektur auf dem Zweig war; sie kommt als eigene Reparatur.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Was ist neu: «Die Suche versteht Sätze» zeigt beim dritten Punkt Vorher/Nachher, das letzte kleine Kästchen steht unter «Behoben».
