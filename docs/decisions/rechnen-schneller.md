# Heute rechnet beim Start weniger

29.11.2026 · Auftrag: Noah «a» 29.11.2026 16:32 (Thread «App doppelt so schnell machen»: «womit sollen wir anfangen? a ★ mit 1 und 2 gleichzeitig, als zwei PRs»; Ziel «schneller, so schnell als möglich» ersetzt die 5,6 s)

- Das CPU-Profil des Starts von Heute (Noahs Backup, Handy 390 × 4) zeigte als zweitgrössten Posten nach dem Lesen der Datenbank die Rechnungen mit Tagen und Uhrzeiten: Tage addieren (`addDays`, `shiftDay`), Wochentage und das Umrechnen von Uhrzeiten nach Europe/Zurich, bei dem für jeden Aufruf ein `Intl.DateTimeFormat` gebaut wurde.
- Neu: `src/lib/daymath.js` merkt sich Tag → Tageszahl und Tageszahl → Text. `addDays`/`daysBetween` (flow.js), `shiftDay` (training.js) und der Wochentag (flowms.js) geben dieselben Antworten wie vorher (Gleichwertigkeit in `tests/daymath.test.js` gegen die alten Formeln). Die Zeitformate in `zurichAt` (fitbittraining.js), `zurichDay` (kmbook.js) und `localDayOf` (lake.js) werden einmal gebaut.
- Regel für neuen Code: kein `new Intl.DateTimeFormat(…)` in einer Funktion, die in einer Schleife läuft; Tage mit `shiftDays`/`weekdayOf` aus `daymath.js` rechnen.
- Gemessen: Arbeit des Hauptthreads in den ersten 28 s 15.8 / 20.3 s → 14.1 / 14.3 s (Referenz-Bau im selben Lauf).
