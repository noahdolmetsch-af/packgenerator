# Eine Nachtfahrt behält ihr Licht (Reparatur zu Paket 2)

30.12.2026 · Reparatur: Paket 2 (PR 2796) machte `tests/e2e/nachtfahrt.spec.js` rot.

## Was ist neu
- Die Grenze von 16 Stunden pro Tag beim Licht und beim Hinweis «Gib der Tour mehr Tage» gilt nur noch bei Touren mit mehreren Tagen. Eine einzelne Nachtfahrt in einem Stück (zum Beispiel 20 Stunden ab 17:00) zeigt wieder Dunkelstunden und Akkudauer der Lichter.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Der Test blieb unverändert; die Regel wurde enger gefasst (`stageCount(trip) > 1`, `days > 1`).
- Keine neue Funktion; `docs/app-stand.md` bleibt.

## Entscheide
- 30.12.2026: Eine Nachtfahrt ohne Pause ist ein Plan, ein 21-Stunden-Tag in einer mehrtägigen Tour nicht (ergänzt `docs/decisions/rennen-klicktest-2.md`).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung.

## Prüfschritte (nach dem Merge)
1. Tour von einem Tag mit 20 Fahrstunden ab dem Abend öffnen: Dunkelstunden und Lichter stehen da.
