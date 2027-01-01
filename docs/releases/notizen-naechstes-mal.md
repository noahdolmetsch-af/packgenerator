# Notizen fürs nächste Mal

Auftrag: Noah «Welche Ideen: alle drei» (01.01.2027), Thread «Notizen-Seite mit impeccable testen», Paket 4 von 4 (Idee A). Entscheid: `docs/decisions/notizen-naechstes-mal.md`.

## Was ist neu
- Im Notizfenster: «Fürs nächste Mal merken» und «Gilt für» (Velo oder Tour).
- Beim Packen einer ähnlichen Tour und in der Pflege des Velos: eine ruhige Karte «Fürs nächste Mal» mit den gemerkten Notizen; «Vorerst erledigt» nimmt eine weg (mit Rückgängig).
- Chip «Fürs nächste Mal» unter «Enthält» in Notizen.
- Neue Funktion `f.notenext` im Handbuch.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbstprüfung (Regel 1): die Karte erscheint nur, wenn es eine passende Notiz gibt, und steht zwischen den vorhandenen Hinweiskarten; nichts wird schlechter.
- «Ähnlich» = gleiche Art Tour (wie «Meist vergessen»).
- Ohne Bezug (kein Velo, keine Tour) kommt eine Notiz nirgends zurück; das Fenster sagt es.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-naechstes-mal.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notiz öffnen, «Fürs nächste Mal merken», ein Velo wählen.
2. Pflege dieses Velos öffnen: Karte «Fürs nächste Mal».
3. «Vorerst erledigt»: Karte weg; «Rückgängig» bringt sie zurück.
