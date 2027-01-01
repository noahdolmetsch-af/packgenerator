# Gipfelbuch: Zeiten hoch, offene Orte auf der Route, Baustein fürs Jahr

01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee b «Schneller als letztes Mal».

- **Eine Rechnung:** `timesUp()` in `src/lib/gipfelbuch.js` liest die Steigungen aller Besuche eines Ortes, ältester zuerst. `fastestUp()` (Kachel «schnellste Zeit hoch») und `timeLine()` (die neue Linie) bauen darauf; beide Stellen zeigen dieselbe schnellste Zeit. Der Jahresrückblick (Paket 4) soll dieselbe Rechnung lesen.
- **Die Linie:** erst ab zwei Zeiten, unter «Besuche» auf der Ortsseite (kein neuer Block über dem Inhalt, Content first). Jede Zeit mit Jahr (oder Kurzdatum, wenn zwei Zeiten im selben Jahr liegen), die schnellste grün. Darunter ein Satz: «Deine schnellste bisher: 1:22 schneller als die Zeit davor.» oder «Letztes Mal 2:09 langsamer als deine schnellste.»
- **Nicht gebaut:** ein Liniendiagramm. Bei zwei bis fünf Zeiten sagt die Zeile mehr auf weniger Raum als ein Bild.

## Idee a: offene Orte auf der geplanten Route
01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee a.

- **Die Regel:** `routeGaps()` in `src/lib/gipfelroute.js` legt die Linie der geplanten Tour gegen den Katalog des Gipfelbuchs. Ein Ort zählt, wenn die Linie höchstens 600 m an ihm vorbeiführt (`SURE_KM`, dieselbe Regel wie beim Finden auf Fahrten, «Eine Regel für Pässe») und wenn er in einer Sammlung steht, die nicht ausgeblendet ist. Hat das Gipfelbuch den Ort (nach Name oder nach einem Besuch in der Nähe, `placeFor`), fehlt er nicht.
- **Die Anzeige:** eine ruhige Zeile unter der Karte einer geplanten Tour (`RouteGaps.svelte`): «1 Ort auf dieser Route fehlt dir in «Pässe über 2000 m»: Furkapass.» mit «Sammlungen ansehen». Höchstens drei Namen, dann «und n weitere». Gehören die Orte zu verschiedenen Sammlungen, steht «noch nicht in deinem Gipfelbuch». Ohne Lücke keine Zeile (nichts Neues über dem Inhalt, Content first).
- **Nur ein Hinweis:** es wird nichts geschrieben. Den Besuch trägt man nach der Fahrt ein, wie bisher über «Gefunden in deinen Fahrten».
- **Nicht gebaut:** eigene Listen zählen nicht mit (sie haben nur Namen, keine Lage); mehrtägige Touren zeigen die Zeile auch, die Linie ist die ganze Route.

## Idee c: ein Baustein für «Mein Jahr»
01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (01.01.2027 14:41, Thread «Gipfelbuch mit impeccable testen»), Idee c; Noah «1a» im Thread «Mein Jahr 2026» (es gibt nur einen Jahresrückblick, das Gipfelbuch steckt darin).

- **Ein Baustein, keine eigene Seite:** `src/lib/flow/GipfelJahr.svelte`, Eingabe `year` (Zahl, `<GipfelJahr year={2026} />`). Er lädt Gipfelbuch, Wetter und Fahrten selbst und hat einen eigenen Titel «Gipfelbuch 2026» und den Link «Gipfelbuch öffnen»; die Seite «Mein Jahr» rechnet nichts nach und braucht keine eigene Überschrift dazu.
- **Eine Rechnung:** `gipfelJahr(book, year, wx, sources)` in `src/lib/gipfeljahr.js`. Besuche, Orte, neue Orte, höchster Punkt und Höhenmeter lesen dieselbe Stelle wie die Zahlenzeile des Gipfelbuchs (`coreOf`); der wärmste und der kälteste Tag nehmen das Wetter des Ortes zuerst und den Velocomputer nur ohne Wetter (wie die Albumkarte). Der Lieblingsmonat braucht drei Besuche und einen Monat, der vorn liegt (bei Gleichstand keiner).
- **Ohne Besuch im Jahr:** eine ruhige Zeile «Im Gipfelbuch steht für {Jahr} noch kein Besuch» mit dem Link, keine Nullen.
- **Wächter (für die Seite «Mein Jahr»):** wer den Baustein einbaut, ergänzt im Zahlen-Wächter (`tests/e2e/gesamttest/zahlen-waechter-gipfelbuch.spec.js`) eine Zeile: dieselben erfundenen Daten, Block `[data-gipfeljahr]` gegen die Kachel `[data-core-line]` des Gipfelbuchs (neue Orte, höchster Punkt, Hm). Hand gezählt im Einheitstest `tests/gipfeljahr.test.js`. Die Zeilen des Blocks tragen `data-gj-visits`, `-fresh`, `-top`, `-hm`, `-warm`, `-cold`, `-month`.
- **Nicht gebaut:** «Zeit hoch im Jahresvergleich» (Idee b liefert `timesUp` dafür bereit), Karte des Jahres.
