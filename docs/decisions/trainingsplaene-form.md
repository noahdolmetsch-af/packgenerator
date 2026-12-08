# Der Plan kennt deine Form, und zu wenig Zeit schneidet nichts ab

Noah 07.12.2026 «danach 1 und 2» (nach der Wahl «3» auf der Karte «Welche Lücke im Trainingsplaner bauen wir zuerst?»; `docs/decisions/trainingsplaene-nebenrennen.md`).

- **Lücke 1, Form:** Ein Velo-Rennplan geht von dem aus, was du heute trainierst (Mittel der Stunden «Erledigt» der letzten vier ganzen Wochen, aus der gemeinsamen Wochenrechnung `formHours`), und steigert höchstens 8 % pro Woche. Rückwärts vom Wunsch (die stärkste Woche ist 110 % der Planstunden), vorwärts von der Form, jede Woche gilt das Kleinere (`src/lib/training/aufbau.js`, Rechenkern aus dem doppelt gestarteten Thread, Kopie unter `/mnt/project-files/lernen-training-rueckwaerts/`).
- **Lücke 2, wenig Zeit:** Bleiben weniger Wochen als der Plan hat, werden die Wochen in die verbleibenden geschoben, statt die ersten wegzuschneiden; ein Satz sagt, welche Spitze erreicht wird.
- **Wahl:** «Die Wochen richten sich nach: Deiner Form | Der Vorlage», voreingestellt «Deiner Form», nur sichtbar, wenn die Form etwas ändert (Form bekannt oder weniger Wochen). Gespeichert im Eintrag des Plans in Gebrauch (`training.tpl`, `form`).
- **Gewählt vom Thread:** 8 % Steigerung, Ausdauer-Tapering nach Länge des Rennens (Vorlage Erste Langdistanz und Wenig Zeit 1 Woche, Mehrtagesrennen 2, Ultra 3; `TAPER_KM`), nur Velo-Rennpläne und ihre Kopien, nicht Pläne für ein Datum oder andere Sportarten.
- Lernform (Noah «ohne mitbauen», Thread GPX 07.12.): der Thread baut und erklärt.
