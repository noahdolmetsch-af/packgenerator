# Erholung zählt erreichte Ziele (Runde 6, Teil 2)

Noah 28.12.2026 «a) Nach Zielen» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»).

## Was ist neu
- Der Ring «Erholung» zählt erreichte Ziele (`rings` in `src/lib/flow.js`: `rest = { n: erreichte, of: Ziele }`), wie «Bewegen» und wie der Wochenblick. Vorher zählte er die Einheiten der Ziele (Sauna 2× = 2), die Erholung-Seite sagte «2 von 6», der Wochenblick «2 von 5».
- Unter «Erholung abhaken» steht «n Ziele pro Woche» statt «Ziel n pro Woche» (n ist jetzt die Zahl der Ziele).

## Was fällt weg oder rutscht tiefer
- Die Zählung nach Einheiten im Erholung-Ring fällt weg.

## Selbst entschieden
- Selbsterklärend: keine neue Karte, dieselbe Zahl wie im Wochenblick.

## Entscheide (eigene Datei `docs/decisions/widersprueche-jagd-6b.md`)
- 28.12.2026: Noah «a».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge)
1. Training › Erholung: Ring und «Diese Woche n von m» zählen Ziele; unter «Erholung abhaken» steht «m Ziele pro Woche».
2. Auswerten › Wochenblick › «Mehr dazu»: «Erholung» sagt dasselbe n von m.
