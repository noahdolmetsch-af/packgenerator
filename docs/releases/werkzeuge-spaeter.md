# Die App braucht weniger Platz auf dem Handy

Auftrag: Noah «3b» (Thread «App kleiner und schlanker machen»)

## Was ist neu
- Der PDF-Leser und der Foto-Umwandler für iPhone-Fotos werden nicht mehr bei der Installation gespeichert, sondern beim ersten Gebrauch (etwa 3 MB roh weniger in den App-Dateien, jedes Update lädt entsprechend weniger).
- Beim ersten Gebrauch legt sie die App im Zwischenspeicher `pg-werkzeuge` ab; danach gehen sie offline. Die Karte «Speicher auf diesem Gerät» nennt ihn «Selten gebrauchte Werkzeuge, beim ersten Gebrauch geladen».

## Was fällt weg oder rutscht tiefer
- Das allererste PDF in einer Notiz und das erste iPhone-Foto gehen nicht mehr ganz ohne Internet (einmal online öffnen genügt).

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Keine Seite ändert sich; die eine Einschränkung steht oben und in «Was ist neu».
- Nur die drei grossen Dateien ausgenommen (pdf.js, sein Worker, heic2any); alles andere bleibt vorab, damit nichts anderes offline fehlt.

## Entscheide (eigene Datei `docs/decisions/werkzeuge-spaeter.md`)
- 19.12.2026: PDF-Leser und Foto-Umwandler erst bei Bedarf (Noah «3b»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup › «Speicher auf diesem Gerät» messen: «App-Dateien» sind kleiner als vorher.
2. Mit Internet ein PDF an eine Notiz hängen: es öffnet sich wie vorher; danach erscheint «Selten gebrauchte Werkzeuge …» in der Karte.
3. Dasselbe PDF ohne Internet (Flugmodus) öffnen: geht.
