# Uhr-Muster

Auftrag: Noah 07.12.2026 (Auswahl 4.2 «Muster lernen»), «1-7 alle umsetzen» am 10.12.2026. Thread «Fitbit-Einheiten mit Puls».

## Was ist neu
- Aktiv › Zählen? › Einzeln ansehen: ein «Sport» oder «Aerobic Workout» der Uhr wird für die Sportart vorgeschlagen, die du bei früheren, ähnlichen Trainings (gleicher Wochentag, Beginn innerhalb von 90 Minuten, ähnliche Dauer) am häufigsten gezählt hast. Die Zeile sagt es leise: «Wie meistens um diese Zeit: 3 von 3 Mal für «Tennis».» (`flow/uhrmuster.js`, `suggestions()` in `flow/fitbittraining.js`, `FitbitZaehlen.svelte`).

## Was fällt weg oder rutscht tiefer
- Nichts. Ohne Muster bleibt es beim Gym wie bisher.

## Selbst entschieden
- Selbsterklärend / nicht überladen / nicht schlechter: nur ein Vorschlag mit einer leisen Zeile; «Zählen», «Andere Sportart», «Nicht zählen» gehen wie vorher, nichts wird von selbst gezählt.
- Gelernt wird nur aus dem, was du selbst für unbenannte Uhr-Trainings entschieden hast (mindestens 2 Treffer, mindestens zwei Drittel für dieselbe Sportart); eindeutige Typen (Laufen, Velo …) brauchen kein Muster.
- Nichts Neues gespeichert, kein `api/`, kein Backup-Format-Wechsel.

## Entscheide
- `docs/decisions/uhr-muster.md`.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv › Zählen? › Einzeln ansehen: ein «Sport»-Training der Uhr zu deiner üblichen Zeit steht unter deiner üblichen Sportart, mit der Zeile «Wie meistens um diese Zeit …».
2. «Zählen» zählt es für diese Sportart; eines ohne Muster steht weiter beim Gym.
