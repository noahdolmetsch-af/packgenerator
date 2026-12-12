# Erste Male und «Vor einem Jahr»

Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (09.12.2026, Thread «Challenges sichtbarer und motivierender machen»; Paket 2: 19 und 21)

## Was ist neu
- Auf der Seite Meilensteine, im Block «Geschafft», steht «Erste Male {Jahr}»: die erste Fahrt über 100 km, die erste Fahrt mit 1000 Höhenmetern und das erste Mal 10 Minuten in Zone 4, mit Wert und Tag. Was in diesem Jahr noch nicht war, steht als «noch offen».
- Darunter «Um dieses Datum in früheren Jahren»: die 7 Tage bis zum heutigen Datum vor 1 bis 5 Jahren, mit km, Zeit, aktiven Tagen und der längsten Fahrt. Jahre ohne Daten fehlen.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- «Erster Winter-Schnitt unter x» aus dem Wunsch 19 ist weggelassen: es fehlt die Zahl x.
- Zone-4-Zeile nur, wenn es in diesem Jahr überhaupt eine Fahrt mit Pulskurve gibt; sonst keine Zeile und kein «noch offen» (nichts raten). Die Minuten kommen aus der gemeinsamen Stelle `flow/pulszahlen.js`, die Zonen sind die in der App gewählten.
- «Vor einem Jahr» steht nur auf Meilensteine, nicht auf Heute (Heute bekommt nichts Neues).
- Kein neuer Seiteneintrag in `features.js`: Abschnitte der Seite Meilensteine.
- Selbsterklärend, nicht überladen, nicht schlechter: zwei ruhige Abschnitte im bestehenden Block «Geschafft», nur Beobachtung, nichts über dem Inhalt.

## Entscheide (eigene Datei `docs/decisions/erste-male.md`)
- 09.12.2026: Noah wählt 19 und 21 (Verweis).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meilensteine öffnen: im Block «Geschafft» steht «Erste Male {Jahr}» mit den Tagen und Werten.
2. Darunter «Um dieses Datum in früheren Jahren» mit einer Zeile pro Jahr, in dem du Daten hast.
