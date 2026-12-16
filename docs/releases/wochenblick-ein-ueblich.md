# Wochenblick: ein einheitliches «Üblich»

PR folgt · 13.12.2026 · Auftrag: Noah «3a» (13.12.2026, nach der Prüfung des Wochenblicks), Thread «App aus einem Guss umsetzen»

## Was ist neu
- «Üblich» ist in der Woche ein Wert: die Mitte der bis zu 26 Wochen davor (bei laufender Woche die gleichen Tage). Dieselbe Zahl steht im Satz unter «Gut gelaufen», in der Tabelle «Rhythmus und Vergleich», in «Deine Woche» auf Heute, im «Blick nach vorn» (dort für die ganze Woche) und bildet die Mitte des Bandes unter den fünf Zahlen.
- Eine einzelne lange Ferienwoche zieht «üblich» nicht mehr hoch (vorher das Mittel von 4 Wochen). Die Sätze sagen «Mitte der 14 Wochen davor» statt «Mittel der 4 Wochen davor».
- Gemeinsame Rechnung: `usualWeeks`/`usualWeek` in `src/lib/weekrhythm.js`.

## Was fällt weg oder rutscht tiefer
- Das Mittel der 4 Wochen als «üblich» fällt weg; Zahlen können sich leicht ändern (Mitte statt Mittel, 26 statt 4 Wochen).

## Selbst entschieden
- Selbsterklärend-Prüfung: Jeder Satz mit «üblich» nennt seinen Zeitraum («Mitte der 14 Wochen davor, je bis Freitag»), nichts wird bewertet.
- Ab zwei Wochen mit etwas gibt es einen Wert (wie bisher), das Band erst ab acht Wochen.
- Nicht angefasst, weil es andere Fragen sind: das Diagramm «Wochenpensum» (eigener Durchschnitt der gezeigten Wochen, nur bei «Alles»), der Wochenvorschlag in Training › Woche (4 ganze Wochen), Schlaf und «Z1–Z2» (eigenes Mittel), die Karte «Aktiv» mit «Mittel der 4 Wochen». Bei Wunsch folgen sie.
- Tests angepasst, weil die Regel mit Absicht anders ist: `tests/weekrhythm.test.js` (Mitte statt Mittel, Fixture mit 4 Wochen statt `USUAL`); neu: ein Test, dass die Mitte der 26 Wochen mit der Mitte des Bandes übereinstimmt, und `tests/e2e/wochenblick-ueblich.spec.js`.

## Entscheide (eigene Datei `docs/decisions/wochenblick-ein-ueblich.md`)
- 13.12.2026: Noah «3a».

## Prüfschritte (nach dem Merge)
1. Auswerten › Wochenblick: der Satz unter «Gut gelaufen» («mehr als deine üblichen …») und die Tabelle «Rhythmus und Vergleich» nennen dieselben üblichen Stunden.
2. Die Sätze nennen «Mitte der … Wochen davor».
3. «Blick nach vorn» nennt die übliche ganze Woche mit demselben Zeitraum.
