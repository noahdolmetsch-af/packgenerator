# Saubere Titel auch bei alten Notizen

Auftrag: Noah «ja» (02.01.2027) zur Frage, ob der Rest «#velo» im Titel aufgeräumt werden soll; Thread «Notizen-Seite mit impeccable testen». Entscheid: `docs/decisions/notizen-titel-sauber.md`.

## Was ist neu
- In der Liste der Notizen (und überall, wo `noteTitle` den Namen zeigt) hat auch ein früher gespeicherter Titel kein Listenzeichen («-.») und kein #Stichwort mehr.
- Das Titelfeld im Notizfenster zeigt weiter genau, was getippt wurde.

## Was fällt weg oder rutscht tiefer
- Ein selbst getippter Titel mit einem #Wort (zum Beispiel «#mein Titel») zeigt in der Liste nur «Titel».

## Selbst entschieden
- Selbstprüfung (Regel 1): keine neue Fläche, nichts über dem Inhalt; die Liste wird ruhiger; nichts wird schlechter.
- Gespeicherte Daten bleiben unverändert, nur die Anzeige wird bereinigt (kein Datenumbau, darum kein Risiko für das Backup).
- Ein Titel, der nur aus einem #Wort besteht, behält das Wort (ohne «#»).

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-titel-sauber.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen: eine ältere Notiz mit «-.» oder «#…» im Titel zeigt den Namen sauber.
2. Die Notiz öffnen: das Titelfeld zeigt den getippten Text.
