# Buch alle 5 km im Routenbuch

Auftrag: Noah 13.12.2026 22:31 «jetzt» (Anrufliste, Zeitplan, Buch alle 5 km), Thread «Routenbuch für das Hope1000 erstellen».

## Was ist neu
- Neuer Reiter **«Buch»** auf der Buchseite (`src/lib/race/book/BookList.svelte`, Rechnung `bookRows` und `directory` in `src/lib/routenbuch/book.js`).
- Alle 5 km eine Zeile: Kilometer, Höhe, die nächsten fünf Essen, drei Wasserstellen und drei Betten als «+km ab dort»; Sektor-Beginn markiert; ein Tipp auf den Kilometer öffnet «Wo bin ich?».
- Darunter **«Alle Stopps»**: das Verzeichnis nach Kilometern, filterbar nach Essen, Wasser, Schlafen, Velo, Depot, Anderes, je 100.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Keine neuen Daten, keine neue Sicherung: rechnet nur mit der geladenen Buchdatei.
- Kein neuer Funktionseintrag (gleiche Funktion «Routenbuch»).
- Prüfregel (Block 1): erklärt sich selbst (Zeile unter der Überschrift), die lange Liste ist in 100er-Schritten, andere Reiter unverändert.

## Entscheide (eigene Datei `docs/decisions/routenbuch-buch-liste.md`)
- 13.12.2026: Noah «jetzt» zu allen drei Teilen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Reiter «Buch»: alle 5 km eine Zeile mit Höhe und Stopps, Sektor-Beginn markiert.
2. Auf einen Kilometer tippen: «Wo bin ich?» steht auf diesem Kilometer.
3. «Alle Stopps»: Art «Wasser» wählen, nur Wasserstellen; «100 weitere zeigen».
