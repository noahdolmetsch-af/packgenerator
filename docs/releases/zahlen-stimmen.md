# Die Zahlen stimmen auf jeder Seite

PR (Nummer nach dem Öffnen eintragen) · 30.11.2026 · Auftrag: Noah «1a 2a 3a 4b 5b» vom 30.11.2026 (Thread «Abhaken auf einen Blick verbessern»), Teil 1 «Zahlen»

## Was ist neu
- **Lange Uhr-Aufzeichnungen:** Ein Training der Uhr über 8 Stunden zählt in keiner Zahl, bis du sagst, wie lange es wirklich war. In Auswerten › Woche fragt eine ruhige Karte danach (nur da, wenn es so eines gibt); «Zählen» speichert die Minuten, «Zurück» nimmt sie weg.
- **Alle Karten gleich:** Trainings der Uhr ohne Haken zählen jetzt auch im Wochenrückblick, auf der Karte von Heute, bei den Meilenstein-Stunden und beim Wochenrekord, genau wie in Auswerten. Eine Zeile nennt, wie viele der Uhr dabei sind.
- **Velo-km:** Der Meilenstein zählt jede Fahrt einmal, auch die in «Zum Prüfen»; die Zeile «zählt: …» nennt die km, die noch warten.
- **Serie beim Check:** nennt auch den besten Lauf.

## Was fällt weg oder rutscht tiefer
- Die Zeile «Die Uhr kennt … Trainings, die noch nicht zählen» im Wochenrückblick und auf der Karte von Heute entfällt; die Trainings zählen jetzt, die neue Zeile sagt nur, wie viele es sind.

## Selbst entschieden
- Die Grenze liegt bei 8 Stunden (480 Minuten); ein Spaziergang der Uhr zählt wie bisher nie.
- Die eigene Dauer steht in der bestehenden Einstellung `training.healthfeel`; keine neue Tabelle, keine Änderung an Backup oder Sync.
- Fertig-Regel: keine neue Seite; die Karte steht auf einer bestehenden Seite, ihr Absprung ist die Seite selbst. `docs/app-stand.md` ist nachgeführt.

## Entscheide (eigene Datei `docs/decisions/zahlen-stimmen.md`)
- 30.11.2026: 1a, 2a, 3a; 4b (Gym doppelt: nichts tun).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Offen aus demselben Auftrag: Auswerten › Woche mit Sprungleiste und klareren Diagrammen (eigener PR).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche: Gibt es eine Uhr-Aufzeichnung über 8 Stunden, fragt die Karte nach den Minuten; nach «Zählen» steht sie in den Stunden.
2. Heute und Wochenrückblick: Stunden und Zahl der Trainings gleich wie in Auswerten › Woche.
3. Meilensteine: «Velo-km» nennt, wie viele km in «Zum Prüfen» warten.
