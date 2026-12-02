# Knöpfe am Handy: der Test wartet auf die fertige Breite

PR #2000 · 01.12.2026 · Auftrag: Prüfung von PR 1977 (knoepfe.spec.js:196 einmal rot, im Wiederholen grün)

## Was ist neu
- Nichts Sichtbares geändert, nur der Test `tests/e2e/knoepfe.spec.js` (Handy: Aktionen unter dem Text, volle Breite).
- Ursache: Nach `setViewportSize` auf 320 las der Test `scrollWidth` sofort; die Seite hatte sich noch nicht neu gelegt und meldete noch 384 statt höchstens 320. Dasselbe Muster wie bei `sets.spec.js:190` (PR 1977).
- Behebung: Die Hilfsfunktion `noSideways` wartet jetzt auf die fertige Breite (`expect.poll`). Die Anforderung (kein seitliches Scrollen) bleibt gleich, kein Warten auf Zeit, keine längere Frist.
- Lokal: Handy 6 Wiederholungen beider Tests der Datei, 12 von 12 grün.
- `docs/wackelliste.md`: neue Zeile, Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Keine Entscheidungsdatei und kein Neuigkeiten-Eintrag: keine neue Regel, keine App-Änderung.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
