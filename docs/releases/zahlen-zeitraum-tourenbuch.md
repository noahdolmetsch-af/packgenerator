# Das Tourenbuch nennt seinen Zeitraum, Schlafstunden passen in die Spalten

PR NNNN · 07.12.2026 · Auftrag: Noah «1a» (07.12.2026 22:35) auf die Funde B2 und C6 des Gesamtklicktests

### Was ist neu
- Die Zeile unter dem Titel des Tourenbuchs sagt jetzt «58 Einträge in allen Jahren · 9 Rückblicke fehlen». Das Tourenbuch zählt alle Jahre, Touren und Rückblick die letzten 12 Monate; bisher stand der Zeitraum nur dort, so wirkten «9 fehlen» und «8 warten» wie ein Widerspruch (`src/lib/review/Logbook.svelte`).
- Auswerten › Woche, Karte «Schlafen»: die Stunden pro Tag stehen als Zahl mit einer Stelle («7,1») statt «7:05». Am Laptop 1440 × 800 war «7:05» fünf Pixel breiter als seine Spalte (`src/lib/flow/WeekMore.svelte`). Die genaue Zeit steht weiter in «Mittel pro Tag» und unter «Verlauf und alle Zahlen».

### Was fällt weg oder rutscht tiefer
- Nichts.

### Selbst entschieden
- Die anderen Tourenzahlen (Quellen, Ich › Daten, Jahr) bleiben: sie zählen, was die App hält oder das Jahr im Titel, und sagen es schon.
- Der Zahlen-Wächter (`zahlen-waechter-seiten.spec.js`) prüft jetzt statt «gleiche Zahl» zwei Dinge: das Tourenbuch nennt «in allen Jahren», und seine Zahlen sind nie kleiner als die der 12 Monate. Die zwei Einträge `touren-*-tourenbuch` sind aus `KNOWN` und der Basisliste gestrichen. Kein Test wurde gelockert.

### Entscheide (eigene Datei `docs/decisions/zahlen-zeitraum-tourenbuch.md`)
- 07.12.2026: Noah «1a» (jede Seite behält ihren Zeitraum und nennt ihn).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Tourenbuch öffnen: unter dem Titel «… Einträge in allen Jahren · … Rückblicke fehlen».
2. Am Computer (1440 × 800) Auswerten › Woche öffnen: Karte «Schlafen», jeder Tag zeigt seine Stunden, nichts ist abgeschnitten.
