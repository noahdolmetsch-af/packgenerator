# Gipfel-Karte: Namen ohne Überlappung

PR #<Nummer> · 29.11.2026 · Auftrag: Noah «fortfahren jetzt» (Thread «Gipfelbuch ausbauen», Fund F-11 der täglichen impeccable-Prüfung: «Oberer/Unterer Hauenstein» lagen über «Staffelegg»)

## Was ist neu
- Auf der Gipfel-Karte (`#/flow/gipfelbuch/karte`) steht kein Ortsname mehr über einem anderen Namen oder einem Punkt. Wo Orte dicht liegen, bekommen zuerst der gewählte Ort, dann deine Orte, dann die nächsten offenen ihren Namen; wer keinen freien Platz findet, zeigt den Namen nicht (die Liste unter der Karte nennt jeden Ort, ein Tipp auf den Punkt zeigt ihn).
- Die Platzierung (`placeLabels` in `src/lib/dotlabels.js`) probiert neu auch die vier Ecken neben dem Punkt, bevor ein Name wegbleibt.

## Was fällt weg oder rutscht tiefer
- Ein Name, der vorher über einem anderen stand, fehlt jetzt auf der Karte, wenn kein Platz da ist (steht aber in der Liste).

## Selbst entschieden
- Der Karten-Zoom (`NeulandMap.svelte`) bleibt unberührt; er gehört zum Thread «Touren-Seite klarer machen». Die Änderung steckt in der gemeinsamen Platzierung und in `GipfelTiles.svelte`.
- Keine Zoomstufen-Schwelle: die Karte der Gipfel hat einen festen Ausschnitt; «nur der wichtigste Name» (Vorschlag des Fundes) ist die Rangfolge gewählter Ort › deine › nächste.
- Fertig-Regel: keine neue Funktion, nur die Darstellung; kein neuer Eintrag in `features.js`, `app-stand.md` bleibt gleich.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 29.11.2026: Namen ohne Platz bleiben weg statt zu überlappen (Noah «fortfahren jetzt») – `docs/decisions/gipfel-karte-namen.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch ausbauen: Fund F-11 erledigt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Gipfelbuch › Karte: die Namen neben den Punkten berühren sich nicht.
2. Einen Punkt ohne Namen antippen: sein Name erscheint, die Karte mit dem Ort steht über der Liste.
