# Rennplanung: Punkte ausblenden und Stand sichtbar

10.12.2026 · Auftrag: Noah «1a 2a 3 packliste und sichtbarkeit und briefing blatt» auf die Lücken-Liste im Thread «Rennen».

- 2a: Punkte der Rennplanung lassen sich pro Rennen ausblenden (Regel «alles selbst ändern», «Jedes Ding hat ein ⋯»). Ausblenden löscht nichts: Haken, Listen, Notizen und Erinnerungen bleiben; die Zeile «Ausgeblendet (n)» unter der Liste holt den Punkt zurück, «Rückgängig» gleich nach dem Ausblenden auch. Ausgeblendete Punkte zählen nicht bei «x von 21». Ein Stand («Stand merken») und «Von anderem Rennen übernehmen» halten und nehmen die ausgeblendeten Punkte mit.
- 3 (Sichtbarkeit): Die Zeile «Dein Rennen» (Touren, Training) und die Karte des nächsten Rennens unter Touren › Rennen › Kommende nennen den Stand der Planung («Planung 12 von 21»).
- Eine Rechenstelle: Gerechnet wird nur im Reiter «Planung» (`planungOf`, `countOf`). Der Reiter legt die Zahl im Rennen ab (`stored.planung.sum`), die Zeilen lesen sie nur. Die Zahl ist so frisch wie der letzte Besuch des Reiters; was nur anderswo geändert wurde (zum Beispiel Dinge auf der Packliste abhaken), erscheint dort erst beim nächsten Öffnen des Reiters. Bei einem Rennen mit Packkarte ersetzt die Packkarte die Zeile «Dein Rennen»; dort steht der Stand auf der Karte unter Kommende.
- Nicht gebaut: der Stand auf Heute (Heute hat keine Rennzeile).
