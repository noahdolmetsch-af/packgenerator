# Auswerten nach deinen Fragen geordnet

PR · 13.12.2026 · Auftrag: Noah «den Bereich Auswerten verbessern», «mit meinen Daten», Antwort «1-5a» (Thread «Bereich Auswerten verbessern», Pakete B, C, D und «üblich»)

## Was ist neu
- **Stand** beginnt mit «Bereit», dann «Deine Fragen» (die sechs Antworten von «Fragen» als dieselben Karten), dann «Dein Normal». «Alle Auswertungen» steht am Ende, dazu die Zeile «Übersicht ›» und «Heute abhaken ›».
- **Fünf Reiter nach Frage:** Stand (Heute, Fragen, Datenquellen), Wochenblick (Wochenblick, Sportjahr, Wochenfahrten), Verlauf (Verlauf, Form, Körperwerte, Gewicht, Eigenes Diagramm), **Gut tut** (Was mir gut tut, Zusammenhänge, Was die App weiss, Ideen, Wi gaht's?, Antworten ausgewertet), Erreicht (Meilensteine, Challenges, Gipfelbuch, Neuland, Jahr, Heatmap, Erkenntnisse). Sportjahr und Datenquellen haben jetzt einen Chip (vorher sagte ihr Pfad «Übersicht»).
- **«Üblich»** ist auch auf «Fragen» und in der Analyse die mittlere Hälfte der letzten 12 Monate, wie auf Stand (vorher die mittleren 80 %): dieselbe Frage bekommt überall dieselbe Antwort. Der Zahlen-Wächter vergleicht Stand und Fragen.
- **Zeitraum-Schalter mit denselben Wörtern:** Verlauf, Form, Körperwerte, Antworten ausgewertet und Analyse zeigen «4 Wochen · 3 Monate · 1 Jahr · 2 Jahre» (Körperwerte und Analyse mit «7 Tage» davor; Körperwerte kann jetzt auch 3 Monate und 2 Jahre). Auf Verlauf folgt «Meine Uhren und meine Erholung» dem Schalter oben, der zweite Schalter fällt weg. Erkenntnisse nutzt die Wörter der Rückschau (Monat · Jahr).

## Was fällt weg oder rutscht tiefer
- Das Suchfeld oben auf Stand (die Suche bleibt oben in der Leiste) und die vier Link-Zeilen «Deine vier Fragen» (ihre Seiten sind die Reiter und die Fragen darunter).
- Der Chip «Übersicht» (die Seite bleibt, eine Zeile auf Stand führt hin) und der zweite Zeitraum-Schalter auf Verlauf.
- Die Zeiträume 30 Tage, 90 Tage, 10 Tage, 12 Wochen und 6 Monate: sie heissen jetzt 4 Wochen (28 Tage) und 3 Monate (91 Tage); 6 Monate und Jahr werden 1 Jahr. Eine gemerkte alte Wahl öffnet den nächsten.

## Selbst entschieden
- Selbsterklärend: jeder Reiter beantwortet eine Frage, jeder Schalter spricht dieselben Wörter, «üblich» heisst überall dasselbe. Nicht überladen: Verlauf von 10 auf 5 Chips, Stand ohne Suchfeld und ohne vier Link-Zeilen, eine Seite mit einem Schalter. Nichts schlechter: alle Seiten und Adressen bleiben; geprüft mit Handy 390, Laptop 1440×800 und Computer 1440×900.
- Wochenfahrten, die Seite eines einzelnen Werts (Analyse) und das Eigene Diagramm behalten ihre Schalter (Begründung in `docs/decisions/auswerten-nach-fragen.md`).
- Tests angepasst, nicht gelockert: sie prüfen die neue Reihenfolge, die neuen Reiter und die neuen Wörter genau so streng (z. B. 13 statt 12 Wochen bei 3 Monaten).

## Entscheide
- `docs/decisions/auswerten-nach-fragen.md` (Noah «1-5a» 13.12.2026).

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten öffnen: unter «Bereit» stehen deine Fragen, dann dein Normal; ganz unten «Alle Auswertungen».
2. Reiter «Gut tut» antippen: sechs Chips von «Was mir gut tut» bis «Antworten ausgewertet».
3. Verlauf: der Schalter heisst «4 Wochen · 3 Monate · 1 Jahr · 2 Jahre»; «1 Jahr» wählen, die Karten «Meine Uhren und meine Erholung» weiter unten zeigen 52 Wochen.
