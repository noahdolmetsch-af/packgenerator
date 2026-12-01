# Heute zeigt jede Sache nur einmal

Auftrag: Noah 30.11.2026 «2a» und «3a» (UX-Gesamttest, Funde 2 und 3); Ziel Klarheit

## Was ist neu
- **Meditation nur in «Für heute»** (Variante C aus `docs/decisions/fuer-heute.md`): die Kachel Meditation in «Heute abhaken», die Zeile «Meditation: 3 Tage in Folge» unter dem Block (Haken-Hinweis), die Meditation-Karte in der Kachel «Deine Gewohnheiten» (`skipMed` in `src/lib/home/HabitCards.svelte`) und die Zeile «Meditation wie letztes Mal» in «Jetzt dran» fallen weg, solange «Für heute» steht (`inFuerHeute` in `src/lib/home/haken.js`, `medInFuer` in `src/pages/Home.svelte`). Die Kachel «Deine Gewohnheiten» bleibt mit der Draussen-Karte, den Zielen und den gewählten Gewohnheiten; die Auswahl öffnet man unter «Startseite anpassen › Gewohnheiten oben wählen». Beim Bearbeiten von Heute stehen alle Kacheln weiter da.
- **Eine Tourkarte:** «Meine Tour» bleibt, die zweite Karte «Nächste Tour» entfällt auch bei mehreren Touren (`tripMerged` ohne «genau eine Tour»). Packstand und Basisgewicht stehen schon in «Meine Tour»; eine ruhige Zeile «Noch N Touren geplant ›» führt zu Touren (`more` in `src/lib/home/MeineTour.svelte`).
- **App-Hinweise unter Ich:** Backup, Browser-Speicher («Platz wird knapp», «Daten behalten»), Abgleich und Eingang (Notizen) stehen nicht mehr in «Jetzt dran»; Ich › «Wartet auf dich» zeigt neu auch die zwei Speicher-Zeilen mit ihren Knöpfen (`src/pages/Me.svelte`) und zählen nicht mehr in «Heute sind n Dinge dran». Nur wenn etwas Dringendes wartet (Backup fällig oder nicht gesendete Änderungen), steht EINE leise Zeile «Die App wartet auf dich: …» unter dem Satz (Baustein `AppWartet.svelte`), sie führt zu Ich.
- Die Zahl am Knopf «Woche» und «0 von n» bei «Heute abhaken» zählen dasselbe (ohne Meditation).

## Was fällt weg oder rutscht tiefer
- Fällt weg: Kachel Meditation in «Heute abhaken», Zeile «Meditation: n Tage in Folge», Meditation-Karte in «Deine Gewohnheiten» und Zeile in «Jetzt dran», zweite Tourkarte, App-Hinweise in «Jetzt dran».
- Meditation startet jetzt nur in «Für heute» («Jetzt starten · 10 Min»); Zeiten nachtragen und Vorlagen bleiben auf Aktiv › Meditation.
- Heute wird etwa 1,3 Bildschirme kürzer.

## Wie das zu Klarheit und Auffindbarkeit beiträgt
- Klarheit: jede Sache einmal; «Heute sind n Dinge dran» meint wieder den Tag, nicht die App-Wartung.
- Auffindbarkeit: die App-Hinweise sind an einem Ort (Ich › «Wartet auf dich»), mit einer Zeile auf Heute, wenn es dringend wird.

## Selbst entschieden
- **Dringend:** nur «Backup fällig» (auch «noch keines») und «Änderungen nicht gesendet»; Browser-Speicher, Abgleich aus und Notizen warten nur unter Ich.
- **Nur Anzeige:** keine Daten ändern sich; die Gewohnheiten-Auswahl bleibt gespeichert, auch wenn Meditation darin steht (sie wird dort nur nicht nochmals gezeigt).
- **Backup-Ordner:** die Zeile «Der Backup-Ordner wartet auf dein OK» bleibt in «Jetzt dran», weil nur dort der Knopf «Backup erlauben» ist (er braucht einen Tipp auf Heute).
- **Fertig-Regel:** Absprung: die leise Zeile und «Noch N Touren geplant»; Leer-Zustand und Seite: keine neue Seite; app-stand: Heute-Zeile angepasst.

## Entscheide
- `docs/decisions/heute-entdoppeln.md`

## Stand im Plan
- Plan unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: Meditation steht nur in «Für heute».
2. Mit mehreren Touren: nur «Meine Tour», unten «Noch N Touren geplant ›».
3. Ohne Backup: eine leise Zeile «Die App wartet auf dich: Backup fällig» führt zu Ich.
