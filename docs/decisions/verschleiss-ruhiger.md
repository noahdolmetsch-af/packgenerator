# Verschleiss-Ansicht ruhiger

01.01.2027 · Noah «1-5a» auf die fünf Fragen des Impeccable-Tests der Seite Velopflege › Verschleiss (Thread «Verschleiss-Ansicht mit impeccable testen»; Test mit seinem Backup vom 01.01.2027)

- **1a:** jedes Teil hat ein ⋯-Menü (Ändern = Lebensdauer ändern, Ausblenden, dazu «Sturz oder Geräusch?» und «Startpunkt setzen»), statt drei Links je Teil. «Zurück zum Vorschlag» steht im Formular «Lebensdauer ändern». Ersetzt: drei Textlinks je Zeile (Noah 20.10.2026 «4a+b»).
- **2a:** die Teile stehen gleich unter den Velo-Chips; Zähler, Kosten, die Kettenkarte «Kette: was als Nächstes kommt» und «So geht's» folgen darunter.
- **3a:** der Zähler nennt die letzte Wartung eines Teils («Letzte Wartung: 29. Dez. 2026 (Kette) · seither 2 km»), wenn das Velo keinen «Service am ganzen Velo» hat; «Noch kein Service erfasst» steht nur noch, wenn wirklich nichts da ist.
- **4a:** fehlt bei zwei oder mehr Teilen der Startpunkt, steht oben in den Teilen eine Zeile mit dem bekannten Fenster «Startpunkte schnell setzen» (ein Tipp je Teil, mit Rückgängig); ein neu hinzugefügtes Teil fragt gleich nach dem Montage-Datum.
- **5a:** Ketten-Rotation, Geräusche, Marken und Erinnerungen stehen hinter der zugeklappten Zeile «Mehr zum Verschleiss»; die Kosten-Karte erscheint nur, wenn in den nächsten 12 Monaten ein Teil zu Ende geht; die Sprung-Chips oben sind weg, «Mehr zum Velo» hat dafür die Zeile «Werkstatt-Runden».
- **Ohne Frage (Reparatur):** die Knöpfe «3/6/12 Monate» haben den Stil der anderen Chips (vorher nackte Browser-Knöpfe, 21 px).
- **Technik:** `WearPage.svelte` verlässt `tests/itemmenu-basis.json` und steht in `ITEM_PLACES`; in der Kette-Zeile stehen zwei kleine Sprünge «Ketten-Rotation · Was hält am längsten», die «Mehr zum Verschleiss» öffnen (Heimat-Test, Fertig-Regel 2).
