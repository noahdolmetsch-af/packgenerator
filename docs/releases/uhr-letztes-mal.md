# «Letztes Mal» auch für Trainings der Uhr

Auftrag: Noah 06.12.2026 (Ausbau der stärksten Funktionen, Idee 4.3 angenommen; Thread «Fitbit-Einheiten mit Puls»).

## Was ist neu
- Die Karte «Letzte Aktivität» auf Heute zeigt bei einem Training der Fitbit-Uhr jetzt auch «Letztes Mal (…)»: das Training der Uhr gleicher Art und gleichen Namens davor, mit Zeit und Ø Puls. Bisher gab es die Zeile nur bei Strava.
- Regel in `before` (`src/lib/home/letzte.js`): Uhr vergleicht nur mit Uhr (gleicher Typ und gleicher Name, Gross-/Kleinschreibung egal), Strava nur mit Strava, eine nur abgehakte Sportart hat nichts zum Vergleichen.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Zeile auf einer bestehenden Karte, die bei Strava schon so aussieht; sie erscheint nur, wenn es ein Training gleicher Art davor gibt.
- Ein Gym von der Uhr und ein Spinning der Uhr sind verschiedene Arten (Typ und Name müssen gleich sein), ein Strava-Ride ist nie das «Letzte Mal» eines Uhr-Trainings.
- Nur die Karte auf Heute; die Seite der Einheit selbst bleibt wie sie ist.

## Entscheide
- Keine eigene Entscheid-Datei: kleine Entscheidung des Threads (Noah «1-5a» 05.12.2026).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute öffnen, wenn dein neustes Training von der Uhr kommt (zum Beispiel Gym).
2. Unter den Zahlen steht «Letztes Mal (…)» mit Zeit und Puls des Gym davor.
