# Indoor-Fahrten zählen

PR (Nummer nach dem Öffnen eintragen) · 30.11.2026 · Auftrag: Noah «1b 2a 3a» (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Indoor-km zählen:** Fahrten auf der Rolle, in Zwift oder mit dem Kickr (ohne Velo) zählen in allen Velo-km: Diese Woche, Monat, Jahr, Meilensteine, «Frag deine Daten». Das Fahrtenbuch und der Verschleiss der Velos bleiben unberührt. Die Höhenmeter einer Indoor-Fahrt (virtuelle Berge in Zwift) zählen nicht, und beim «Fussabdruck» (Velo statt Auto) zählen nur die km draussen.
- **Spinning der Uhr von selbst:** «Spinning» und «Indoor-Velo» der Fitbit-Uhr haken «Indoor-Velo» von selbst ab (Minuten der Uhr). Die Regel gilt ab jetzt für die letzten 7 Tage (ältere Uhr-Trainings fragen weiter mit «Zählen?»). Sobald sie etwas gezählt hat, steht sie unter «Automatisch gezählt», mit «Nicht mehr automatisch zählen» stellst du sie ab.
- **Strava gewinnt:** Kommt die Fahrt von Strava nach der Uhr, ersetzt ihr Haken den der Uhr (ein Haken, bessere Minuten und km, das Gefühl bleibt).

## Was fällt weg oder rutscht tiefer
- Indoor-Fahrten ohne Velo standen bisher ausserhalb der Velo-km: dieser Ausschluss entfällt. Sonst nichts.

## Selbst entschieden
- Keine neue Funktion mit eigener Seite: Fertig-Regel nur über `docs/app-stand.md` (Zeilen «Meine Aktivitäten» und «Wochenrückblick») und die Neuigkeiten.
- Die Start-Regel für Spinning ist eine Voreinstellung, die der gespeicherten Einstellung `fitbit.auto` vorausgeht; «beenden» schreibt «-» für diese Art, damit sie nicht zurückkommt. Alte Fahrten, die schon einen Strava-Haken haben, werden nicht rückwirkend ersetzt.

## Entscheide (eigene Datei `docs/decisions/indoor-km.md`)
- 30.11.2026: 1b, 2a, 3a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Auswerten › Woche: die Velo-km der Woche enthalten die Fahrten auf der Rolle.
2. Aktiv › Meine Aktivitäten: die Zeile «Automatisch gezählt» nennt «Spinning» mit «Indoor-Velo» und dem Knopf zum Abstellen.
