# Gipfelbuch im Jahresrückblick: ein Baustein für «Mein Jahr»

01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee c; Noah «1a» im Thread «Mein Jahr 2026» (es gibt nur einen Jahresrückblick, das Gipfelbuch steckt darin).

- **Ein Baustein, keine eigene Seite:** `src/lib/flow/GipfelJahr.svelte`, Eingabe `year` (Zahl, `<GipfelJahr year={2026} />`). Er lädt Gipfelbuch, Wetter und Fahrten selbst und hat einen eigenen Titel «Gipfelbuch 2026» und den Link «Gipfelbuch öffnen»; die Seite «Mein Jahr» rechnet nichts nach und braucht keine eigene Überschrift dazu.
- **Eine Rechnung:** `gipfelJahr(book, year, wx, sources)` in `src/lib/gipfeljahr.js`. Besuche, Orte, neue Orte, höchster Punkt und Höhenmeter lesen dieselbe Stelle wie die Zahlenzeile des Gipfelbuchs (`coreOf`); der wärmste und der kälteste Tag nehmen das Wetter des Ortes zuerst und den Velocomputer nur ohne Wetter (wie die Albumkarte). Der Lieblingsmonat braucht drei Besuche und einen Monat, der vorn liegt (bei Gleichstand keiner).
- **Ohne Besuch im Jahr:** eine ruhige Zeile «Im Gipfelbuch steht für {Jahr} noch kein Besuch» mit dem Link, keine Nullen.
- **Wächter (für die Seite «Mein Jahr»):** wer den Baustein einbaut, ergänzt im Zahlen-Wächter (`tests/e2e/gesamttest/zahlen-waechter-gipfelbuch.spec.js`) eine Zeile: dieselben erfundenen Daten, Block `[data-gipfeljahr]` gegen die Kachel `[data-core-line]` des Gipfelbuchs (neue Orte, höchster Punkt, Hm). Hand gezählt im Einheitstest `tests/gipfeljahr.test.js`. Die Zeilen des Blocks tragen `data-gj-visits`, `-fresh`, `-top`, `-hm`, `-warm`, `-cold`, `-month`.
- **Nicht gebaut:** «Zeit hoch im Jahresvergleich» (Idee b liefert `timesUp` dafür bereit), Karte des Jahres.
