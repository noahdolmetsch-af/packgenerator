# Gipfelbuch: Karte des Jahres als «Nur neue Orte»

01.01.2027 · Auftrag: Noah «1a 2a 3a» (01.01.2027 22:08, Thread «Gipfelbuch mit impeccable testen»).

- **Idee 3, Karte des Jahres: ja.** Gebaut als Schalter im bestehenden Zeitraffer der Gipfel-Karte statt als zweite Karte: wer ein Jahr wählt, kann mit «Nur neue Orte» die Orte hervorheben, die in diesem Jahr zum ersten Mal besucht wurden. Noah wählte «a» (bauen), auch wenn ich «b» (lassen) empfohlen hatte, weil das Album die Zahl «n neue Orte» schon zeigt; die Karte zeigt dazu, wo diese Orte liegen.
- **Eine Rechnung:** `newIn(book, year)` in `src/lib/gipfelzeitraffer.js` (erster Besuch im Jahr); die Zeile «Neu {Jahr}: …» (`zrLine`) und der Schalter lesen dieselben ersten Besuche (`firstDays`).
- **Standard aus:** Die Karte sieht ohne Tipp aus wie bisher; in einem Jahr ohne neuen Ort gibt es den Schalter nicht (nichts hervorzuheben).
- **Idee 1, Namen nie mitten im Wort trennen: ja.** `hyphens: auto` in `AlbumKarte.svelte` ist weg (`manual`); Umbruch nur an Leerzeichen oder am eigenen Bindestrich des Namens. Das längste Wort entscheidet (`longest`): bis 10 Buchstaben wie bisher, 11 bis 13 eine Stufe kleiner (`--fs-small`), damit «Jungfraujoch» ganz neben dem «…» steht; erst ab 14 Buchstaben, wo keine Schrift mehr passt («Glaubenbielenpass»), trennt der Browser an der Silbe. `overflow-wrap: break-word` bleibt als letzte Notlösung.
- **Idee 2 (Zeit hoch im Jahresvergleich, Noah «2a»):** wartet, bis «Mein Jahr 2026» online ist; folgt als eigener PR auf dieser Seite.
