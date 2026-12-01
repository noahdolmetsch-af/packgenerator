# Training › Woche stimmt

PR #NNNN · 01.12.2026 · Auftrag: Noah «a und alles andere prüfen» (Bild von Training › Woche: «Erledigt 0:06 Std», obwohl zwei Einheiten abgehakt waren), Thread «Wochenplan-Vorschläge verlässlich machen»

## Was ist neu
- **«Erledigt» zählt Abgehaktes** (`handSecs` und `weekNumbers` in `lib/training.js`, `weekRows` in `lib/training/meinplan.js`): eine von Hand abgehakte Einheit (TrainingPeaks oder eigene) zählt mit ihren geplanten Minuten, auch wenn ihr eine kurze Aktivität desselben Tages zugeordnet ist (Ursache des Fundes: 6 Minuten Zwift standen für die ganze Einheit von 1:19). Was die Aktivität schon zählt, wird abgezogen, nichts doppelt. Dieselbe Zahl gilt in der Karte «Diese Woche», in «Auf Kurs»/«Etwas dahinter», im Aufholplan, im Rückblick und in «Meine Woche» (Zahlenseite).
- **Rückblick und Karte nennen dieselben geplanten Stunden**: für die gezeigte Woche zählt der Rückblick auch die Vorschläge des Wochenplans (vorher 6:33 gegen 17.3 Std in der Karte).
- **Zeiten in der Reihenfolge**: Meditation und Dehnen stehen im Tag nach ihrer Uhrzeit (vorher alle unter den Einheiten, 06:45 unter 10:00).
- **Eintrag über mehrere Tage steht einmal** (`joinAllDay` in `lib/training/zeitplan.js`): ein ganztägiger Kalendereintrag über Fr–So steht am ersten Tag mit «Fr–So» dahinter statt an jedem Tag.

## Was fällt weg oder rutscht tiefer
- Der Eintrag über mehrere Tage steht nur noch am ersten Tag (nicht mehr an jedem).

## Selbst entschieden
- Nur von Hand abgehakte **Einheiten mit Datum** (TrainingPeaks, eigene) zählen zusätzlich. Abgehakte Vorschläge des Wochenplans zählen nicht dazu, weil dort nicht feststeht, ob eine Aktivität sie schon gezählt hat (sonst doppelt); das ist als Frage an Noah offen.
- Ohne neuen Text: kein neues `t()`, nur Zahlen und Reihenfolge.
- Fertig-Regel: keine neue Funktion, nur Korrekturen an Training › Woche.

## Entscheide (eigene Datei `docs/decisions/training-woche-zaehlung.md`)
- 01.12.2026: abgehakt zählt mit den geplanten Stunden (Noah «a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Kein Plan geändert.
