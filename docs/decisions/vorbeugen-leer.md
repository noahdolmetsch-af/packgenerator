# Das darf nicht wieder passieren: Wege zurück zu den Daten

19.12.2026 · Noah «1a 2a 3a» im Thread «Leere App am Handy dringend reparieren», nach dem zweiten Verlust (Handy 97 % voll, auch die Merker in `localStorage` weg) und einem Backup-Import, der am Handy bei 128–148 MB nicht mehr lief.

- **1a:** Das Willkommen-Fenster zeigt «Mit Code koppeln» und «Backup laden» immer, auch ohne Merker (`pg.hadData`). Bei «Deine Daten fehlen» sind es zwei grosse Knöpfe, im gewöhnlichen Fenster stehen sie unter dem Leitsatz vor der Auswahl «Wofür kommst du?». Die leise Zeile «Ich nutze die App schon auf einem anderen Gerät» wird zur Überschrift darüber.
- **2a:** Nach dem Koppeln fragt «Handy und Computer», ob der Code als Datei gesichert werden soll (Drive oder Downloads, nie im Repo oder Chat). Unter «Ich habe einen Code» liest «Code-Datei wählen» die Datei ein. Der Code selbst bleibt wie bisher nur auf den Geräten.
- **3a:** Backup-Dateien ab 16 MB werden in Stücken von 4 MB gelesen und Zeile für Zeile verarbeitet (`src/lib/backupstream.js`), das Ergebnis ist dasselbe Objekt wie bei `JSON.parse` (Test vergleicht beides). Kleine Dateien laufen wie bisher.
- Nicht doppelt: das kompakte Backup und die Warnung bei vollem Handy gehören dem Thread «App kleiner und schlanker machen».
