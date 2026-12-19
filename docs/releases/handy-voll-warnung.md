# Eine Warnung, wenn dein Handy fast voll ist

Auftrag: Noah «2a» (Thread «App kleiner und schlanker machen»)

## Was ist neu
- Hat der Browser auf dem Gerät weniger als 1,5 GB Platz übrig und die App Daten, erscheint auf Heute eine ruhige Zeile «Handy fast voll: Backup jetzt sichern» (Tipp führt zu Ich › Daten und Backup) und dieselbe Zeile unter Ich › «Wartet auf dich», mit dem Satz, dass das Handy die Daten der App ohne Fragen löschen darf.
- «Speicher auf diesem Gerät» nennt beim Messen auch «Platz, den der Browser erlaubt» und «frei» (in der kopierbaren Zeile).

## Was fällt weg oder rutscht tiefer
- Ist das Handy fast voll, steht die Zeile «Platz wird knapp» (Prozent) nicht mehr zusätzlich da; die neue Zeile ersetzt sie.

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Eine Zeile, nur im Notfall, in der bestehenden ruhigen Zeile auf Heute (kein neuer Block über dem Inhalt, Inhalt zuerst).
- Schwelle 1,5 GB nach Gefühl; sie wird mit den Messwerten von Noahs Handy geprüft.
- Das Startfenster «Daten fehlen» bei gelöschten Merkern ist nicht möglich (siehe Entscheid).

## Entscheide (eigene Datei `docs/decisions/handy-voll-warnung.md`)
- 19.12.2026: Warnung nach dem verbleibenden Platz (Noah «2a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup › «Speicher auf diesem Gerät» › «Speicher messen» › «Zeile kopieren»: die Zeile nennt «Platz, den der Browser erlaubt» und «frei».
2. Heute am Handy: nur wenn das Handy fast voll ist, steht die Zeile «Handy fast voll: Backup jetzt sichern»; sonst bleibt Heute unverändert.
