# Mehrere Leser derselben Art teilen eine Lesung

30.11.2026 · Auftrag: Noah «Tempo-Pakete: Datenbank beim Start … fortfahren» (Thread «App doppelt so schnell machen»)

- Wer beim Start die Velo-Fahrten braucht, ruft `liteKind(db, 'bike')` (`src/lib/actlite.js`) auf statt `T.where('kind').equals('bike')`. Die Zusammenfassung wird einmal gelesen und geteilt (`SHARE_MS` 8 s), jeder Aufrufer bekommt eine eigene Liste; die Zeilen selbst dürfen nicht verändert werden.
- Die Teilung endet bei jedem Schreiben in `activities` / `activitiesLite` und bei einer Änderung eines anderen Tabs (Dexie `storagemutated`), damit ein gespeicherter Wert sofort überall erscheint.
- Zahlen nennen wir erst nach Wiederholung in zweiter Reihenfolge (Regel vom 29.11.2026): der Gewinn von rund 5 % Gesamtarbeit liegt in der Schwankung, sicher ist nur die kürzere Zugriffszeit (1.4 s → 0.2 s) und weniger Speicheraufräumen.
