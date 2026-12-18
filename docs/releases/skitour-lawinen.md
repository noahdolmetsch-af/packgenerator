# Skitouren: Steilheit, Lawinenprobleme, «Vor der Tour» und White Risk

PR · 18.12.2026 · Auftrag: Noah «1a 2a 3a 4a 5a» und «zudem, wichtig, folgende links einbauen» (Thread «Skitouren-Vorschläge»), Anlass: Merkblatt «Achtung Lawinen 2026»

## Was ist neu
- **Steilheit der Route**: auf der Routenseite (unter «Der Anstieg») und in «Skitour planen» (bei Touren mit Route) ein Balken mit den Metern je Klasse: unter 30°, 30–35°, 35–40°, 40–45°, über 45°. Gerechnet aus dem Höhenmodell von swisstopo (`terrain.js`): jeder Punkt der Linie bekommt vier Nachbarn (20 m), daraus die wahre Neigung, nicht nur die Neigung entlang des Weges. Ein Modell, keine Messung.
- **Lawinenprobleme** (neue Karte in «Skitour planen»): Neuschnee, Triebschnee, Nassschnee, Altschnee, Gleitschnee als Chips; je ein kurzer Satz in eigenen Worten, Quellzeile zum Merkblatt. Gespeichert als Liste von Kennungen in `trip.ski.plan.problems`.
- **Vor der Tour** (neue Karte, sechs Haken, `trip.ski.plan.pre`); der Start-Check zeigt nur lesend «Vor der Tour: n von 6 abgehakt» mit Link.
- **White Risk**: die vier Seiten (Bulletin, Lage, Neuschnee, Tourenkarte) als Linkreihe in der Karte «Lawinengefahr» und auf der Routenseite.
- **Standardliste Skitour**: Powerbank, Karte und Kompass, Lawinenairbag (falls vorhanden).
- Behoben (aus dem Live-Test des Vorgänger-PRs 2451): ein Leaflet-Fehler «_leaflet_pos» am Handy beim Verlassen der Karte der Vorschläge (Zoom-Flug lief in die entfernte Karte); die Karte springt jetzt ohne Flug.
- `skiRouteById(key)` (`lookup.js`): eine Skiroute aus ihrem Schlüssel `sk-<n>`, für die Sammlungen des Threads «Beste Tourenplanung».

## Was fällt weg oder rutscht tiefer
- nichts. Die neuen Karten stehen unter der Gefahrenstufe (Probleme, Steilheit) und über der Taste «Fertig» (Vor der Tour).

## Selbst entschieden
- Die App bewertet nie: keine Ampel, kein «gehen/nicht gehen», keine Nachbildung des Risiko-Checks; Texte nur in eigenen kurzen Sätzen, das Merkblatt selbst (PDF) liegt nicht in der App.
- Die Stufennamen bleiben gering bis sehr gross (keine neue SLF-Benennung gefunden).
- «Vor der Tour» als eigene Liste `plan.pre` statt als Einträge von `trip.ready`: die Start-Checks bleiben unberührt.
- Datenänderung: zwei neue Felder (Listen von Kennungen) in `trip.ski.plan`; alte Touren ohne die Felder bleiben unverändert (ein fehlendes Feld heisst «nichts angetippt»).
- Selbst-erklärend geprüft: je eine Hauptsache pro Karte, nichts über dem Inhalt, die Hilfe bleibt die geschlossene Zeile; nichts ist schlechter.

## Entscheide (eigene Datei `docs/decisions/skitour-lawinen.md`)
- 18.12.2026: Noahs «1a 2a 3a 4a 5a» und die vier White-Risk-Links.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Tourenvorschläge › Skitouren › eine Route öffnen: unter «Der Anstieg» der Balken «Steilheit der Route».
2. Skitouren › Tour planen: «Triebschnee» antippen, ein kurzer Satz erscheint; nach dem Neuladen bleibt er angetippt.
3. «Vor der Tour»: zwei Punkte abhaken, den Start-Check öffnen: «Vor der Tour: 2 von 6 abgehakt».
4. Die vier White-Risk-Links öffnen die richtigen Seiten.
