# Hinweis «Mit Brustgurt?»

Auftrag: Noah 08.12.2026 («1a 2a 3a 4a», Schritt E). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Auf der Seite einer Fahrt draussen, die nur die Uhr kennt (keine Strava-Fahrt), steht eine kleine Zeile «Mit Brustgurt? Starte das nächste Mal den Edge.» (`src/pages/flow/TrainingWatch.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Zeile in der Farbe der Hinweise, nur im seltenen Fall; Indoor-Fahrten, Gym und Fahrten mit Strava-Gegenstück zeigen sie nie.

## Entscheide
- `docs/decisions/brustgurt-hinweis.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Damit sind die Puls-Aufträge vom 08.12. gebaut.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine Fahrt öffnen, die nur die Uhr aufgezeichnet hat: die Zeile steht unter den Zahlen.
2. Eine Fahrt öffnen, die auf Strava ist: keine solche Zeile.
