# Material in Ordnung bringen

Material einfacher, Schritt 4 von 4. Auftrag: **Noah 20.12.2026 12:54 «1-5a»** (Thread «Materialverwaltung einfacher machen»), Antwort 5a.

- **5a:** Eine Hilfe Schritt für Schritt, «Material in Ordnung bringen» (`#/gear?tab=tidy`, `src/lib/gear/OrdnungMode.svelte`, Logik `src/lib/gear/ordnung.js`). Sie fragt nur, was fehlt oder unklar ist, ein Ding nach dem anderen, in dieser Reihenfolge: Gewicht (dieselbe Liste wie beim Wiegen, Velos und Taschen zuerst), Kategorie, seit einem Jahr auf keiner Tour und in diesem Jahr nicht bestätigt («Noch da», «Bleibt zu Hause», «Weg»), am Schluss noch nie geprüft («Noch da», «Weg»). Jede Antwort mit Rückgängig, «Später» schiebt ans Ende.
- Sie ersetzt im «…» von Material die drei Werkzeuge «Gewichte erfassen», «Inventur» und «Lange nicht gebraucht». Ihre Adressen (`?tab=weigh`, `?tab=check`, `?unused=1`) bleiben für Heute, Packen und die Suche.
- Der Weg hin ist auch die Zeile unter der Suche («… nicht gewogen: jetzt wiegen»).
- Die Zahl am Eintrag zählt nur, was wirklich fehlt (Gewichte, Kategorien). Probe mit einer Backup-Kopie (20.12.2026, 412 Teile): 90 ohne Gewicht, 1 ohne Kategorie, 176 lange nicht dabei, 212 noch nie geprüft; mit allen vier stünde eine Zahl von 267 oder mehr am Eintrag, die nicht sagt, was fehlt.

Abgelöst: v0.43.0 «Wiege-Modus» und v0.47.2 «Inventur» als eigene Einträge im «…», «Alltag sichtbar» (24.10.2026) «Lange nicht gebraucht» im «…».
