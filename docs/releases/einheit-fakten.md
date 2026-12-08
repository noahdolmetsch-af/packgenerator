# Fakten der Einheit

Auftrag: Noah 08.12.2026 («Daten 1a 2a 3a 4a 5b», Frage «welche zusätzlichen Daten sollen wir anzeigen?»). Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Unter den Zahlen einer Einheit stehen bis zu vier ruhige Zeilen, jede nur wenn sie etwas sagt (`src/lib/training/act/Fakten.svelte`, Rechnung `src/lib/flow/einheitfakten.js`): **Pulsanstieg** gegen Ende (nur Fahrten ab einer Stunde mit brauchbarem Puls, ab 3 %, bei Leistung nur wenn beide Hälften etwa gleich hart waren), **Erholung** nach dem Ende auch bei einer Strava-Fahrt (der Puls der Uhr derselben Einheit, die weitergemessen hat), **Nacht davor** (Schlaf, HRV, Ruhepuls) und **Kardio-Fitness** mit dem Wert von vor vier Wochen.
- Nichts Neues wird gespeichert oder geholt; die Werte liegen schon (Tageswerte der Uhr, Hälften der Fahrt, Kurve der Uhr).

## Was fällt weg oder rutscht tiefer
- Nichts.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: höchstens vier kleine Zeilen in einer Liste unter den Kacheln, ohne Wertung; ohne Daten fehlt sie ganz.
- «5b» (Cardio-Belastung der Uhr und mehr Garmin-Werte): nur lesend geprüft, `api/` bleibt unverändert; das Ergebnis steht in der Antwort an Noah.

## Entscheide
- `docs/decisions/einheit-fakten.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert. Es folgen: Erholungstrend in Auswerten und der ruhige Hinweis «Mit Brustgurt?».

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Eine lange Fahrt mit Leistungsmesser öffnen: eine Zeile «Pulsanstieg …» unter den Kacheln.
2. Ein Training der Uhr öffnen: «Nacht davor» und «Kardio-Fitness».
