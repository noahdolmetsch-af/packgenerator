# Zahl der gefahrenen Touren als Link, «Ohne Datum planen»

PR (offen) · 27.12.2026 · Auftrag: Noah («Link zu allen 19 gefahrenen Touren mit der Option nicht gefahren oder ohne Datum zu planen», Entscheid «a», Thread «Karte «Datum vorbei» am Handy reparieren»)

## Was ist neu
- Auf Touren ist «19 Touren gefahren in 12 Monaten» ein Link: er zeigt alle diese Touren, ohne Filter.
- In der Liste hat jede gefahrene Tour im Menü ⋯ neu «Ohne Datum planen»: die Tour steht wieder unter «Geplant», ohne Starttag, Packliste und Rückblick bleiben. Rückgängig holt alles zurück.
- «Nicht gemacht» steht im selben Menü (gab es seit 23.12.).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Selbsterklärend: die Zahl hat einen Pfeil ›, das Menü ⋯ ist das gewohnte; kein neuer Block.
- Link nur im Kopf von Touren (siehe `docs/decisions/gefahrene-touren-link.md`).

## Entscheide (eigene Datei)
- 27.12.2026: `docs/decisions/gefahrene-touren-link.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Touren öffnen, auf «19 Touren gefahren in 12 Monaten ›» tippen: die Liste mit 19 Touren öffnet sich.
2. Bei einer Tour ⋯ › «Ohne Datum planen»: sie steht unter «Geplant», die Zahl sinkt um eins; Rückgängig stellt sie wieder her.
