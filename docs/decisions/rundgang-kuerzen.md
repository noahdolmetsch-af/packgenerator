# Kürzen von Tour und Haken aus (Thread «Laufband-Tempo erfassen, Aktivitäten kürzen», Schritt 4b)

02.01.2027 · Frage (Rundgang): Haken haben schon «Eigene Dauer», Touren «Korrigieren»; reicht das (a) oder zusätzlich das Kürzen-Fenster mit Pulskurve dort (b)? Noah 04:11: **«b»**.

1. **b)** Das Kürzen-Fenster ist auch von Tour und Haken aus erreichbar; es gibt kein zweites Fenster, sondern einen Link auf die Seite der Aktivität mit `?kuerzen=1`.
2. **Kein neues Verb im Menü der Dinge**: «Kürzen …» steht im Menü der Tour-Seite (wie «Werte korrigieren»); `itemverbs.js` bleibt unverändert.
3. **Handzeit und Kürzen**: die Zeit aus «Werte korrigieren» (`own.movingS`) würde auf der Tour die gekürzte Zeit überdecken; beim Kürzen wird sie in `cut.ownMovingS` gemerkt und mit «Ganze Aufzeichnung zählen» zurückgegeben. Neuere Handzeit nach dem Kürzen gewinnt.
4. **Touren aus mehreren Aktivitäten** haben keinen Eintrag; jede Aktivität kürzt man auf ihrer eigenen Seite.
