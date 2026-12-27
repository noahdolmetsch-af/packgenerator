# Karte «Datum vorbei» passt wieder aufs Handy

PR (offen) · 27.12.2026 · Auftrag: Noah (zwei Handy-Bilder und «Datum ändern, Skitour nie automatisch gemacht», Thread «Karte «Datum vorbei» am Handy reparieren»)

## Was ist neu
- Die Karte «Datum vorbei. Hat sie stattgefunden?» läuft am Handy nicht mehr über den Rand, auch wenn die App eine Fahrt gesehen hat («Ich sehe eine Fahrt …»): die Zeile steht über den Knöpfen.
- Nach «Ja» brechen «Rückblick ausfüllen», «Wieder öffnen» und «Nicht gemacht» am Handy in Reihen um und überlappen nicht mehr.
- Eine geplante Tour, deren Datum vorbei ist und die noch auf die Antwort wartet, lässt sich wieder ändern: Datum, Dauer, Velo und Wetter (vorher gesperrt).
- Eine geplante Skitour zählt in den Saison-Zahlen und bei den Skitagen erst nach «Ja» (oder mit Notizen «Nach der Tour»).

## Was fällt weg oder rutscht tiefer
- Skitouren, deren Datum nur vorbei ist, zählen nicht mehr automatisch als gemacht.

## Selbst entschieden
- Selbsterklärend: nichts Neues sichtbar, nur Reparatur und eine Zählregel; die Frage erklärt sich selbst.
- Ganze Tour bleibt änderbar, solange die Antwort fehlt (nicht nur das Datum).
- Skitouren, die nur wegen des Datums gezählt wurden, fallen aus Saison-Zahlen und Skitagen heraus, bis Noah «Ja» tippt.

## Entscheide (eigene Datei)
- 27.12.2026: `docs/decisions/datum-vorbei-handy.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy die Tour «Madchopf» öffnen: Karte und Knöpfe liegen im Bild.
2. Auf das Datum unter dem Titel tippen: das Fenster zum Ändern öffnet sich.
3. «Ja» tippen: die drei Knöpfe überlappen nicht.
4. Skitouren-Seite: die Saison-Zahlen zählen Madchopf erst nach «Ja».
