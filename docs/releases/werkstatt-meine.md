# Meine Werkstatt

PR folgt · 01.01.2027 · Auftrag: Noah «1 a b c 2a 3a 4c 5a» (Thread «Velo-Einkaufsseite mit impeccable testen»), Idee a. Baut auf dem PR «Werkstatt-Seite, zweite Runde» (2844) auf.

## Was ist neu
- Am Ende der Seite Werkstatt steht die geschlossene Zeile «Meine Werkstätten» mit der Zahl. Offen: eine Zeile je Werkstatt (Namen aus den Besuchen, gleiche Schreibweise ohne Gross/Klein und Leerzeichen zusammengefasst) mit Besuchen, Kosten, letztem Besuch, Telefon und Mail.
- Antippen öffnet das Werkstatt-Fenster: Name, Telefon, Mail, Adresse, Notiz; darunter «Anrufen», «Mail schreiben», «Auf der Karte zeigen». Umbenennen schreibt den neuen Namen auf alle Besuche der Werkstatt (mit Rückgängig); ein schon vergebener Name wird abgelehnt.
- Das ⋯-Menü der Zeile hat «Ändern» und «Löschen» (nur wenn Angaben gespeichert sind, fragt vorher, nimmt die Werkstatt von der Liste, die Besuche bleiben, mit Rückgängig).
- Im Auftragsfenster steht bei bekannter Werkstatt «… anrufen»; «Senden» öffnet eine Mail an die Werkstatt, wenn eine Mail gespeichert ist (sonst wie bisher).
- Speicher: Einstellung `shops` (Liste), wird von Backup und Abgleich mitgetragen; nichts Neues in der Datenbank.

## Was fällt weg oder rutscht tiefer
- nichts (neue Zeile am Seitenende, geschlossen).

## Selbst entschieden
- Selbsterklär-Prüfung: die Seite beginnt unverändert mit dem Auftrag; die neue Liste ist eine geschlossene Zeile am Ende (Content first); nichts wird schlechter.
- Fertig-Regel: kein neuer `features.js`-Eintrag, weil es eine Erweiterung von «Werkstattbesuche und Belege» ist (Zeile in `docs/app-stand.md` erweitert); Absprung ist der Auftrag (Anrufen/Mail) und die Seite selbst, ein Leerzustand gibt es nicht (ohne Besuche keine Zeile, «Werkstatt hinzufügen» bleibt).
- Telefon und Mail öffnen die Programme des Geräts (`tel:`, `mailto:`), die App sendet nichts selbst; die Karte öffnet OpenStreetMap in einem neuen Tab.
- Ausgehend von den Besuchen: eine Werkstatt ohne gespeicherte Angaben kann nicht «gelöscht» werden (sie lebt von den Besuchen).

## Entscheide (eigene Datei `docs/decisions/werkstatt-meine.md`)
- 01.01.2027: Noah «1 a b c» (Idee a).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert (Leitsatz «weiss, wohin du fährst», Auffindbarkeit).

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Werkstatt öffnen, ans Ende scrollen, «Meine Werkstätten» öffnen.
2. Eine Werkstatt antippen, Telefon und Mail eintragen, speichern.
3. Ein Velo wählen, den Auftrag öffnen: «… anrufen» und «Senden» (öffnet die Mail).
