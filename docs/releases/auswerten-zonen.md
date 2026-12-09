# Wochenkarte Pulszonen

Auftrag: Noah 08.12.2026 («Locker · Tempo · Hart überall», «Zone 2 besonders»). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Auswerten › Woche, Karte «Zeit in Pulszonen»: die Prozent kommen aus der gemeinsamen Stelle `src/lib/flow/pulszahlen.js` und ergeben immer 100; Zone 2 ist hervorgehoben; unter den Zonen stehen «Locker (Z1–Z2) · Tempo (Z3) · Hart (Z4–Z5)» und «Z2 … Min (… %)».
- Die Wochenzahl «Z1–Z2 … %» (Wochenrückblick, Training › Woche) liest denselben Teil «Locker»; kein eigener Rundungsweg mehr.

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: eine Zeile mehr in einer bestehenden Karte, sonst gleich; ohne Pulsdaten bleibt die Karte weg.
- Die Woche zählt weiter nur Fahrten mit Strava-Puls (der Puls der Uhr kommt später dazu, wenn die Kurven auf dem Gerät liegen).

## Entscheide
- `docs/decisions/auswerten-zonen.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgen: Erholungstrend und der ruhige Hinweis «Mit Brustgurt?».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche öffnen: Karte «Zeit in Pulszonen» mit Z2 fett und den zwei Zeilen darunter.
2. Die drei Prozent «Locker · Tempo · Hart» ergeben 100.
