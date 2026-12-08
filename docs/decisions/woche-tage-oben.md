# Seite Woche: die Tage zuerst, Text nur einmal

Noah «3a» 07.12.2026 (Browser-Rundgang, Frage 3): auf der Seite Woche kommen die Tage direkt unter den Titel; Wochen-Abschluss und der Hinweis «Freie Zeit» darunter; «erledigt in Heute abhaken» steht nur noch einmal. Die Reiterreihen gehören zur Arbeit «eine Ebene» und bleiben ausser Betracht.

- Umsetzung in `src/pages/Woche.svelte` (Reihenfolge) und `src/lib/woche/Entry.svelte` mit `quiet` (nur die Seite Woche), `subOf(e, { quiet })` in `src/lib/woche/words.js`.
- Die Zeile unter den Tagen heisst «Durchgestrichen: erledigt in «Heute abhaken»» (`data-week-aktiv-note`).
- Test: `tests/e2e/ablauf-alltag.spec.js` («Meine Woche»), geändert, nicht gelockert: der Eintrag zeigt die Minuten, der Text steht einmal, die Tage beginnen im ersten Bildschirm.
