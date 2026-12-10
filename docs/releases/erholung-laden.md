# Erholung der letzten Wochen laden

Auftrag: Noah 09.12.2026 («A»). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Auswerten › Woche, Karte «Erholung nach einer Minute»: nennt, wie viele Trainings der letzten 5 Wochen noch keinen Puls nach dem Ende haben, und hat einen Knopf «Erholung der letzten Wochen laden» (`src/lib/flow/WeekMore.svelte`, Rechnung `src/lib/flow/erholung.js`). Pro Tipp höchstens 12 Trainings, neueste zuerst; die Karte füllt sich danach von selbst.
- Die Karte erscheint jetzt auch ohne behaltene Kurven, wenn es solche Trainings gibt (dann nur mit dem Knopf).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Zeile und ein Textknopf in der bestehenden Karte, nur wenn etwas fehlt.
- Höchstens 12 Aufrufe pro Tipp und Stopp beim ersten Fehler, damit der Server ruhig bleibt; ältere als 35 Tage und Trainings unter 10 Minuten zählen nicht.

## Entscheide
- `docs/decisions/erholung-laden.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen, die Karte «Erholung nach einer Minute» suchen: sie nennt die Zahl der Trainings ohne Puls nach dem Ende.
2. «Erholung der letzten Wochen laden» tippen: nach kurzer Zeit stehen die Schläge dieser Woche und der 4 Wochen davor da.
