# Puls-Test stabil gegen langsames Netz

PR #2652 · 22.12.2026 · Auftrag: Noah «1b 2c 3a 4a 5a» (Thread «Meditations-Puls speichern und auswerten»), Folge zu Schritt 4 (PR 2645)

## Was ist neu
- Nur ein Test, keine Änderung in der App: Der Test «one session without a kept pulse …» in `tests/e2e/meditation-puls.spec.js` zählte beim Live-Test gegen die echte Seite gelegentlich zwei Abfragen an die Uhr statt einer. Ursache war der Ablauf des Tests (Seite öffnen und sofort neu laden, während die erste Abfrage noch unterwegs war), nicht die App. Der Test lädt jetzt zuerst die Daten und geht dann zur Sitzungsseite.
- Die Wackelliste hat dazu eine Zeile mit Stand «stabil».

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Kein sichtbarer Teil, daher entfällt die Prüfung «erklärt sich selbst».
- Der Test wird nicht lockert, die Erwartung «genau eine Abfrage, danach gespeichert» bleibt gleich.

## Entscheide (eigene Datei `docs/decisions/puls-test-stabil.md`)
- 22.12.2026: Wackler am selben Tag stabilisiert (Regel 7).

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert.

## Prüfschritte (nach dem Merge)
1. Der Test «one session without a kept pulse …» ist im nächsten Nachtlauf grün.
