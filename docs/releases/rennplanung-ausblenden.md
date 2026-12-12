# Rennplanung: Punkte ausblenden und Stand sichtbar

Auftrag: Noah «1a 2a 3 packliste und sichtbarkeit und briefing blatt» (10.12.2026), Pakete 2 von 4 (Thread «Rennen»)

## Was ist neu
- **Punkte ausblenden:** Jeder Punkt der Rennplanung hat das ⋯-Menü der App (`ItemMenu`) mit «Ausblenden» (`stored.planung.hidden`). Der Punkt verschwindet aus Liste und Zählung («x von 20»), nichts wird gelöscht; «Rückgängig» (8 Sekunden) und die Zeile «Ausgeblendet (n)» unter der Liste mit «Wieder zeigen» holen ihn zurück. Eine Gruppe ohne sichtbaren Punkt verschwindet ganz.
- Ein gemerkter Stand («Stand merken») hält die ausgeblendeten Punkte mit; «Von anderem Rennen übernehmen» hat die Auswahl «Die Punkte, die ich ausblende» (wird zu deinen ergänzt).
- **Stand sichtbar:** Die Zeile «Dein Rennen» (Touren und Training) und die Karte des nächsten Rennens unter Touren › Rennen › Kommende nennen «Planung 12 von 21» (die Karte als Link in den Reiter «Planung»). Der Reiter legt die Zahl im Rennen ab (`stored.planung.sum`, `sumPatch`), die Zeilen lesen sie (`sumOf`): eine Rechenstelle.
- Keine neue Tabelle, kein neues Format: zwei neue Felder im bestehenden Rennen-Eintrag.

## Was fällt weg oder rutscht tiefer
- Nichts. Die Zeile eines Punkts hat rechts ein «⋯» mehr.

## Selbst entschieden
- Die Zahl auf der Rennzeile ist so frisch wie der letzte Besuch des Reiters «Planung» (dort wird gerechnet); was nur anderswo geändert wird (zum Beispiel Dinge abhaken auf der Packliste), erscheint dort erst beim nächsten Öffnen des Reiters.
- Ein Rennen mit Packkarte zeigt die Zeile «Dein Rennen» nicht (Regel von 25.11.2026); dort steht der Stand auf der Karte unter Kommende. Auf Heute steht er nicht (Heute hat keine Rennzeile).
- Ohne abgehakten Punkt und ohne ausgeblendeten Punkt schreibt der Reiter keine Zahl ins Rennen (ein Rennen, das nur angeschaut wurde, bleibt unverändert).
- Ein ausgeblendeter Punkt mit Erinnerung behält seine Erinnerung (sie steht in Merken).
- Die Neuheit hat keine Bilder (`ohneBild`): der Reiter liegt im einzelnen Rennen, das Bilder-Werkzeug erreicht ihn nicht; die Bilder an Noah zeigen es.

## Entscheide (eigene Datei `docs/decisions/rennplanung-ausblenden.md`)
- 10.12.2026: Noah «2a» (jetzt vor dem 17.12.) und «3» (Sichtbarkeit).

## Stand im Plan (roadmap.md / vorhaben.md)
- Nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › ein Rennen › Reiter «Planung»: «…» bei «Tracker» antippen, «Ausblenden»: der Punkt ist weg, die Zählung sagt «von 20»; «Rückgängig» holt ihn zurück.
2. Nochmal ausblenden, unter der Liste «Ausgeblendet (1)» und «Wieder zeigen» antippen.
3. Einen Punkt abhaken und den Reiter verlassen: Touren (oder Training) zeigt in der Zeile «Dein Rennen» «Planung x von 20», Touren › Rennen › Kommende bei der Karte «Planung: x von 20 Punkten».
