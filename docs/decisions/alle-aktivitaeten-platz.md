# «Alle Aktivitäten» bekommt einen Ort im Menü

01.01.2027 · Auftrag: Noah 19:52 «diese seite hat keinen ort im menü» (Adresse `#/flow/alle`, Thread «Alle Aktivitäten einen Platz im Menü geben»)

**Befund:** Die Seite gehört zum Ort «Woche» (`placeOf`), aber kein Reiter und keine Seite darunter passte auf ihre Adresse (`FLOW_PAGES` in `src/lib/nav.js`). Darum leuchtete im Menü nur «Woche», kein Reiter, und der Weg über dem Titel war «Woche › Aktivitäten» ohne den Reiter dazwischen. Die Seite war nur über die Leiste «Woche | Aktivitäten | Analysen» von Training erreichbar.

**Reparatur (ohne Frage, Regel 3: ein Fehler, keine neue Funktion):** Die Leiste in Training behandelt «Aktivitäten» schon als eine Ansicht von Training (wie `?view=ana`). Darum gehört `#/flow/alle` jetzt zum Reiter und Chip «Training» (`match` von `training` in `FLOW_PAGES`). Der Reiter «Training» und der Chip leuchten, der Weg heisst «Woche › Training › Aktivitäten». Dasselbe gilt für «Geschafft» (`#/flow/geschafft`, die Seite einer erledigten Sache, wie die Seite einer Fahrt unter Training). Keine neue Adresse, kein neuer Chip, nichts fällt weg.

**Nicht gemacht (bewusst):** ein eigener Chip «Aktivitäten» neben «Training». Er würde die Reihe der Chips am Handy länger machen und die Leiste in der Seite doppeln. Wenn Noah ihn will, kommt er als eigene Frage.
