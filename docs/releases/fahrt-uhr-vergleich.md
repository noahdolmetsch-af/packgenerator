# Garmin neben Fitbit auf der Fahrt

PR · 29.11.2026 · Auftrag: Noah «1a 2a 3a 4a» 27.11.2026 und Ergänzung zum Puls-Vergleich (Thread «Wie war's? nach Fitbit-Aktivität reparieren»)

## Was ist neu
- Die Seite einer Fahrt (`TrainingAct.svelte`) zeigt, wenn ein Garmin die Fahrt aufgezeichnet hat und die Fitbit-Uhr sie auch, unter den Werten eine ruhige Karte «Fitbit hat diese Fahrt auch aufgezeichnet»: «Garmin Ø 148 · Fitbit Ø 141 (7 Schläge weniger)» und «Fitbit startete 6 Min später und zeichnete 11 Min weniger auf».
- Neue reine Funktion `rideCompare` (`src/lib/flow/fahrtpuls.js`), Karte `src/lib/training/act/WatchCompare.svelte` (lädt nur auf dieser Seite).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Karte steht nur bei Fahrten eines Garmin (Gerätename von Strava) und nur, wenn die Uhr dasselbe Training hat; sonst fehlt sie ganz (kein leerer Zustand nötig, die Seite zeigt sonst nichts Neues).
- Der Text sagt «Garmin» und «Fitbit», nicht «Brustgurt»/«Handgelenk»: Ob am Garmin ein Gurt hing, weiss die App nicht.
- Unterschiede unter 2 Minuten bei Start und Länge werden nicht genannt.
- Keine eigene Funktion in `features.js` und keine Zeile in «Passt hier»: Es ist ein Teil der bestehenden Seite einer Fahrt.

## Entscheide (eigene Datei `docs/decisions/fahrt-uhr-vergleich.md`)
- 27.11.2026: siehe dort.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Aktivitäten: eine Garmin-Fahrt öffnen, die auch die Uhr aufgezeichnet hat: unter den Werten steht die Karte.
2. Eine Fahrt ohne Uhr-Aufzeichnung zeigt sie nicht.
