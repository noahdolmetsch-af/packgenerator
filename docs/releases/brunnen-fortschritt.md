# Brunnen-Suche zeigt, wie weit sie ist

**Was sich ändert:** `loadPois` meldet über `onprogress(i, n)`, welches Stück gefragt wird; der Knopf der Brunnen-Karte zeigt «Suche entlang der Strecke … Stück 3 von 19».

**Befund (Noah 28.12.2026, Bild vom Mac):** Auf La Gloria stand der Knopf minutenlang bei «Suche entlang der Strecke …», ohne zu zeigen, dass etwas läuft (19 Stücke, je bis 25 s pro Kartendienst).

**Was fällt weg:** nichts.

**Selbst entschieden:** Nur bei Touren mit mehr als einem Stück; der Zähler steht im Knopf, keine neue Zeile. Seite erklärt sich selbst, nichts überladen, nichts schlechter.

**Prüfschritte:** siehe `src/lib/news/brunnen-fortschritt.js`.
