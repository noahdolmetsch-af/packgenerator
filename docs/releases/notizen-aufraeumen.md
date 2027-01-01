# Notizen aufräumen

Auftrag: Noah «Welche Ideen: alle drei» (01.01.2027), Thread «Notizen-Seite mit impeccable testen», Paket 2 von 4 (Idee B). Entscheid: `docs/decisions/notizen-aufraeumen.md`.

## Was ist neu
- Notizen › Mehr › «Notizen aufräumen» (ab drei Notizen ohne Thema): jede Notiz mit vorgeschlagenem Thema und dem Grund.
- Thema pro Notiz änderbar oder «So lassen»; «Übernehmen» schreibt, «Rückgängig» stellt alles wieder her.
- Neue Funktion `f.notecleanup` im Handbuch, Absprung über die Zeile unter «Mehr» und den Link `#/notes?cleanup=1`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbstprüfung (Regel 1): die Zeile steht unter «Mehr», nichts über dem Inhalt; die App erklärt den Vorschlag in einem Satz je Notiz; nichts wird schlechter.
- Nur Notizen ohne Thema oder mit «Allgemein» werden angeboten; `editedAt` bleibt.
- Die Zeile erscheint erst ab drei Notizen (`MIN_CLEANUP`), damit zwei lose Notizen keine Aufgabe werden.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-aufraeumen.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen › Mehr › «Notizen aufräumen»: Liste mit Vorschlägen und Gründen.
2. Ein Thema ändern, «Übernehmen»: die Notizen wandern; «Rückgängig» bringt sie zurück.
