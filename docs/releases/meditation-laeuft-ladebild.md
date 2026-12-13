# Kein hängendes graues Bild, laufende Sitzung sagt es

Auftrag: Noah 13.12.2026, Thread «Meditation mit YouTube-Playlist ausbauen» (Reparatur).

## Was ist neu
- Bleibt das graue Startbild nach dem Zurückkommen aus einer anderen App stehen, lädt die App nach 10 Sekunden im Blick einmal neu, dann frisch, dann nicht mehr (`index.html`, Test `tests/boot-watch.test.js`).
- Meditation: bei laufender Sitzung steht oben «läuft gerade» und unter dem Knopf «läuft seit 06:56» statt «heute noch offen» und «gestern 08:53» (`Meditation.svelte`, Test `tests/e2e/meditation-laeuft.spec.js`).

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Die Ursache liess sich ohne das Handy nicht nachstellen; der Wächter fängt jede Ursache ab, bei der das Startbild stehen bleibt. Die laufende Sitzung blieb nach dem Neuladen erhalten, daran war nichts zu reparieren.
- Selbsterklärend: nichts Neues auf der Seite, nur zwei bestehende Zeilen sagen die Wahrheit.

## Entscheide
- 13.12.2026: siehe `docs/decisions/meditation-laeuft-ladebild.md`.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Meditation › Sitzung starten, Fenster mit dem kleinen Pfeil schliessen: «läuft gerade» und «läuft seit …».
2. In eine andere App wechseln, nach einigen Minuten zurückkommen: kein graues Bild, die Zeit stimmt.
