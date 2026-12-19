# Klarere Woche, bessere Suche

PR (Nummer folgt) · 19.12.2026 · Auftrag: Noah «Kompletter klicktest. Verbesserungen aus Nutzersicht direkt implementieren» (Thread «Ganze App als Nutzer durchklicken und verbessern»)

## Was ist neu
- «Diese Woche»: Die Zeile mit der Palme (Abwesenheit) beginnt mit dem Wort «Abwesend», vorher standen nur Palme und Tage da.
- Suche: «urlaub», «dunkelmodus» und «reifen wechseln» führen jetzt zu den Ferien, zu Ich › Darstellung und zum Werkstatt-Spick (vorher «Nichts gefunden»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Prüfregel (Block 1): Erklärt sich die Seite selbst? Ja, besser als vorher (die Palme allein war ein Rätsel). Überladen? Nein, ein Wort mehr in einer vorhandenen Zeile. Schlechter geworden? Nein.
- Die Suche bekommt nur zusätzliche Suchwörter an drei bestehenden Funktionen, keine neue Logik; eine «Fast-Treffer»-Suche für mehrere Wörter (ODER statt UND) wurde bewusst nicht gebaut, weil sie ehrliche «Nichts gefunden»-Antworten verwässert.
- Gefunden, aber nicht angefasst (gehört anderen Threads oder braucht eine Entscheidung): die Suche zeigt unter «Auch gesucht:» englische Wörter (zum Beispiel «rain jacket», «tyre») in der deutschen Oberfläche.

## Wie der Klicktest lief
- Alle 294 Adressen der App einmal am Handy (390) und einmal am Laptop (1440×800) mit erfundenen Daten geöffnet: keine Konsolenfehler, kein seitliches Scrollen, kein abgeschnittener Knopf, keine Zeile mit «NaN», «undefined» oder «null» im Text.
- 55 Suchwörter aus dem Alltag (Reifen, Kette, Packliste, Lawine, Ferien, Backup …) eingetippt und die Treffer gelesen; Dunkelmodus an sechs Hauptseiten angesehen.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Woche › Ferien: eine Abwesenheit eintragen, dann Woche › Diese Woche: Die Zeile heisst «Abwesend: …».
2. Suche: «urlaub», «dunkelmodus», «reifen wechseln» eintippen; jedes zeigt einen Treffer.
