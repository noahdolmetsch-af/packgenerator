# Laufband der Uhr zählt für Rennen indoor

PR #(folgt) · 14.12.2026 · Auftrag: Noah «Automatisch erkennen von indoor rennen funktioniert nicht» (14.12.2026), Thread «App reagiert auf jeden Haken»

## Was ist neu
- Ein Training, das die Fitbit-Uhr als «Laufband, Joggen» aufzeichnet, hakt jetzt von selbst die eigene Sportart «Rennen indoor» ab (oder «Laufband», «Laufen indoor»), nicht mehr «Laufen». Hat jemand keine solche Sportart, bleibt es bei «Laufen».
- Geprüft gegen Noahs Backup (nur lesen): Laufband → Rennen indoor (9 Einheiten), Laufen draussen → Laufen, Spinning und Radfahren ohne Strecke → Indoor-Velo, unverändert.

## Was fällt weg oder rutscht tiefer
- nichts. Schon abgehakte Einheiten bleiben, wie sie sind.

## Selbst entschieden
- Nur die Uhr (Fitbit) ist angepasst; Strava-Läufe auf dem Laufband (Trainer-Kennzeichen) folgen nur, wenn Noah es will.
- Prüfregel: Die Seite erklärt sich selbst, nichts ist überladen, nichts ist schlechter geworden.

## Entscheide (eigene Datei `docs/decisions/laufband-rennen-indoor.md`)
- 14.12.2026: Laufband der Uhr → «Rennen indoor».

## Stand im Plan (roadmap.md / vorhaben.md)
- keine Änderung

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Nach einem Laufband-Training mit der Uhr: Heute hakt «Rennen indoor» ab (nicht «Laufen»).
2. Ein Lauf draussen hakt «Laufen» ab, Spinning «Indoor-Velo».
