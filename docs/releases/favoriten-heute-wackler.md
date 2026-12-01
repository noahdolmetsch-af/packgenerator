# Favoriten auf Heute: der Test liest die Lage in einem Schritt

PR #PRNR · 01.12.2026 · Auftrag: Hinweis des Meditation-Threads (favoriten-heute rot auf reinem main)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/favoriten-heute.spec.js` (die Kachel «Favoriten» steht unter «Heute abhaken» und vor der Wand).
- Ursache: Heute baut sich in Teilen auf (Frage am Morgen, Gewohnheiten, Wand). Der Test las zuerst die Lage der Kachel und erst danach die des Blocks «Heute abhaken». Kam dazwischen die Karte «Frage am Morgen» (rund 195 px), standen beide Werte aus verschiedenen Zuständen (Kachel 302 px, Block 497 px) und der Vergleich schlug fehl. Am Handy 2 von 3 Läufen rot, auch auf dem Stand vor PR 1985; mit PR 1985 hat das nichts zu tun.
- Behebung: Kachel, Block und Wand werden in einem Schritt gelesen, und der Test wartet, bis die Reihenfolge stimmt (`expect.poll`). Die Anforderung bleibt dieselbe, kein Warten auf Zeit, keine längere Frist.
- Lokal: nach der Änderung Handy und Computer je 4 von 4 grün (vorher Handy 2 von 3 rot).
- `docs/wackelliste.md`: neue Zeile, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Beobachtung für die Heute-Threads: die Karte «Frage am Morgen» erscheint nach dem ersten Zeichnen und schiebt den Block darunter um rund 195 px nach unten. Das sieht auch ein Mensch als Sprung; nicht in diesem PR geändert.
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
