# Konflikte mischt der Bündler selbst ein

PR (Nummer steht im PR) · 10.12.2026 · Auftrag: Noah «3a» 10.12.2026 03:18 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 4: Bei einem Konflikt mischt der Bündler `main` selbst in den PR-Branch, statt auf den Thread zu warten (Noah «3a»).
- `docs/regeln.md` Block 3: Ausnahme in der Klammer bei «Pushen erst mit Noahs angehängter Nachricht».
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- Das Warten auf den Besitzer-Thread bei einem Konflikt.

## Selbst entschieden
- Siehe `docs/decisions/konflikt-buendler-mischt.md`: Merge statt Rebase, kein Force-Push, ein Satz an den Thread danach. Selbsterklärend-Prüfung: keine Seite der App geändert.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 10.12.2026: Konflikte mischt der Bündler selbst ein, siehe `docs/decisions/konflikt-buendler-mischt.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert
