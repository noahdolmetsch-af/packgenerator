# Die Backup-Datei ist viel kleiner

Auftrag: Noah «1a» (Thread «App kleiner und schlanker machen»)

## Was ist neu
- Jede neue Backup-Datei (Download, Teilen, Auto-Backup-Ordner) wird ohne Einrückungen geschrieben: statt 147 MB sind es für dieselben Daten etwa 44 MB. Im Auto-Backup-Ordner heisst das bei 14 Tagesdateien etwa 0,6 statt 2 GB.
- Dateien von früher lassen sich weiter laden (es ist derselbe JSON-Text), auch gesperrte.

## Was fällt weg oder rutscht tiefer
- nichts (die Datei ist für Menschen etwas schwerer zu lesen, weil sie eine einzige Zeile ist)

## Selbst entschieden
- Selbsterklärend, nichts überladen, nichts schlechter: Es ändert sich keine Seite, nur der Inhalt der Datei.
- Nicht gepackt (`.json.gz`), weil Noah «a» gewählt hat.
- Keine neue Funktion im Katalog; die Zeile «Daten und Backup» in `docs/app-stand.md` sagt jetzt, dass die Datei kompakt ist.

## Entscheide (eigene Datei `docs/decisions/backup-kompakt.md`)
- 19.12.2026: Backup-Datei ohne Einrückungen (Noah «1a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts geändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ich › Daten und Backup: Backup speichern; die Datei ist etwa einen Drittel so gross wie eine von früher.
2. Dieselbe Datei mit «Backup laden» wählen: die Vorschau zeigt dieselben Zahlen wie vorher.
3. Eine alte Backup-Datei (mit Einrückungen) laden: geht wie vorher.
