# Bricht main einen Test, geht die Reparatur vor

PR (Nummer steht im PR) · 22.12.2026 · Auftrag: Noah «a» 22.12.2026 11:34 (Thread «Regeln vereinfachen und kürzen», Rundgang des Koordinators)

## Was ist neu
- `docs/regeln.md` Regel 5: Bricht `main` einen Test, hat die Reparatur sofort Vorrang vor allem anderen.
- `docs/ablauf-technik.md`: Der Bündler startet abgebrochene oder doppelt gestartete Läufe nach spätestens 15 Minuten selbst neu.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Siehe `docs/decisions/main-rot-vorrang.md`. Keine elfte Regel, die Zeile steht in Regel 5. Selbsterklärend-Prüfung: keine Seite der App geändert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 22.12.2026: Reparatur geht vor, Läufe nach 15 Minuten neu, siehe `docs/decisions/main-rot-vorrang.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Regel 5 nennt den Vorrang der Reparatur bei rotem `main`.
