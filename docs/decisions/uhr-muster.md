# Uhr-Muster

07.12.2026 · Noah (Auswahl 4.2 «Muster lernen»), umsetzen am 10.12.2026 («1-7 alle umsetzen»). Auslöser: «Sport» und «Aerobic Workout» der Uhr gingen immer ins Gym, auch wenn es Tennis oder Yoga war.

- **Gelernt wird nur bei unbenannten Typen** (`GENERIC` in `fitbittraining.js`). Aus früheren, von der Uhr gezählten Einträgen derselben unbenannten Typen (`via 'fitbit'`, `fbType` «Sport»/«Aerobic Workout»): gleicher Wochentag, Beginn ±90 Minuten, Dauer ±30 % (mindestens 15 Min). Mindestens 2 Treffer, die Gewinner-Sportart hält mindestens zwei Drittel; sie muss noch existieren und darf nicht pausiert sein (`src/lib/flow/uhrmuster.js`).
- **Nur ein Vorschlag.** Die Zeile «Wie meistens um diese Zeit: n von m Mal für «Sportart».» erklärt ihn; gezählt wird nichts von selbst (die automatische Zählung bleibt bei eindeutigen Typen, `fitbitauto.js`).
- **Nichts Neues gespeichert**, keine Datenart, kein `api/`: gelesen wird nur das flowLog, das es schon gibt. Eine Eigenrechnung gegen die gemeinsame Stelle gibt es nicht (die Zahl «n von m» gehört nur zu dieser Zeile).
