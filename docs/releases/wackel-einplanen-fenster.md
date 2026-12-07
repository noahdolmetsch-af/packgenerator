# Wackler: Fenster «in die Woche legen» wurde mitten im Einblenden gemessen

Auftrag: Hinweis des Bündlers 07.12.2026 (PR 2185, erster Lauf rot, zweiter grün; nicht von 2185). Nichts Sichtbares geändert, nur Tests.

## Was ist neu
- `tests/e2e/einplanen-heute.spec.js` und `tests/e2e/einplanen-vorschlaege.spec.js` warten vor dem Messen des Fensters (`PlanSheet`, gleitet von unten ein), bis seine Animationen fertig sind (`getAnimations().finished`, wie `analyse-diagramm.spec.js`). Vorher las `boundingBox()` die Unterkante schon mitten im Gleiten (1373 statt höchstens 844 px).
- `docs/wackelliste.md`: neue Zeile mit Ursache und Fix.

## Was fällt weg oder rutscht tiefer
- Nichts. Der Test misst dasselbe wie vorher, nur erst im Stillstand; er wurde nicht gelockert.

## Selbst entschieden
- Beide Dateien bekommen die Zeile, weil `einplanen-vorschlaege.spec.js:94` dieselbe Messung hat (noch nie rot gesehen, aber derselbe Fehler).
- Geprüft: beide Dateien auf Handy und Computer grün (7 von 7, 1 bewusst übersprungen).
