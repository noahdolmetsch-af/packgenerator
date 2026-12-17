# Doppel-Prüfung rechnet in Zürcher Zeit

PR #<Nummer> · 17.12.2026 · Reparatur aus dem Thread «Doppelte Einträge in Aktivitäten entfernen» (Hinweis aus dem täglichen 4:40-Test)

## Was ist neu
- `scripts/doppel-pruefung.mjs` setzt die Zeitzone auf Europe/Zurich. Der tägliche Test läuft in UTC und meldete dadurch eine Doppelte in der Liste (ein von Hand gesetzter Haken am 14.10.2026 um 20:45 neben einer langen Strava-Fahrt), die in der App keine ist, und einen Uhr-Haken zu viel.

## Was fällt weg oder rutscht tiefer
- nichts (kein App-Code)

## Selbst entschieden
- Keine «Was ist neu»-Datei: nur ein Prüfskript.
- Geprüft mit dem Backup vom 16.12.: in Zürich, UTC und New York dasselbe Ergebnis (0 in der Liste, 6 Strava-Doppel, 5 Uhr-Haken). Eine Kopie des Backups durch das Aufräumen: 6 Fahrten zusammengefasst und 5 Uhr-Haken entfernt, Kilometersumme unverändert, zweiter Lauf ändert nichts. Das Backup stammt von vor dem Merge von PR 2423, deshalb stand das Aufräumen noch aus.

## Entscheide
- keine neuen

## Stand im Plan (roadmap.md / vorhaben.md)
- unverändert

## Prüfschritte (nach dem Merge)
1. Der nächste 4:40-Test meldet für ein neues Backup 0 in der Liste, ohne dass die Zeitzone des Rechners eine Rolle spielt.
