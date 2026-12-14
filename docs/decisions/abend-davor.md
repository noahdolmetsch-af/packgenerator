# Der Abend davor

Noah «1a 2a 3a» 13.12.2026 (Thread «Abend vor der Fahrt melden»), auf die Idee des Koordinators «Der Abend davor»:

- **1a** Jetzt bauen, mit Bildern vorher (nicht auf die Liste nach dem 21.12.).
- **2a** Um 20 Uhr, in den Einstellungen änderbar (Ich › Eigene Werte › «Vorabend-Erinnerung um»); vorher stand der Standard auf 19 Uhr. Nicht «2 Stunden vor dem Schlafengehen laut Fitbit».
- **3a** Nur vor geplanten Touren, nicht «auch ohne Tour, wenn das Wetter passt».

## Was gebaut ist
- Keine neue Mitteilung neben der alten: der Schalter «Vorabend vor der Tour» (`eve`) heisst jetzt «Der Abend davor» und sagt mehr (`src/lib/push/abend.js`).
- Inhalt aus dem, was die App schon weiss: Tour (km), Regen (Vorhersage der Tour, beim Abgleich frisch geholt, sonst die gespeicherte bis 36 Stunden; nichts wird gespeichert), Kettenöl (Velopflege), noch nicht geladene Geräte (Ladeliste der Tour).
- Ein Tipp öffnet `#/pack?abend=<Tour>`: die Packliste dieser Tour mit der aufgeklappten Karte «Bereit zur Abfahrt?» und der geöffneten Gruppe «Vorher und am Abend» (dort steht «Bereit für morgen?» mit dem Schlaf).
- `api/` ist nicht geändert: der Text wird auf dem Handy gebaut, der Server hält ihn wie jede Erinnerung bis zur Sendezeit.

## Selbst entschieden
- **Schlaf nicht in der Mitteilung:** Gesundheitswerte gehen nicht über den Server (Leitsatz «Alles bleibt bei dir»). Nach dem Tipp zeigt die schon vorhandene Karte «Bereit für morgen?» den Schlaf (eine Stelle, keine zweite Rechnung).
- **«Edge zuletzt am Donnerstag geladen» gibt es nicht:** die App kennt kein Datum des letzten Ladens. Stattdessen «Noch zu laden: Edge, Licht» aus der Ladeliste der Tour.
- **Frischer Regen auf dem Server (`api/`)** wäre ein eigener Daten-PR und braucht Noahs Ja; bis dahin holt das Handy die Vorhersage selbst, wenn die App am Tag vorher offen war.
