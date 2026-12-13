# Wochenblick: ein einheitliches «Üblich»

13.12.2026 · Noah «1-5a», Punkt 3a (nach der Prüfung des Wochenblicks), Thread «App aus einem Guss umsetzen»

- **Regel:** «Üblich» heisst in der Woche überall dasselbe: die Mitte (Median) der bis zu 26 Wochen davor, bei laufender Woche die gleichen Tage, Pausenwochen und leere Wochen ausgelassen; die mittlere Hälfte ist das Band unter den fünf Zahlen. Ab zwei Wochen mit etwas gibt es einen Wert, ab acht auch das Band.
- **Vorher drei Werte für dieselbe Woche:** Mittel der 4 Wochen davor (Satz «mehr als dein übliches», Rhythmus-Tabelle, Heute-Karte), Mittel der 3 ganzen Wochen (Blick nach vorn), Band über 26 Wochen. Eine lange Ferienwoche zog das Mittel hoch.
- **Gemeinsame Stelle:** `usualWeeks` und `usualWeek` in `src/lib/weekrhythm.js`; `weekBands` (`src/lib/weekband.js`), `weekNotes` und `weekAhead` (`src/lib/weekreview.js`) lesen sie.
- **Bleibt anders, mit Grund:** Das Diagramm «Wochenpensum» (nur bei «Alles») zeigt den Durchschnitt der gezeigten Wochen als eigene Zeile und sagt das; die Wochen-Planung (Training › Woche) rechnet mit den letzten 4 ganzen Wochen für ihren Vorschlag; Schlaf und «Z1–Z2» vergleichen mit ihrem eigenen Mittel. Das sind andere Fragen, sie folgen, wenn Noah es will.
