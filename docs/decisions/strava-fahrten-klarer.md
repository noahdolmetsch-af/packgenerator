# Strava-Fahrten klarer

29.12.2026 · Auftrag: Noah «alle befunde lösen» (Thread «Fahrten-Seite mit impeccable testen»; Bericht `/mnt/project-files/notes/impeccable-fahrten-2026-12-29/bericht.md`)

- **Name (5b):** Der Chip «Wochenfahrten» in Auswerten heisst «Strava-Fahrten», weil die Seite nur Strava zeigt und 12 Monate, 2026 oder Alles, nicht eine Woche. Das ersetzt «Wochenfahrten» von Noah «3» 12.12.2026 (`docs/decisions/touren-fahrten.md`). «Wochenfahrten» und «Fahrten aus Strava» stehen in `ALTE_NAMEN` (`src/lib/nav/altenamen.js`). Die Seite «Alle Aktivitäten» (`#/flow/alle`) behält ihren Namen; «Im Training ›» führt weiter dorthin.
- **Inhalt zuerst (1a):** Kein Satz und keine zweite Überschrift über der Liste; der Satz steht im «?»-Fenster als «Gut zu wissen» (`sayHere({ more })` in `src/pages/Trips.svelte`); «Fahrt hochladen» ist ein ruhiger Link beim Titel (`data-rides-upload`).
- **Zeit (2a):** «Verstrichen» und «Dauer» einer Zeile stehen in einer Schreibweise («1 h 19», ab einem Tag in Worten, `rideTimeS`/`longTimeS`). Die Schreibweise `dd:hh:mm:ss` von Noah 21.10.2026 bleibt für die Stellen, die `elapsedS` nutzen; die Seite der Fahrt zeigt die Zeit mit Sekunden (`longTimeS`, `StravaOverview`).
- **Ansichten am Handy (3a):** immer sichtbar als Feld «Zeilen ▾» (`data-act-view-select`) neben «Mehrere wählen»; das wortlose Symbol unter der Liste entfällt (ersetzt «Handy kurz»: Ansichten hinter «Ansicht und Auswahl», Noah 15.10.2026 «2b»).
- **Leere Werte (4a):** am Computer nur Werte mit Zahl; «Ohne Puls» als kleines Wort in der Wertezeile. Der Typ von Strava steht auf Deutsch (`typeKey`) und nur, wenn der Name ihn nicht schon sagt (F6).
- **Offen:** F7, die Zonen-Summe zählt bei ca. 3 % der Fahrten mit Puls die Pausen mit (`api/strava.js`, `trimStreams`); eigener PR mit Test auf einer Backup-Kopie.
