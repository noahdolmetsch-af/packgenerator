# Die Kette stösst sich selbst an, kein Neu-Aktualisieren vor jedem Merge

PR (Nummer steht im PR) · 08.12.2026 · Auftrag: Noah «b» 08.12.2026 07:45 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 4: Bleibt der Build-Lauf auf `main` nach einem Merge aus, startet die Kette ihn nach 10 Minuten selbst; der Wächter meldet eine Stunde ohne Merge bei bereitliegenden grünen PRs mit `ok`.
- `docs/regeln.md` Block 4: PRs werden nicht vor jedem Merge neu aktualisiert (der Zusatz fällt weg, Wortlaut im Archiv).
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- Die Pflicht, jeden PR vor dem Merge auf das neueste `main` zu bringen und neu zu prüfen.

## Selbst entschieden
- Siehe `docs/decisions/kette-selbst-anstossen.md`: Der Aufbau liegt beim Bündler und beim Test-Thread. Selbsterklärend-Prüfung: keine Seite der App geändert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 08.12.2026: Die Kette stösst sich selbst an, kein Neu-Aktualisieren vor jedem Merge, siehe `docs/decisions/kette-selbst-anstossen.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert
