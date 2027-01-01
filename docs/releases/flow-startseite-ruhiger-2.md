# Heute abhaken, noch etwas ruhiger

PR folgt · 01.01.2027 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Flow-Startseite mit impeccable testen»); Bericht `notes/impeccable-flow-2027-01-01/bericht.md`

## Was ist neu
- **Verpasste Tage sind grau, nicht rot** (F1b, `OutdoorCard.svelte`): in der Punktereihe jeder Challenge ist ein Tag ohne erreichtes Ziel ein leerer grauer Kreis; die App urteilt nie über Tage. Gilt überall, wo die Karte steht (Aktiv, Heute, Challenges).
- **«Freunde und 1 weitere»** (F2a, `WeekGlance.svelte`) statt «Freunde + 1».
- **Drei Links unter der Wochenkarte** (F3a, `Flow.svelte` mit `LinkRow`): am Handy drei Chips in einer Zeile; am Computer unverändert (unterstrichene Links).
- **«Ringe» links am Computer** (F4a, `Flow.svelte`, `cols` aus `media.svelte.js`): ab 1000 px am Ende der linken Spalte, darunter bleibt die Reihenfolge wie vorher (Diese Woche, Meine Wochenziele, Ringe).
- **Kartentitel** der Wochenkarte (F5a): «6 von 10 geplanten Einheiten (Mo bis So)» ohne «Diese Woche:» davor.

## Was fällt weg oder rutscht tiefer
- «Diese Woche:» im Titel der Wochenkarte fällt weg.
- «Ringe» rutscht am Computer in die linke Spalte (am Handy keine Änderung).
- Rote Kreise fallen weg.

## Selbst entschieden
- Die Karte einer vorbeigegangenen Challenge bleibt sonst unverändert (Noah wählte 1b, nicht die kurze Karte).
- Die grauen Kreise gelten auf allen drei Seiten, die dieselbe Karte zeigen; so sagt die Challenge überall dasselbe.
- Selbstprüfung «erklärt sich die Seite selbst»: besser (kein Rot, klarere Wochenzeile), nichts Neues über dem Inhalt, nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/flow-startseite-ruhiger-2.md`)
- 01.01.2027: Noah «1b 2a 3a 4a 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts betroffen

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute abhaken öffnen: «Diese Woche» sagt «… und 1 weitere», der Kartentitel beginnt mit der Zahl.
2. Am Handy: «Abgehakt», «Meine Woche», «Wochenblick» stehen in einer Zeile.
3. Am Laptop: «Ringe» steht am Ende der linken Spalte.
