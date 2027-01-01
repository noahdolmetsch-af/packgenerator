# Geplante Tour: offene Orte auf der Route

PR (Nummer folgt) · 01.01.2027 · Auftrag: Noah «alles umsetzen» und «1-5a» (Thread «Gipfelbuch mit impeccable testen», Idee a)

## Was ist neu
- Unter der Karte einer geplanten Tour steht eine ruhige Zeile: «1 Ort auf dieser Route fehlt dir in «Pässe über 2000 m»: Furkapass.» mit dem Link «Sammlungen ansehen». Sie nennt Orte deiner Sammlungen, an denen die Route vorbeiführt und die noch nicht in deinem Gipfelbuch stehen.

## Was fällt weg oder rutscht tiefer
- Nichts. Ohne Lücke, ohne Route und bei vergangenen Touren gibt es keine Zeile.

## Selbst entschieden
- Eine Zeile unter der Karte statt einer Karte über dem Inhalt (Content first).
- Dieselben 600 m wie beim Finden auf Fahrten, damit «liegt auf der Route» und «gefunden in der Fahrt» dasselbe heissen.
- Ausgeblendete Sammlungen zählen nicht; eigene Listen auch nicht (nur Namen, keine Lage).
- Fertig-Regel: keine eigene Seite und kein neuer Eintrag in `features.js` (es ist eine Zeile auf der Tour-Seite, der Absprung ist die Zeile selbst mit ihrem Link); Zeile in `docs/app-stand.md` bei «Vier Phasen auf der Tour-Seite».
- Selbsterklärend? Ja: ein Satz, der sagt, was fehlt und wo; nichts über dem Inhalt; nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/gipfelbuch-route.md`)
- 01.01.2027: Offene Orte auf der geplanten Route

## Stand im Plan (roadmap.md / vorhaben.md)
- Gipfelbuch: Idee a gebaut; Idee c (Jahresrückblick, Baustein `GipfelJahr`) folgt.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine geplante Tour mit Route über einen Pass öffnen, den das Gipfelbuch noch nicht hat.
2. Unter der Karte steht die Zeile mit dem Namen des Passes; «Sammlungen ansehen» öffnet die Sammlungen.
3. Den Pass ins Gipfelbuch eintragen: die Zeile verschwindet.
