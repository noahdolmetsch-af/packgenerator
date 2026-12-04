# Dauer-Ja für reine Test-Fixes, Blockierendes sofort melden

PR (Nummer steht im PR) · 03.12.2026 · Auftrag: Noah 03.12.2026 21:37 (Thread «Regeln und Anweisungen auf neuen Stand bringen»)

## Was ist neu
- `docs/regeln.md` Block 5 und `CLAUDE.md`: Reine Test-Fixes ohne sichtbare Änderung gehen bei Grün ohne Karte online (Dauer-Ja).
- `docs/regeln.md` Block 2 und `CLAUDE.md`: Jede Karte oder Frage, die etwas blockiert, wird Noah sofort mit Benachrichtigung gemeldet, auch wenn er weg ist.
- Nichts Sichtbares geändert, nur Regeln.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Frage hinter Noahs «b» kenne ich nur aus der Zusammenfassung des Koordinators.
- Ein Fix, der auch Code oder Daten ändert, ist für mich kein «reiner Test-Fix»; die Regel sagt das ausdrücklich.
- Als Beispiele für «blockiert» habe ich die Daten-Ausnahme, Schliessen, Force-Push und einen gestoppten PR genannt.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- 03.12.2026: Dauer-Ja für Test-Fixes, Blockierendes sofort melden – siehe `docs/decisions/testfixes-ja-sofort-melden.md`

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nichts zu prüfen in der App. Auf GitHub `docs/regeln.md` öffnen: Block 5 hat «Dauer-Ja für reine Test-Fixes», Block 2 «Blockierendes sofort mit Benachrichtigung».
