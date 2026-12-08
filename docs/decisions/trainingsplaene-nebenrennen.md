# Mehrere Rennen in einem Trainingsplan (A, B, C)

Noah 07.12.2026 auf die Karte «Welche Lücke im Trainingsplaner bauen wir zuerst?»: **3**, danach **1 und 2** (Lücke 1: Plan startet bei deiner Form, Lücke 2: zu wenig Zeit bis zum Rennen).

- Das Rennen, auf das ein Plan «Rückwärts ab Renntag» zuläuft, ist das **A-Rennen**; weitere Rennen davor lassen sich als **B** oder **C** merken, sonst bleiben sie unbeachtet.
- **B:** Woche davor 80 %, Rennwoche 60 %, Woche danach 70 %. **C:** nur die Rennwoche 85 %. Die Einheit am Renntag fällt weg.
- Ausnahmen: eine ohnehin leichte Woche bleibt, die Vor- und die Rennwoche des A-Rennens bleiben, ein Rennen näher als 14 Tage am Renntag verändert den Plan nicht.
- Gespeichert in `training.tplPrio`; Rechnung in `src/lib/training/nebenrennen.js`. Die Prozente sind eine Setzung des Threads und lassen sich dort an einer Stelle ändern.
- Lernform (Noah im Thread «GPX» am 07.12. «ohne mitbauen»): der Thread baut und erklärt, Noah rechnet nichts selbst.
