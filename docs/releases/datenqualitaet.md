# Datenqualität auf einen Blick

PR #(folgt) · 10.12.2026 · Auftrag: Noah «D3» (Teil von «zudem D1-D6 auch», Thread «Daten in der ganzen App mit echtem Backup prüfen»)

## Was ist neu
- Ich › Daten und Backup hat die geschlossene Zeile «Datenqualität». Sie sagt «Alles sauber» oder wie viele Sachen die Zahlen noch nicht gut zählen können.
- Aufgeklappt steht jede Sache mit einem Satz und einem Knopf zur Stelle, wo man sie behebt: Haken gelöschter Sportarten («Verschieben oder löschen»), Einheiten, bei denen die Uhr viel länger gemessen hat als der Haken («Zur Woche»), zu lange Uhr-Aufzeichnungen («Zur Woche»), Tage der letzten 4 Wochen ohne Wert der Uhr («Zu Fitbit»).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Platz: in der Seitenspalte über «Deine Daten» (am Handy nach dem Hauptteil), geschlossen; nie über dem Inhalt.
- Zeitraum: die letzten 12 Wochen und alle Haken; die Wochen kommen aus der gemeinsamen Wochenrechnung (`weekCalc`, `dropped`), nie neu aus den rohen Zeilen.
- Die Prüfung startet einen Moment nach der Seite, damit die Seite gleich schnell bleibt.
- Strava-Arten ohne Zuordnung stehen nicht in der Liste: die Wanderung bleibt Spaziergang (Noah «3b»).
- Selbstprüfung: erklärt sich selbst (jede Zeile sagt, was nicht zählt und wo man es behebt), nichts überladen (eine geschlossene Zeile), nichts schlechter.

## Entscheide (eigene Datei `docs/decisions/datenqualitaet.md`)
- 10.12.2026: Datenqualitäts-Karte in Ich › Daten (Noah «D3»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Datenqualität: Paket 4 von 4 aus der Datenprüfung mit Noahs Backup.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup öffnen; die Zeile «Datenqualität» sagt nach einem Moment «Alles sauber» oder eine Zahl.
2. Aufklappen: jede Zeile hat einen Knopf; er führt zur Stelle, wo man es behebt.
