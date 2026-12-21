# Vier Fehler auf dem Weg von der Idee zum Rückblick behoben

PR folgt · 21.12.2026 · Auftrag: Noah «einverstanden mit allem 1-5» (Thread «Ganze Tour-Reise live durchklicken»)

## Was ist neu
- Eine Fehlermeldung der App (Bericht der Fehlerseite) bleibt im Eingang und taucht nicht mehr als Erkenntnis, Notiz unterwegs, Tourenbuch-Text oder Google-Aufgabe auf. Schon gespeicherte Meldungen werden beim Lesen übergangen.
- «Passt die Tour zu mir?» liest alle deine Fahrten (Strava, Fahrtenbuch, GPX).
- Eine vergessene Fahrt nennt ihren Tag, «Fahrt verwerfen» ist der Hauptknopf, und Heute zeigt sie nicht mehr.
- Der Hauptknopf einer Tagestour führt zu Packen; «Alles in einem Tipp abhaken» ist ein kleiner Link unter dem Band mit Rückgängig.

## Was fällt weg oder rutscht tiefer
- Der Hauptknopf «Alles einpacken, los» der Tagestour fällt weg; er ist jetzt der kleine Link «Alles in einem Tipp abhaken» unter dem Band. Eine alte, vergessene Fahrt steht nicht mehr auf Heute.

## Selbst entschieden
- Selbsterklärend: ja, jede Änderung macht einen Weg kürzer oder ehrlicher; überladen: nein, kein neuer Block; schlechter: nein, die Tagestour braucht einen Tipp mehr bis «Unterwegs», dafür sieht man die Liste.
- «Vergessen» heisst über 12 Stunden oder unter 1 km und über 1 Stunde; Zahlen sind meine Wahl.
- Keine Datenänderung: die alte Meldung in Noahs Daten bleibt stehen und wird nur beim Lesen übergangen.

## Entscheide (eigene Datei `docs/decisions/klicktest-paket1.md`)
- 21.12.2026: Fehlermeldung ist keine Tour-Notiz; Tagestour führt zu Packen (Noah «einverstanden mit allem 1-5»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Klicktest Tour-Reise: Paket 1 von 5.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Tourenvorschläge › eine Tour öffnen: «Passt die Tour zu mir?» nennt deine längste Fahrt der letzten 90 Tage.
2. Live: eine alte pausierte Fahrt nennt «gestern gestartet», «Fahrt verwerfen» ist der Hauptknopf; Heute zeigt sie nicht.
3. Eine Tagestour: grosser Knopf «Weiter zu Packen»; der kleine Link hakt alles ab, «Rückgängig» nimmt es zurück.
4. Rückblick der Tour «Wildstrubel / Lenkerstrubel»: keine Fehlermeldung mehr unter «Was hat gefehlt?».
