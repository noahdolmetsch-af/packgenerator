# Erholung als Wochenwert

Auftrag: Noah 08.12.2026 («1a 2a 3a 4a», Schritt D). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Auswerten › Woche: Karte «Erholung nach einer Minute» mit dem mittleren Abfall des Pulses in der ersten Minute nach dem Ende, diese Woche und in den 4 Wochen davor, mit Zahl der Trainings (`src/lib/flow/WeekMore.svelte`, Rechnung `src/lib/flow/erholung.js`).
- Nichts Neues wird geholt: die Werte kommen aus den Pulskurven der Uhr, die die App beim Öffnen eines Trainings behält.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine kleine Karte unter den Zonen, ohne Wertung; ohne Daten fehlt sie.
- Nur Kurven mit Zeit nach dem Ende zählen; ältere behaltene Kurven ohne diese Zeit werden nicht neu geholt (kein Aufruf im Hintergrund).

## Entscheide
- `docs/decisions/erholung-woche.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgt der ruhige Hinweis «Mit Brustgurt?».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Ein Training der Uhr öffnen (Training › Aktivitäten), dann Auswerten › Woche.
2. Die Karte «Erholung nach einer Minute» nennt die Schläge, diese Woche und die 4 Wochen davor.
