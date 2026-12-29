# Rucksack-Check: alle Karten gleich breit

PR #<Nummer> · 29.12.2026 · Auftrag: Reparatur aus dem Impeccable-Test «Skitouren» (Noah 29.12.2026 «impeccable test für #/ski und alles was dazugehört», Thread «Skitouren-Bereich mit impeccable testen»; Reparaturen laufen ohne Frage, Regel 3)

## Was ist neu
- Am Handy sind die fünf Gruppenkarten des Rucksack-Checks alle so breit wie die Seite. Vorher schrumpften sie auf ihre längste Zeile (mit Noahs Backup 263 bis 358 px statt überall 358 px), wenn die Teilenamen kurz waren.
- Ursache: `.sk-cols { align-items: start }` galt auch im Handy-Block von `SkiCheck.svelte`, der die Gruppen untereinander stellt; dort steht jetzt `align-items: stretch`.
- Test: `tests/e2e/ski.spec.js` prüft am Handy, dass alle `[data-group]` gleich breit sind.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Seite erklärt sich selbst, nichts überladen, nichts schlechter: nur die Breite ändert sich, kein Text, kein neues Element.
- Fertig-Regel: keine neue Funktion, daher kein neuer Eintrag in `features.js` und keine Zeile in `docs/app-stand.md`.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keiner (Reparatur)

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Am Handy (390 px) `#/ski/check` einer Skitour mit kurzen Teilenamen öffnen und durch die Gruppen blättern: alle Karten gleich breit.
2. Am Computer (1440) steht der Rucksack-Check weiter in drei Spalten.
