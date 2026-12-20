# Das Gipfelbuch ist ein Album

PR (Nummer beim Öffnen) · 19.12.2026 · Auftrag: Noah «1b 2a 3a 4a 5a» (Thread «Gipfelbuch zum Sammelalbum ausbauen»), Paket 1 von 3

## Was ist neu
- **Album als Start:** Das Gipfelbuch öffnet mit der Ansicht «Album» (Schalter Album · Liste · Karte · Sammlungen). Jeder Ort ist eine Karte im Jahr seines ersten Besuchs, das neuste Jahr oben: Foto (deins, sonst das der Strava-Fahrt, sonst ein gezeichneter Berg in den Farben des Tages: Nebelmeer, Regen, Winter, Sonne), Temperatur des Tages (von Strava oder vom schon geholten Wetter), «4×» bei mehreren Besuchen, Name, Höhe, Art (Pass, Gipfel, Trail) und Tag. Ein Tipp öffnet die Seite des Orts; das «…» hat Ändern und Löschen (mit Frage und Rückgängig). Die Sportart-Chips und die Vorschläge aus den Fahrten stehen auch im Album.
- **Sammlungen als Albumseite:** Ein Chip pro Sammlung, darunter ihre Seite: was du hast, als farbige Karte, die übrigen grau mit Name, Höhe und «Ich war da». Lange Listen zeigen zuerst 24 offene Orte und «Alle n offenen Orte zeigen». Ändern, Ausblenden, Neue Liste und Wieder-Einblenden bleiben.
- **Stempel:** Höchstens zwei pro Karte, die seltenen zuerst: «erster 2000er», «Höchster 2026», «Über dem Nebel» (Tag aus dem Regal «Nebelmeer» der Sammel-Wand), «Bei Sonnenaufgang» (die Strava-Fahrt war unterwegs, als die Sonne am Ort aufging), «Im Winter» (Dezember bis Februar), «10. Pass», «5 neue». Rechnung: `src/lib/gipfelalbum.js`.
- Das Gerät merkt sich die zuletzt gewählte Ansicht (`gb-view` im Gerätespeicher); `#/flow/gipfelbuch?view=list` öffnet die Liste direkt.

## Was fällt weg oder rutscht tiefer
- Die Liste rutscht eine Stelle nach rechts im Schalter und ist nicht mehr der Start (Noah «1b»). Sie ist unverändert da, mit Detail daneben am Computer.
- Der kleine Fortschrittsbalken der Sammlungen fällt weg (Entscheid «kein Balken, kein Ziel»); die Zahl «n von m» bleibt.

## Selbst entschieden
- Eine Karte steht im Jahr des **ersten** Besuchs (wann der Ort «gesammelt» wurde); spätere Besuche zählen als «4×» und «zuerst am …».
- Das «…» einer Karte hat Ändern und Löschen (Regel «Jedes Ding hat ein ⋯»); Löschen fragt, weil die Besuche mitgehen, und bietet Rückgängig.
- Lange Namen trennen am Handy an der Silbe («Klausen-pass», `hyphens: auto`), nicht nach einem beliebigen Buchstaben.
- Ohne Wetter-Symbol in diesem PR: das Symbol und der Wind kommen mit dem Wetter-PR (Paket 2, Datenänderung).
- Selbsterklärend-Prüfung: (1) Die Seite erklärt sich selbst: Bilder mit Name, Höhe und Tag, die Ansicht heisst «Album»; (2) nicht überladen: höchstens zwei Stempel, keine neue Hinweiszeile oben; (3) nichts schlechter: Liste, Detail, Vorschläge, Sammlungen und Karte bleiben je einen Tipp entfernt.
- Fertig-Regel: keine neue Funktion in `features.js` (Teil des Gipfelbuchs); `app-stand.md` ist ergänzt.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-album.md`)
- 19.12.2026: Noah «1b 2a 3a 4a 5a».

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Paket 1 von 3 (danach Wetter beim Besuch, dann Zeitraffer auf der Gipfel-Karte).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Erreicht › Gipfelbuch: das Album ist offen, eine Karte pro Ort, das neuste Jahr oben.
2. «Sammlungen» tippen, eine Liste wählen: offene Orte sind grau; «Ich war da» trägt einen ein.
3. «Liste» tippen, Seite verlassen und wieder öffnen: die Liste bleibt die Ansicht.
