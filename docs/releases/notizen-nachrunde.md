# Notizen: aufräumen, wiederfinden, fürs nächste Mal

Auftrag: Noah «Welche Ideen: alle drei» (01.01.2027), Thread «Notizen-Seite mit impeccable testen», Pakete 2 bis 4 der Nachrunde (Ideen B, C, A); ein PR, weil Noah das Bündeln mit «a» gewählt hat (01.01.2027 17:16 Zürich). Entscheid: `docs/decisions/notizen-nachrunde.md`.

## Was ist neu
- **Notizen aufräumen** (`f.notecleanup`): Notizen › Mehr › «Notizen aufräumen» (ab drei Notizen ohne Thema): jede Notiz mit vorgeschlagenem Thema und dem Grund; Thema pro Notiz änderbar oder «So lassen»; «Übernehmen» schreibt, «Rückgängig» stellt alles wieder her.
- **Notizen wiederfinden** (`f.notefind`): die Chips wirken zusammen (Thema, «Enthält», neu «Diese Woche» / «Dieser Monat»); jede Zahl ist das, was mit diesem Chip übrig bleibt; «Diese Suche merken» behält die Einstellung als Chip unter einem Namen (⋯ benennt um oder löscht, mit Rückgängig).
- **Fürs nächste Mal** (`f.notenext`): im Notizfenster «Für nächstes Mal merken» und «Gilt für» (Velo oder Tour); beim Packen einer ähnlichen Tour und in der Pflege des Velos eine ruhige Karte mit den gemerkten Notizen; «Vorerst erledigt» nimmt eine weg (mit Rückgängig).

## Was fällt weg oder rutscht tiefer
- Ein Chip unter «Enthält» ersetzt nicht mehr das gewählte Thema, sondern kommt dazu.

## Selbst entschieden
- Selbstprüfung (Regel 1): die Aufräum-Zeile steht unter «Mehr», die Chips stehen schon dort (nur zwei Zeit-Chips kommen dazu), die Karte «Fürs nächste Mal» erscheint nur bei passender Notiz; nichts über dem Inhalt; nichts wird schlechter.
- Drei Pakete in einem PR, weil zwei Dateien-Listen (Funktionen, Handbuch, App-Stand) dieselben Stellen berühren und jeder Prüflauf 25 bis 30 Minuten braucht; ein Bündel braucht nur eine News-Datei.
- Nur Notizen ohne Thema oder mit «Allgemein» werden zum Aufräumen angeboten; `editedAt` bleibt. Die Zeit zählt nach dem Tag der letzten Änderung. «Ähnlich» heisst gleiche Art Tour.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-nachrunde.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen › Mehr › «Notizen aufräumen»: Liste mit Vorschlägen; ein Thema ändern, «Übernehmen»; «Rückgängig» bringt die Notizen zurück.
2. Notizen: Thema, «Foto» und «Dieser Monat» zusammen tippen; «Diese Suche merken» → Name → Chip; ⋯ des Chips: Umbenennen, Löschen, Rückgängig.
3. Notiz öffnen, «Für nächstes Mal merken», ein Velo wählen; Pflege dieses Velos: Karte «Fürs nächste Mal»; «Vorerst erledigt», «Rückgängig».
