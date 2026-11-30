# PR-Auswahl: je Datei fragen, über 250 Tests alles laufen lassen

30.11.2026 · Auftrag: Noah «Ja» (30.11.2026 15:07) auf die Frage a des Wackel-Tests-Threads (Bündler-Frage von PR 1912: warum liefen `v0490.spec.js` und `trips-0301.spec.js` bei PR 1904 und 1908 nicht mit)

- **Entscheid:** (1) Die Karte (`specsFor`, `scripts/ci-map.mjs`) wird für jede geänderte Datei einzeln gefragt (`mappedPerFile`). Eine Datei, die sie nicht einordnen kann (Startdatei, neue Datei, Seite ohne Adresse), bringt nichts Eigenes mit, hebt aber die Tests der übrigen Dateien nicht mehr auf. (2) Kommen aus allen Dateien zusammen mehr als `MAX_SPECS` (250) Tests zusammen, laufen alle Tests, wie es der Kommentar immer sagte (vorher lief nur der Kern, also 16 statt 345).
- **Grund:** PR 1904 änderte Startdateien (Heute, Suche …): es lief nur der Kern (14), obwohl die übrigen Dateien allein 218 Tests ergeben hätten. PR 1908 ergab 345 Tests und lief wegen der Grenze nur mit dem Kern (16). In beiden Fällen blieben `v0490` und `trips-0301` weg, main wurde rot (Reparatur PR 1912).
- **Kosten:** grosse PRs laufen länger (bis alle fünf Handy-Teile); ein kleiner PR mit einer Startdatei läuft mit den Tests seiner anderen Dateien. Das ist keine «Schwer»-Stufe: das Label «voll» wird dafür nicht verlangt.
- **Unverändert:** Die schnelle Stufe eines «Schwer»-PR bleibt schnell (über 250 Tests nur der Kern; «voll» lässt alles laufen). Der Nachtlauf läuft weiter alles.
- **Abgelehnt:** (b) alles lassen, nur den Kommentar an `MAX_SPECS` korrigieren; der Nachtlauf bliebe das einzige Netz.
