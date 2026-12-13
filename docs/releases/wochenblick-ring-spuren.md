# Wochenblick: Ziele im Ring und die Woche in Spuren

PR folgt · 13.12.2026 · Auftrag: Noah «jetzt D und E» (13.12.2026), Skizzen D (Wochenring) und E (Spuren-Karte), Thread «App aus einem Guss umsetzen»

## Was ist neu
- **D, «Ziele im Ring»** (`src/lib/flow/WochenRing.svelte`): in «Mehr dazu» stehen die Ziele der Woche als ein Ring, ein Stück pro Ziel (voll = erreicht, blass = begonnen, leer = noch offen), in der Mitte «n von m, Ziele erreicht». Unter dem Ring eine Liste mit einer Zeile pro Ziel (echte Knöpfe, «n von m»); ein Tipp lässt das Stück leuchten und zeigt seine Zahlen in der Mitte. Die Zahlen kommen aus der einen Zielrechnung (`weekGoalRows` in `weekreview.js`, gleiche Regeln wie «Ziele erreicht» in den fünf Zahlen). Ab zwei Zielen; mit einem Ziel steht es schon in den fünf Zahlen.
- **E, «Die Woche in Spuren»** (`src/lib/flow/WocheSpuren.svelte`, Rechnen in `src/lib/weektracks.js`): eine Spalte pro Tag, Spuren für Bewegen (Minuten aus den Einheiten von «Woher?»), Schlaf in der Nacht danach, Ruhepuls (Punkt) und Stimmung (Antworten aus Wi gaht's). Eine Spur ohne Werte fehlt; die Karte erscheint erst bei Bewegung und mindestens zwei weiteren Werten. Wenn die Daten es hergeben, ein ruhiger Satz zur Nacht nach dem längsten Tag (nur bei drei anderen Nächten und mindestens 30 Minuten Unterschied). Jede Zelle hat einen Vorlese-Text.
- Beide Karten sind kurz bzw. breit nach den Regeln der Computer-Breite (der Ring steht neben einer anderen kurzen Karte, die Spuren über die ganze Breite).

## Was fällt weg oder rutscht tiefer
- Nichts. Die Karten «Alles, was du angelegt hast» und der Wochenstreifen bleiben unverändert; der Ring steht über der Liste, die Spuren über dem Streifen.

## Selbst entschieden
- Selbsterklärend-Prüfung: beide Karten stehen in «Mehr dazu» (nichts neu über dem Inhalt), haben je einen Erklärsatz, sagen, was gezählt wird, und bewerten nichts (kein Rot/Grün; «kürzer/länger» nur als Lage).
- Stärke des Satzes zur Nacht: Das ist eine Beobachtung, kein Ratschlag; er erscheint nur bei genug Nächten.
- Der Ring ist aus SVG-Pfaden und HTML-Knöpfen (keine Diagrammbibliothek), die Spuren aus HTML/CSS.

## Entscheide (eigene Datei `docs/decisions/wochenblick-ring-spuren.md`)
- 13.12.2026: D und E gebaut (Noah «jetzt D und E»); F, G, H bleiben Skizzen.

## Stand im Plan (roadmap.md / vorhaben.md)
- «App aus einem Guss»: Wochenblick nach Zweispalten (PR 2305) und Satz/Band/leerer Zustand (PR 2308) jetzt Ring und Spuren.

## Prüfschritte (nach dem Merge)
1. Auswerten › Wochenblick › «Mehr dazu»: «Ziele im Ring» zeigt ein Stück pro Ziel und «n von m» in der Mitte.
2. Ein Tipp auf eine Zeile unter dem Ring lässt ihr Stück dicker werden.
3. «Die Woche in Spuren» zeigt eine Spalte pro Tag mit Bewegung, Schlaf, Ruhepuls und Stimmung.
