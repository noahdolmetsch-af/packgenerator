# Notizen schneller wiederfinden

Auftrag: Noah «Welche Ideen: alle drei» (01.01.2027), Thread «Notizen-Seite mit impeccable testen», Paket 3 von 4 (Idee C). Entscheid: `docs/decisions/notizen-finden.md`.

## Was ist neu
- Die Chips in Notizen wirken zusammen: Thema, «Enthält» (Checkliste, Link, Foto, Datei, Ort) und neu «Diese Woche» / «Dieser Monat».
- Jede Zahl auf einem Chip ist das, was mit diesem Chip übrig bleibt.
- «Diese Suche merken»: die Einstellung bleibt als Chip unter einem Namen; das ⋯ benennt um oder löscht (mit Rückgängig).
- Neue Funktion `f.notefind` im Handbuch.

## Was fällt weg oder rutscht tiefer
- Ein Chip unter «Enthält» ersetzt nicht mehr das gewählte Thema, sondern kommt dazu.

## Selbst entschieden
- Selbstprüfung (Regel 1): die Chips stehen schon dort, nur zwei Zeit-Chips kommen dazu; die Zeile «gemerkte Suchen» erscheint erst bei gesetztem Filter oder gemerkter Suche, nichts über dem Inhalt; nichts wird schlechter.
- Die Zeit zählt nach dem Tag der letzten Änderung.
- Dasselbe Teil wie bei den Tourenvorschlägen, damit Umbenennen und Löschen überall gleich sind.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- `docs/decisions/notizen-finden.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- nichts

## Prüfschritte (nach dem Merge)
1. Notizen: Thema, «Foto» und «Dieser Monat» zusammen tippen; die Zahlen stimmen mit der Liste.
2. «Diese Suche merken» → Name → Chip; anderes Chip wählen, dann den gemerkten Chip: gleiche Einstellung.
3. ⋯ des Chips: Umbenennen, Löschen, Rückgängig.
