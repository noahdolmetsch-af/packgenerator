# Test: Analyse-Kalender mit den neuen Zeitraum-Namen

PR #(offen) · 14.12.2026 · Auftrag: Reparatur mit Vorrang (main rot seit PR 2381, Thread «Bereich Auswerten verbessern»)

## Was ist neu
- `tests/e2e/analyse-kalender.spec.js` klickt auf `#/auswerten/analyse` die Schalter «4 Wochen» und «3 Monate» (vorher «30 Tage» und «90 Tage»). PR 2381 hat die Zeitraum-Schalter durch die eine Reihe mit gleichen Namen ersetzt (Noah «5a» 13.12.2026); dieser Test war nicht mitgezogen und machte main am Handy rot.
- Die Prüfung bleibt gleich streng: gleich grosse Felder (mind. 22×24 px), Felder füllen die Karte, Wochentage auf ihren Zeilen, Legende, kein seitliches Scrollen, ganze Zahlen auf der Achse.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Namen kommen aus den deutschen Texten (`T('4 weeks|spanne')`), damit der Test einer Umbenennung folgt. Keine App-Änderung, darum keine «Was ist neu»-Datei.

## Entscheide (eigene Datei `docs/decisions/<name>.md`)
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nachtlauf bzw. nächste Handy-Prüfung: `analyse-kalender.spec.js` ist grün.
