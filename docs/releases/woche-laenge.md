# Wochenseite kürzer, nichts abgeschnitten

PR folgt · 06.12.2026 · Auftrag: Notentest 06.12.2026, Anzeige-Funde C (abgeschnittene Zeilen am Handy, Wochenrückblick am Laptop 11,7 Bildschirme); Regel «Platz besser nutzen»

### Was ist neu
- Die zweite Zeile einer zugeklappten Karte (`CardFold`, `.cf-hint`) bricht um, statt mit «…» abgeschnitten zu werden (Handy: «Tagestotal, Wochenpensum, Bericht» 239 px in 230 px).
- Am Computer ab 1200 px Breite stehen im Wochenrückblick (`src/lib/flow/WochenRueckblick.svelte`) «Tagestotal» neben «Wochenpensum». Die Reihenfolge der Seite bleibt, alles andere nimmt die ganze Breite. Gemessen mit den erfundenen Daten etwa ein halber Bildschirm weniger (1440×800).

### Was fällt weg oder rutscht tiefer
- Nichts. Unter 1200 px Fensterbreite steht wieder alles untereinander.

### Selbst entschieden
- Nur die zwei Karten, die gut halbe Breite vertragen, kommen nebeneinander. Das Haken-Raster wird neben «Was auffällt» zu schmal und bleibt ganz breit; «Dein Tag und deine Woche», Zeitraum-Karte, Bericht und Diagramm ebenso (sonst bliebe neben ihnen eine Lücke).
- Die 16,6 Bildschirme am Handy aus dem Notentest kamen vom Aufklappen aller Karten im Test (`__pgCardsOpen`); in der App ist die Seite zugeklappt etwa 3 Bildschirme lang. Dort ändert dieser PR nichts.

### Entscheide (eigene Datei `docs/decisions/woche-laenge.md`)
- 06.12.2026: Notentest-Funde als Folge im selben Ort mitnehmen (Koordinator).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Am Handy Auswerten › Woche: die Zeile «Mehr dazu» zeigt beide Textzeilen ganz.
2. Am Computer (1440 px) Auswerten › Woche, nach unten: Tagestotal neben Wochenpensum.
