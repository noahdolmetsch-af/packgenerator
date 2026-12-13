# Sterne für Orte und Wegpunkte für den Edge

Auftrag: Noah «1a 2a 3a 4a 5a» und die Datenkarte «Ja, Stern und Edge-Export bauen» (13.12.2026), Thread «Routenbuch für das Hope1000 erstellen»

## Was ist neu
- Im Reiter «Routenbuch» hat jeder Essens-, Wasser- und Bett-Stopp und jedes Komfort-Hotel einen **Stern** (`src/lib/orte/StarButton.svelte`). Darunter wählst du die **Art** des Sterns («Muss», «Wenn ich zu müde bin», «Vielleicht») und schreibst eine Notiz (`StarEdit.svelte`).
- Neue Box **«Auf den Edge»** (`RoutenbuchEdge.svelte`): zeigt vor dem Senden, wie viele Wegpunkte es sind (nach Art, mit Telefon, mit Notiz), warnt bei mehr als 250 und bei Betten ohne Telefonnummer, und speichert eine GPX-Datei mit Wegpunkten (Symbol je Ort, Zeichen ! / Z / ? vor dem Namen, Telefon und Notiz im Text). Ein Knopf markiert alle Komfort-Hotels auf einmal.
- Neue Box **«Vor einer Lücke»**: der letzte Stopp vor 40 km ohne Essen oder Wasser, ein Tipp setzt den Stern.
- In «Danach» die Box **«Sterne aufräumen»** (`SterneAufraeumen.svelte`): «Gut, behalten», «Nicht nochmal», «Stern weg»; die Daumen landen in «Meine Einkehr-Orte».
- Gemeinsamer Speicher `src/lib/orte/sterne.js` (rein) und `starstore.js` (Einstellungen, Schlüssel `ort-sterne`); andere Seiten lesen und setzen den Stern darüber.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Stern trägt eine Kopie von Name, Art, Lage und Telefon: er bleibt, wenn die Orte neu geladen werden.
- Standardart eines neuen Sterns ist «Muss»; nur die Komfort-Sammelmarkierung setzt «Wenn ich zu müde bin».
- Das Zeichen vor dem Namen (!, Z, ?) statt einer Symbolfarbe: Farben hängen vom Gerät ab, ein Buchstabe liest sich überall.
- Aufräumen zeigt nur die Sterne, deren Ort in der Liste dieses Rennens steht; Sterne anderer Orte bleiben unberührt.
- Keine Bilder in «Was ist neu» (`ohneBild`): der Stern liegt im einzelnen Rennen.
- Prüfregel (Block 1): erklärt sich die Seite selbst (jede Box hat ihr ⓘ), nichts überladen (Stern ist ein Knopf pro Zeile, Art und Notiz erst nach dem Stern), nichts schlechter (bestehende Zeilen bleiben, der Stern kommt hinten dazu).

## Entscheide (eigene Datei `docs/decisions/orte-sterne.md`)
- 13.12.2026: ein Stern für alle Orte, Wegpunkte nur für markierte Orte, fünf Zusatzideen.

## Stand im Plan (roadmap.md / vorhaben.md)
- Rennplanung: nichts geändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren › Rennen › Muster-Rennen › Reiter «Routenbuch»; unter «Wo bin ich?» Kilometer 160 eintippen.
2. Beim ersten Bett auf den Stern tippen, «Wenn ich zu müde bin» wählen, eine Notiz schreiben: unter «Auf den Edge» steht «1 Wegpunkte».
3. «Wegpunkte speichern» tippen und die Datei öffnen: der Name beginnt mit Z, die Notiz steht darunter.
4. Reiter «Danach»: «Sterne aufräumen» zeigt den Stern; «Stern weg» nimmt ihn zurück.
