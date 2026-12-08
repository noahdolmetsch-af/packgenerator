# Zeiten überall gleich, Tourenbuch nennt seinen Zeitraum, Schlafstunden passen in die Spalten

PR NNNN · 07.12.2026 · Auftrag: Noah «1a 2a» (07.12.2026 22:35) auf die Funde B2 und C6 des Gesamtklicktests, dazu «wo können wir das sonst auch noch tun» und «alles in einen PR»

### Was ist neu
- **Eine Schreibweise für Zeiten:** «7 h 05», «2 h», unter einer Stunde nur Minuten («34 min»). Eine Stelle, `src/lib/dauer.js` (`dauer`, `dauerSek`, `dauerZeilen`). Umgestellt sind die Zeiten, die die App aus Aktivitäten, Schlaf und Plan rechnet: Auswerten (Woche, Wochenrückblick, Verlauf, Sportjahr, Rückblick der Touren), Heute (Wochenkarte, Gestern, Körper), Training › Woche, Wochenplan, Meine Woche, Ziele, «Geschafft», Tourenbuch/Touren-Fahrtzeit (`rideTime`), die genauen Werte der Diagramme (`hoursMin`), Schlaf und Tagebuch.
- **Die Zeile unter dem Titel des Tourenbuchs** sagt «58 Einträge in allen Jahren · 9 Rückblicke fehlen»; das Tourenbuch zählt alle Jahre, Touren und Rückblick 12 Monate (`src/lib/review/Logbook.svelte`).
- **Auswerten › Woche, Karte «Schlafen»:** die Schlafzeit pro Tag steht in zwei kurzen Zeilen («7 h» über «36»); am Laptop 1440 × 800 war «7:05» fünf Pixel breiter als seine Spalte (`src/lib/flow/WeekMore.svelte`).

### Was fällt weg oder rutscht tiefer
- Weg: «7:05», «h:mm», «Std.» und «34 h 24 min» als Schreibweise von Zeiten an den oben genannten Stellen. Nichts rutscht tiefer.

### Selbst entschieden
- **Wo es noch nicht gilt (nächste Runde, wenn Noah will):** Wetter und Sonne («Trocken bis 14 Uhr», «in den nächsten 3 Std.»), Reisen und Etappen («etwa 4 Std. pro Tag»), Einstellungen wie «1 Std. vorher», Fliesstext-Hinweise im Wochenplan mit Zielstunden («Um nahe an deinen 15 Std. zu bleiben …»), Pack-Strom («3:00 h»), Rennen, Uhrzeiten («09:00» bleibt Uhrzeit) und Pace («5:30 min/km»).
- Der Wochenplan wird mit umgestellt, weil er die gleichen Texte wie Training › Woche benutzt (`{n} h|plan`); seine Tests sagen jetzt «15 h» statt «15 Std».
- Die anderen Tourenzahlen (Quellen, Ich › Daten, Jahr) bleiben: sie sagen ihren Zeitraum schon.
- Der Zahlen-Wächter liest die neue Schreibweise («7 h 05», «34 min»); statt «gleiche Zahl» prüft er beim Tourenbuch «nennt `in allen Jahren`» und «nie kleiner als die 12 Monate»; die zwei Einträge `touren-*-tourenbuch` sind aus `KNOWN` und der Basisliste gestrichen. Kein Test wurde gelockert, nur Erwartungen auf die neue Schreibweise gestellt.
- Mit dem HFV-Thread (Schlaf 94 gegen 97, «üblich» 68/67) abgesprochen: Rechnung bleibt bei ihm, hier nur die Schreibweise.

### Entscheide (eigene Datei `docs/decisions/zeiten-schreibweise.md`)
- 07.12.2026: Noah «1a» (jede Seite behält ihren Zeitraum und nennt ihn) und «2a» (alle Zeiten «7 h 05» / «34 min»).

### Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

### Prüfschritte (nach dem Merge)
1. Auswerten › Woche öffnen: Stunden der Woche «7 h 05»/«34 min»; auf Training › Woche und Heute (Karte «Diese Woche») genauso.
2. Am Computer (1440 × 800): Karte «Schlafen», jeder Tag «7 h» über «36», nichts abgeschnitten.
3. Tourenbuch öffnen: unter dem Titel «… Einträge in allen Jahren · … Rückblicke fehlen».
