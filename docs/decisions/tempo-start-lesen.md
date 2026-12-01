# Tempo: Datenbank beim Start (Paket 3 und 3b)

01.12.2026 · Auftrag: Noah 30.11.2026 «fortfahren», 01.12.2026 «1a» (ein Thema, ein PR)

30.11.2026 · Auftrag: Noah «Tempo-Pakete … fortfahren», «zuerst die Absprache mit dem Heute-Thread suchen» (Thread «App doppelt so schnell machen»)

- Auf Heute werden die `liveQuery`-Speicher, auf die `ready` wartet, nie mit `&&` hintereinander gelesen (`!!$a && !!$b`): ein Speicher wird erst abonniert, wenn er zum ersten Mal gelesen wird, und das `&&` verschiebt das hinter die Antwort des vorigen. Neu: `[$a, $b, …].every(Boolean)`.
- Absprache mit dem Thread «Heute in Bausteine aufteilen» (30.11. 19:21): `ready` aufteilen ist für ihn ok (genau der Zweck der Bausteine), wenn Reihenfolge und Lücken stabil bleiben (Platz vorab reservieren) und der Heute-Wächter sowie `home-0460.spec.js` weiter auf den fertigen Zustand warten; kein Umbau dort in Arbeit, auf main aufsetzen.

30.11.2026 · Auftrag: Noah «Tempo-Pakete: Datenbank beim Start … fortfahren» (Thread «App doppelt so schnell machen»)

- Wer beim Start die Velo-Fahrten braucht, ruft `liteKind(db, 'bike')` (`src/lib/actlite.js`) auf statt `T.where('kind').equals('bike')`. Die Zusammenfassung wird einmal gelesen und geteilt (`SHARE_MS` 8 s), jeder Aufrufer bekommt eine eigene Liste; die Zeilen selbst dürfen nicht verändert werden.
- Die Teilung endet bei jedem Schreiben in `activities` / `activitiesLite` und bei einer Änderung eines anderen Tabs (Dexie `storagemutated`), damit ein gespeicherter Wert sofort überall erscheint.
- Zahlen nennen wir erst nach Wiederholung in zweiter Reihenfolge (Regel vom 29.11.2026): der Gewinn von rund 5 % Gesamtarbeit liegt in der Schwankung, sicher ist nur die kürzere Zugriffszeit (1.4 s → 0.2 s) und weniger Speicheraufräumen.
- 01.12.2026 «1a»: beide Teile in einem PR, darum auch nur eine News-Datei (zwei Dateien in einem Merge bekämen dieselbe Versionsnummer).
