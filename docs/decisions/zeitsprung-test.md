# Zeitsprung-Test: Monatsrechnung rückwärts, und was bis Juli 2027 ruhig bleibt

08.12.2026 · Auftrag: Noah «Ja, testen» (Thread «Zeitsprung-Test bis Juli 2027», Test 3 im Plan «App bis 21.12. fertig und wartungsfrei»)

- **Regel für neuen Code:** Wer einen Monat zurückrechnet, nimmt `((m % 12) + 12) % 12`, nie `m % 12` mit einem möglicherweise negativen `m` (in JavaScript bleibt der Rest negativ). Das war der Fehler in `monthStart` (`src/lib/flow.js`); die gleiche Form steht richtig in `src/lib/training/week/weeks.js`.
- **Geprüft und für gut befunden:** Wochennummern über den Jahreswechsel (KW 53 vom 28.12.2026 bis 3.1.2027, KW 1 ab 4.1.2027), Mitternacht bei offener Seite (31.12. → 1.1., 28.2. → 1.3., 30.6. → 1.7.), Sommerzeit am 28.3.2027, die Draussen-Challenge nach dem 31.12.2026 (zeigt «vorbei» und «Nächstes Ziel wählen», bleibt bis «Schliessen» stehen), alte Touren und Rückblicke im März und Juli, Strava, Google und Abgleich mit 401-Antworten (die App bleibt ruhig; ein 401 des Servers lässt sie den Geräteschlüssel vergessen).
- **Bewusst nicht geändert (Noah entscheidet beim Bericht):** das Wochenfenster «28.–3. Jan.» ohne den Monat vor dem Strich bei einer Woche über zwei Monate; die Skisaison zählt in `skiSeasonOf` ab Juli, in `seasonId` ab Oktober (wirkt nur auf die Saison-Karte im Oktober und November, beide stimmen dort überein).
