# Widersprüche-Jagd, Runde 2: Antworten auf die Fragen

27.12.2026 · Noah «1a 2b 3b» (Thread «Widersprüche auf der ganzen Live-Seite finden und beheben»)

- **1a:** Bei einer Tour mit vergangenem Datum, die noch fragt «Hat sie stattgefunden?», heisst der Hauptknopf so und bringt die Frage ins Bild (`mainStep` mit `asks`, `showQuestion`). Grund: «Diese Tour ist noch geplant» und «Weiter zum Rückblick» widersprachen sich.
- **2b:** Es soll nur noch eine Tour-Ansicht geben; der **Tour-Pfad** (`#/trips/pfad`, «Schritt 1 von 4») fällt weg, die Tour-Seite mit Reitern bleibt (Noahs Wahl auf der Karte). Gebaut wird das in eigenem PR **nach** dem Merge der Änderung zur abgesagten Tour (Thread «Planungsseite zeigt falsche Tour reparieren», PR 2707 und folgende), damit nicht an denselben Dateien gearbeitet wird; vorher Bilder an Noah.
- **3b:** «Was war dabei» einer Tour, die noch nicht gefahren ist (voraus, unterwegs, Datum vorbei ohne Antwort), zeigt die Liste als **Vorschau** und heisst «Was wird dabei sein»; abgesagte Touren macht der andere Thread ruhig.
- **Aufteilung mit dem Thread «Planungsseite zeigt falsche Tour reparieren»:** er baut alles zur abgesagten Tour («Fällt aus»), dieser Thread den Hauptknopf bei «Datum vorbei», die Vorschau und später den Wegfall des Tour-Pfads.
