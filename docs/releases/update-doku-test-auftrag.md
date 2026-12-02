# Test «Warum» wählt ein Update mit Auftrag von Noah

PR (offen) · 02.12.2026 · Auftrag: Bündler «Reparatur: update-doku.spec.js:15 ist auf main rot» (Thread «Alle Releases mit Testanleitung auflisten»)

Nichts Sichtbares geändert, nur ein Test.

## Was ist neu
- `tests/e2e/update-doku.spec.js` nahm das erste Update mit «Warum» und «Auftrag» und las darin das Wort «Noah». Seit dem Update «Befund des Nachtlaufs …» (der Auftrag steht dort ohne Noah) fand es ein Update, dessen Auftrag nicht von Noah ist, und war rot. Der Test wählt jetzt ein Update, dessen Auftrag «Noah» nennt, und prüft sonst dasselbe wie vorher.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Der Test wird nicht gelockert: er prüft weiter die Überschrift «Das hast du entschieden», den Auftragstext mit «Noah» und den Grund; nur die Auswahl des Updates ist genauer.
- Offen, nicht in diesem PR: Bei Updates, deren Auftrag nicht von Noah kommt (Nachtlauf-Befund), steht unter «Das hast du entschieden» trotzdem der Auftragstext. Ob dort ein anderes Wort besser ist, kommt als Frage an Noah.

## Entscheide (eigene Datei `docs/decisions/update-doku-test-auftrag.md`)
- 02.12.2026: Test-Auswahl über «Noah» im Auftrag statt über das erste Update mit Auftrag.

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung am Plan.
