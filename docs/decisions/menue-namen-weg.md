# Namen aufräumen, Seite heisst wie Reiter, «Hängt zusammen mit», Chips nur auf Reiter-Seiten

07.12.2026 · Auftrag: Noah «1-5a» (Thread «Menü klarer machen, Handy und Computer gleich»), «1a 2a 3a 4a» zum Navigations-Test und «alles in 1 PR» (21:51).

- **Namen (Frage 1a):** Woche › **Übersicht** › **Diese Woche** (Reiter und Seite hiessen dreimal «Woche»); Auswerten › **Wochenblick** (Reiter, erste Seite, Titel, Links); Velos und Material › **Meine Velos** (Reiter und Titel). «Stand» (Auswerten, vorher «Heute») kommt aus dem Zweig des Auswerten-Threads.
- **Seite heisst wie ihr Reiter (Test «1a»):** Mitnehmen (vorher Bausteine), Erreicht (Meilensteine), Termine (Termine und Aufgaben), Ziele (Ziele im Blick), Wochenplan (Plan anpassen), Kompass (Mein Kompass), Als Nächstes (Nächstes Abenteuer), Fragen (Frag deine Daten), Fahrten (Fahrten aus Strava), Antworten ausgewertet, Erkenntnisse (Was die App gelernt hat), Was die App weiss. Die Karten und Links, die weiter «Bausteine», «Meilensteine» usw. heissen (Karte auf Packen, Heute-Kachel), bleiben, wie sie sind.
- **Alte Namen bleiben findbar (Regel Noah/Koordinator):** `src/lib/nav/altenamen.js` (eine Stelle) führt zu jeder Umbenennung die alten Namen; die Suche liest sie (`search.js`); `tests/alte-namen.test.js` prüft, dass jeder alte Name die Seite findet. Wer eine Seite umbenennt, trägt eine Zeile ein, nie entfernt er eine.
- **«Hängt zusammen mit» (Frage 4a):** Auf Touren-Seiten mit Pfadzeile steht rechts vom Weg, was die Seite als Nächstes braucht (`nav/verbindung.js`, dieselben Einträge wie «Weiter zu»); die Zeile «Weiter zu» am Ende fällt dort weg (nichts kommt dazu). Auf anderen Orten bleibt «Weiter zu».
- **Chipzeile weg auf Unterseiten (Test «3a»):** Eine Seite unter einem Chip hat die Pfadzeile; die Chipzeile entfällt dort (`PlaceTabs.svelte`, `isRootPage`). Auf den Reiter- und Chip-Seiten selbst bleibt sie.
- **Reihenfolge (Frage 3a):** Telefon und Computer lesen `orderedTabs()`; die Reihenfolge ist schon dieselbe (Computer zeigt fünf Touren-Reiter vorn, das Telefon vier, der Rest in «Mehr»).
- **Offen bei Noah:** «Eingang» unter dem Reiter «Notizen»: die Seite heisst «Eingang», der Reiter «Notizen»; eine zweite Seite heisst schon «Notizen». Bleibt, bis Noah sagt.
- **Verworfen:** Die Heute-Karte «Dein Wochenrückblick» wird nicht umbenannt (ein anderes Ding, eine Karte).
