# Paket «Touren und Velo»: Mitnehmen, Tour-Seite, Versorgung

PR 2015 · 03.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» (Thread «Packen nach Taschen am Bike ausbauen») und «1a 2a 3a 4c» (Thread «Bikepacking-Rennen: Stand und Ideen zeigen»), und Noah «1b 2a 3b 4b 5a» (Thread «Bereich Velos und Material verbessern»), gebündelt nach Noah «1a 2b 3a» 03.12.2026

## Was ist neu
- **Mitnehmen:** Velos und Material hat die Reiter Velos, Pflege, Material und **Mitnehmen**. Material hat den neuen letzten Chip **Hauptausrüstung** (Ski, Felle, LVS). Mitnehmen hat die Chips **Bausteine** und **Vorlagen** (die Vorlagen sind dieselbe Seite wie unter Touren, `#/pack/templates?von=mitnehmen`). Im «?»-Fenster sagt eine Zeile den Unterschied. «Kit» heisst überall «Outfit». `docs/namen.md`: Zeile 23 neu, Zeilen 89 bis 91; Versorgung Zeile 92.
- **Tour-Seite:** im Teil «Gepäck» das gezeichnete Velo mit den Taschen und dem Gewicht jeder Tasche; die selbst getippten Stunden heissen «geplant 20 h»; der Temperaturbereich im Wetterstreifen sagt «entlang der Route».
- **Versorgung:** das nächste Rennen in Touren › Rennen › Kommende hat einen fünften Haken «Versorgung» (längste Strecke ohne Laden oder Wasser, nur mit geladener Route; die Grenze stellst du selbst ein, Standard 80 km).

- **Velos › Pflege:** Auf der Pflege-Seite eines Velos steht «Jetzt fällig» ganz oben, dann «Auf einen Blick». Bei zwei oder mehr Teilen ohne Startpunkt öffnet die Zeile «n Teile ohne Startpunkt · Schnell durchgehen» das Fenster «Startpunkte schnell setzen»: ein Tipp pro Teil («Neu, mit dem Velo», «Vor etwa einem Jahr», «Weiss ich nicht»), «Rückgängig» nimmt die letzte Antwort zurück. `docs/namen.md`: Zeile 93.

## Was fällt weg oder rutscht tiefer
- Reiter «Sets» → Reiter «Mitnehmen»; Chip «Sets» → Chip «Hauptausrüstung» unter Material. Alle Adressen bleiben (`#/blocks`, `#/equipment`, `#/pack/templates`).
- «Auf einen Blick» rutscht auf der Pflege-Seite unter «Jetzt fällig» (nur die Reihenfolge).
- Sonst nichts (die Textzeilen des Gepäcks stehen unter der Zeichnung; die Haken in Kommende stehen am Handy untereinander).

## Selbst entschieden
- Siehe `docs/decisions/touren-velo-paket.md`: Reiterschlüssel `sets` bleibt im Code; «Kleider-Sets», «Repair-Kit», «Service-Kit», «Erste-Hilfe-Set» bleiben; Tour ohne Taschen-Setup zeigt keine Zeichnung.
- Versorgung: Rechnung wie «Trockene Strecken» (`biggestGaps`), Grenze im bestehenden Rennen-Eintrag (`supplyKm`, im Backup, keine Migration); nur das nächste Rennen bekommt den Haken.

- Startpunkte: eigenes kleines Fenster statt des langen Startpunkt-Fensters (das bleibt am einzelnen Teil); «Rückgängig» steht im Fenster; die Zeile erscheint erst ab zwei Teilen ohne Startpunkt und nur mit «Lückenlose km»; keine Daten-Änderung.

## Entscheide (eigene Datei `docs/decisions/touren-velo-paket.md`)
- 01.12.2026: Material und Packen: wer heisst wie? («1a 2a 3a 4a 5a»); 3a und 4a für die Tour-Seite
- 01.12.2026: Pflege-Seite nur «Jetzt fällig» nach oben, geführter Durchgang mit einem Tipp pro Teil («1b 2a 3b 4b 5a»)
- 02.12.2026: Versorgung als fünfter Haken, Grenze selbst einstellbar («1a 2a 3a 4c»)

## Stand im Plan (roadmap.md / vorhaben.md)
- Vereinfachungen Punkt 6: umgesetzt. Rennatlas / Bikepacking: Versorgung fertig; offen: Erfahrungen zurück in den Rennatlas, Anreise-Check. Velos: nächstes Thema «Pflege nach der Fahrt».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Velos und Material öffnen: die Reiter heissen Velos, Pflege, Material, Mitnehmen; Material endet mit «Hauptausrüstung»; Mitnehmen hat «Bausteine» und «Vorlagen», der Reiter leuchtet auch auf der Vorlagen-Seite.
2. Tour-Seite einer Tour mit Velo und Taschen: unter «Gepäck» steht die Zeichnung «Velo und Taschen»; die Karte «Pro Tag» zeigt «geplant … h»; «Wetter entlang der Route» sagt «entlang der Route …».
3. Touren › Rennen › Muster-Rennen: Route und Stopps laden, zurück zu «Kommende»: der Haken «Versorgung» zeigt die längste Strecke; «Grenze» auf 40 stellen färbt ihn orange.
4. Velos › Pflege: «Jetzt fällig» steht vor «Auf einen Blick»; bei einem Velo mit Teilen «ohne Startpunkt» «Schnell durchgehen» tippen, ein Teil mit «Neu, mit dem Velo» setzen, dann «Rückgängig».
