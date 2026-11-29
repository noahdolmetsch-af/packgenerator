# Draussen-Challenge zählt Training der Uhr

PR (offen) · 29.11.2026 · Auftrag: Noah «1a 2a» vom 29.11.2026 (Thread «Tagesrückblick Gestern»), Umsetzung im Thread «Challenges nach Gelegenheit bauen»

## Was ist neu
- Trainings der Uhr (Fitbit) draussen zählen für die Draussen-Challenge: Gehen, Wandern, Laufen und eine Fahrt, die nicht auf der Rolle war. Teilstücke desselben Spaziergangs werden zusammengezählt (`joinPieces`).
- Hat Strava dieselbe Einheit (gleiche Art, ±30 Minuten, `coveredBy` in `src/lib/flow/dieselbe.js`), zählt nur Strava; so zählt nichts doppelt.
- Die Karte «Draussen» sagt, woher die Minuten kommen: «davon 40 Min aus Strava, 25 Min von der Uhr, 15 Min von dir».
- Karte, Zeile auf Heute (`ChallengeLine`), Wochenkarte, Tagesansicht, Kachel «Körper», Seite «Alltag» und Handy-Erinnerung rechnen jetzt gleich (`outdoorActs` in `src/lib/outdoorquelle.js`, `withWatch` in `src/lib/outdoor.js`).
- Der Angebots- und der Erklärungstext nennen die Uhr.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Als Uhr-Training zählt, was die Uhr als Gehen, Laufen oder Velo einträgt und nicht nach Rolle, Laufband, Spinning, Zwift oder Crosstrainer heisst. Andere Arten (Schwimmen, Kraft, Yoga) zählen nicht.
- Nichts wird gespeichert: die Uhr-Minuten werden bei jedem Lesen gerechnet, wie bei Strava.
- 2a: Das Tagesziel bleibt im Code 90 Minuten. Dass Noahs Sicherung 60 zeigt, ist seine Einstellung; er stellt es auf Heute › Karte «Draussen» › Stift › «Minuten pro Tag».
- Keine neue Seite, kein neuer Absprung: Fertig-Regel Teile 1 bis 3 und 6 bleiben die der Challenge-Karte; `FEATURE_MOMENTS` unverändert.

## Entscheide (eigene Datei `docs/decisions/draussen-uhr-zaehlt.md`)
- 29.11.2026: Strava gewinnt vor der Uhr.

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen: die Karte «Draussen» zeigt bei einem Spaziergang der Uhr «davon … Min von der Uhr».
2. Wochenkarte: der Tag mit dem Spaziergang zählt mit.
3. Stift auf der Karte: «Minuten pro Tag» prüfen (90 oder dein Wert).
