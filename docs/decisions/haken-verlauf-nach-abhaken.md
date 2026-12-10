# Haken-Verlauf als Link nach dem Abhaken

- **09.12.2026 13:16, Noah:** «Haken verlauf als link, nachdem man eine aktität abhehakt hat (optionaler absprung)».
- **09.12.2026 13:18, Noah «b»:** auf die Frage «a ★ auf die Liste nach dem 21.12. / b jetzt bauen, als Ausnahme wie beim Gipfelbuch» → jetzt bauen. Ausnahme zur Regel «Neue Ideen bis 21.12.2026 nur auf die Liste» (Block 4), die sonst gilt.
- Umsetzung: In der Meldung nach dem Abhaken steht unter «Als Nächstes» neben «Was du geschafft hast» der Link «Haken-Verlauf» (`VERLAUF_HREF` in `src/lib/flow/ui.svelte.js`). Er führt zu `#/auswerten/woche?teil=verlauf`; die Seite öffnet «Mehr dazu» und die Karte «Haken-Verlauf» und springt dorthin, wie der Chip «Haken-Verlauf». Nichts springt von selbst.
