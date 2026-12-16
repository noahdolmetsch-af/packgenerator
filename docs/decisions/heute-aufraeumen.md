# Heute aufräumen (Paket 2 von «Heute frei anordnen»)

14.12.2026 · Auftrag: Noah «alle Altlasten aufräumen» (17:05) und «1-5a» (17:30), Frage 5a: der alte Anpassen-Modus, «Bereiche anpassen» und die Schalter am Ende von Heute gehen weg · Thread «Heute frei anordnen und aufräumen»

## Was weg ist
- Der alte Anpassen-Modus (Leiste «Startseite anpassen», Ziehgriffe, ‹ ›, ×, Wackeln, Kachel antippen für die Grösse), der Zustand `editing` in `Home.svelte` und alle `!h.editing`-Bedingungen der Blöcke.
- Der zweite Knopf «Startseite anpassen» am Ende von Heute, das Namensfeld und die Schalter «nach Tageszeit ordnen» und «mit Überschriften» dort.
- Der Chip-Editor oben im Gruss (jetzt `GoalsEdit.svelte` im Fenster).

## Was bleibt, jetzt im Fenster «Heute anpassen» (Weitere Einstellungen)
- Grösse einer Kachel (Tipp auf den Namen der Zeile), Name für den Gruss, «Gewohnheiten oben wählen», «Zeilen von «Jetzt dran» wählen», Chips unter dem Gruss, «Kachel hinzufügen».
- **Selbst entschieden:** «Bereiche anpassen» (`AreasEdit.svelte`) bleibt im Fenster, aber nur solange niemand selbst ordnet. Grund: Wer nie ordnet, sieht weiter Bereiche mit Überschrift, und jede Gruppe muss sich umbenennen und löschen lassen (Regel «Gruppen überall»). Wer ordnet, hat keine Bereiche mehr.
- Ein langes Drücken auf eine Kachel öffnet dasselbe Fenster.
- Die gespeicherten Einstellungen `wallByTime`, `homeSections`, `homeAreas` werden weiter gelesen; die Schalter dafür fehlen. Eigene Reihenfolge schaltet das Umsortieren nach Tageszeit ab.

## Offen
Kurzmenü ⋯ an der Karte (Paket 3). Die 24 Umstiegsschritte der alten Wand (`withX`) bleiben, weil alte Backups sie brauchen.
