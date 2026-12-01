# Der Nachtlauf geht nicht mehr verloren

PR #1970 · 01.12.2026 · Auftrag: Noah «sorge dafür, dass er morgen sicher läuft»

## Was ist neu
- Nichts Sichtbares geändert, nur der Ablauf der Nachtprüfung (`.github/workflows/volle-pruefung.yml`). GitHub hat den Start von 21:17 UTC am 30.11. erst um 09:56 UTC am 1.12. gestartet (12,6 Stunden zu spät; vorher kamen die Starts 5 bis 6 Stunden zu spät), das Ergebnis kam erst am Mittag. Nun gibt es zwei Sicherheits-Starts am Morgen (04:47 und 06:47 UTC).
- Ein neuer Wächter-Schritt `guard` lässt einen zeitgeplanten Start nur durch, wenn in den letzten 10 Stunden kein anderer Lauf begonnen hat (ein abgebrochener zählt nicht). So läuft die Nacht nie doppelt. Ein Start von Hand («Run workflow») geht immer durch. Ist ein Start nicht nötig, werden alle Jobs übersprungen und es gibt weder Bericht noch Meldung.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Zwei Sicherheits-Starts statt einem, weil GitHub nachts in der Last auch den ersten auslassen kann; um 08:00 läuft die Runde, 06:47 UTC ist 07:47 in Zürich im Winter.
- Zehn Stunden Sperre: ein Lauf, der bis 03:40 UTC zu spät kam, zählt noch für den Start um 04:47.
- Keine Entscheidungsdatei: keine neue Regel.
- «Schwerer» PR (Datei im Ordner `.github/`): vor dem Merge das Label `voll`.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung.
