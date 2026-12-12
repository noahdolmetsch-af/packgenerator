# Form: andere Zeitspannen ausprobieren (Lernprojekt, Teil b)

09.12.2026 · Auftrag: Noah «weiter mit modell» (Thread «Lernen: Fitness, Müdigkeit, Form selbst rechnen»), nach dem Angebot «eigene Zeitspannen statt 42 und 7 Tage»

- **Nur zum Ansehen, nichts gespeichert:** Die App rechnet weiter mit 42 Tagen Fitness und 7 Tagen Müdigkeit (`FIT_DAYS`, `FAT_DAYS` in `src/lib/form.js`). Die eigenen Tage gelten nur im Bereich «Selber nachrechnen» und nur, solange die Zeile offen ist. Grund: Eine Einstellung, die alle Seiten verändert, wäre eine Datenänderung (Backup, Vergleich mit früheren Zahlen) und bräuchte Noahs Ja; als Lernwerkzeug genügt das Ausprobieren.
- **Eine Rechenstelle:** `formSeries` bekommt einen optionalen fünften Parameter `days`; ohne ihn bleibt alles wie vorher (Test in `tests/form-nachrechnen.test.js`). `trySpans` in `src/lib/flow/form/nachrechnen.js` stellt die Form der App neben die Form mit den eigenen Tagen.
- **Grenzen:** 3 bis 120 Tage, ganze Tage; ein leeres oder ungültiges Feld fällt auf 42 beziehungsweise 7 zurück (`cleanSpan`).
- **Offen (Teil c, nicht gebaut):** Belastung aus Pulszonen für Fahrten ohne Wattmesser (heute: relative Anstrengung von Strava oder Puls-TRIMP), und ob die eigenen Tage als Einstellung gelten sollen. Beides nur auf Noahs Wunsch.
