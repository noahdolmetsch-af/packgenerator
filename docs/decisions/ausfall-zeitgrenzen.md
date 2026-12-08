# Ausfall-Test: jede Anfrage beim Öffnen hat eine Zeitgrenze

07.12.2026 · Auftrag: Noah «2 3 in 2 threads» (Test 2 «Ausfall-Test» im Plan «App bis 21.12. fertig und wartungsfrei», Thread «Prüfen, ob die App bei Ausfällen ruhig weiterläuft»)

- Jeder Dienst ausserhalb der App wurde einzeln abgeschaltet (aus, Fehler 500, zu viele Anfragen, verbotene Antwort, Müll-Antwort, leere Antwort, antwortet nie). Ergebnis: Keine Seite zeigte eine Fehlerseite, einen Absturz oder Technik-Text. Die einzige Lücke war «antwortet nie»: Drei Anfragen, die eine Seite von selbst beim Öffnen stellt, hatten keine Zeitgrenze und liessen «lädt …» für immer stehen.
- Zeitgrenzen: Seetemperatur vom eigenen Server 8 Sekunden (danach fragt die App die Quellen direkt), Währungskurse 8 Sekunden je Adresse (danach die nächste Adresse oder die gespeicherten Kurse), Kursblick 12 Sekunden (danach die gespeicherte Antwort oder die ruhige Seite «Gerade keine Kurse»). Gebaut mit der vorhandenen Hilfe `postTimed` (`src/lib/route/oneatatime.js`).
- Bewusst nicht geändert: Anfragen, die erst nach einem Tipp der Person starten (Suche, Link lesen, Hochladen). Dort steht der Knopf auf «lädt», und die Person kann die Seite verlassen; der Browser beendet die Anfrage selbst.
- Neue Regel für neuen Code: Eine Anfrage, die eine Seite von selbst beim Öffnen stellt, bekommt immer eine Zeitgrenze (`postTimed`).
