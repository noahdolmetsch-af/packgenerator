# Mein Fortschritt auf einer Seite

PR (folgt) · 21.12.2026 · Auftrag: Noah «1a» (Thread «Auswerten und Trainingsfortschritt live prüfen»), Vorschlag C1 des Live-Klicktests

## Was ist neu
- Neue Seite **«Mein Fortschritt»** (`#/auswerten/fortschritt`), zweiter Chip des Reiters «Verlauf». Bis zu acht Zeilen: Zeit in Bewegung und Höhenmeter (dieses Jahr gegen dieselben Tage im letzten Jahr), Watt je Herzschlag, Tempo ruhiger Läufe, leichter Anteil der Pulszeit, Ruhepuls und HFV (4 Wochen gegen 4 Wochen), VO₂max.
- Jede Zeile: Zahl jetzt, Zahl früher, ein Wort für die Richtung, Zahl der Einheiten oder Tage dahinter, ein Link zu den Zahlen. Eine Zeile mit zu wenig Daten fehlt.
- Sprungstelle: «Fragen» führt unten mit «Mein Fortschritt ›» hin.

## Was fällt weg oder rutscht tiefer
- nichts. Die sechs bisherigen Orte bleiben, wie sie waren.

## Selbst entschieden
- Selbsterklärend: eine Seite, eine Zeile pro Frage, Wort statt Wertung, ein Satz unter den Zeilen sagt, dass das Wort nie «gut» oder «schlecht» meint. Nichts überladen (höchstens acht Zeilen), nichts verschlechtert.
- Schwellen für «gleich»: Stunden und Höhenmeter 5 %, Watt je Herzschlag und Tempo 2 %, leichter Anteil 3 Punkte, Ruhepuls 1 Schlag, HFV 5 %, VO₂max 0,5 (Konstanten in `fortschritt.js`).
- Keine Wertung bei Ruhepuls («tiefer» ist nicht «besser»), Tempo: «schneller» als Richtung.

## Entscheide (eigene Datei `docs/decisions/klicktest-fortschritt.md`)
- 21.12.2026: Der Fortschritt hat eine eigene Seite im Reiter Verlauf (Noah «1a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Auswerten verbessern: Vorschlag C1 gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Verlauf › Fortschritt öffnen: Zeilen mit Zahl, Wort und Basis.
2. Link unter einer Zeile: öffnet die Seite mit den Zahlen.
