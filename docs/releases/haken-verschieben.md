# Haken einer gelöschten Sportart verschieben

PR #(folgt) · 10.12.2026 · Auftrag: Noah «2a» (Thread «Daten in der ganzen App mit echtem Backup prüfen»)

## Was ist neu
- Löschen einer Sportart mit Haken fragt jetzt auch, wohin die Haken gehen: «Haken verschieben» öffnet das Fenster «Wohin gehen die Haken von …?», die Haken (mit Details, Timer-Vorlagen, Strava-Sportarten) gehen zur gewählten Sportart und zählen dort. Danach Rückgängig.
- Unter Aktiv › Meine Aktivitäten › «Gelöscht, Verlauf behalten» steht bei jeder Sportart, wie viele Haken sie noch hat («3 Haken, zählen als Einheiten ohne Zeit»), und «Verschieben …» gibt sie einer bestehenden Sportart, mit Rückgängig. Hat eine Sportart denselben Namen, ist sie vorgewählt.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Verschieben nutzt dieselbe Rechnung wie «Zusammenlegen» (`mergeActs`): eine Transaktion, alles oder nichts, Rückgängig stellt jede Zeile wieder her.
- Kein neues Datenformat, keine Dexie-Änderung; es ändert nur die Sportart vorhandener Haken, und nur auf Tipp.
- Ohne passende Sportart gleichen Namens ist die erste Sportart der Liste gewählt (wie beim Zusammenlegen); nichts passiert ohne Tipp auf «Verschieben».
- Mit einer Kopie von Noahs Backup geprüft (nur Zahlen): verschieben und Rückgängig stellen alle Haken wieder her.
- Selbstprüfung: erklärt sich selbst (die Zeile sagt, was mit den Haken heute passiert), nichts überladen (Knopf nur, wo es Haken gibt; die Liste bleibt zugeklappt), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/haken-verschieben.md`)
- 10.12.2026: Beim Löschen fragen, wohin die Haken gehen; verwaiste Haken zum Zuordnen zeigen (Noah «2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenqualität: Paket 3 von 4 aus der Datenprüfung mit Noahs Backup.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Meine Aktivitäten, ganz unten «Gelöscht, Verlauf behalten» aufklappen: bei einer Sportart mit Haken steht «n Haken, zählen als Einheiten ohne Zeit» und «Verschieben …».
2. «Verschieben …» tippen, eine Sportart wählen, «Verschieben»: die Zeile verschwindet, unten erscheint «Rückgängig».
3. «Rückgängig» tippen: alles ist wie vorher.
