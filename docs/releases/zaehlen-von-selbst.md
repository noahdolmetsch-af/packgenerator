# Die Uhr zählt von selbst

PR (Nummer folgt) · 30.11.2026 · Auftrag: Noah «braucht es das noch? …» und «1a 2a 3b 4a 5a» (Thread «Abhaken auf einen Blick verbessern»)

## Was ist neu
- **Eindeutige Uhr-Trainings zählen von selbst** (Tennis, Laufen, Laufband, Velo draussen, Spinning, «Sport» und «Aerobic Workout» als Gym), ab 7 Tage vor dem ersten Lauf, mit dem Vermerk «automatisch gezählt». Jeder Haken lässt sich zurücknehmen und kommt nicht wieder.
- **Die Karte «Zählen?» zeigt nur noch Zweifelsfälle** (unter 10 oder über 180 Minuten). Eine Zeile klappt auf und zeigt Start und Ende, Puls, Kalorien, Schritte oder km und was an dem Tag sonst zählt; «Zählen», «Nicht zählen» oder «Anderer Sport».
- **Tage von früher mit einem Knopf:** «n Trainings zählen» oder «Nicht zählen»; je Sportart bleibt «Alle zählen».
- **Heute:** die ruhige Zeile spricht nur noch von Trainings zum Prüfen, und ohne etwas zu prüfen gibt es weder Zeile noch Karte.
- «Automatisch gezählt» nennt die Arten, die von selbst zählen; «Nicht mehr automatisch zählen» stellt eine Art ab.

## Was fällt weg oder rutscht tiefer
- Der Knopf «Immer so zählen» entfällt (es ist jetzt der Normalfall).
- Die Hinweis-Zeile auf Heute («… noch nicht zählen») heisst jetzt «… zum Prüfen» und zählt nur, was wirklich zu prüfen ist.

## Selbst entschieden
- Der Startzeitpunkt `fitbit.autoFrom` ist eine neue Einstellung (Backup, Sync wie die anderen, kein Schema-Wechsel); ein Haken von selbst trägt zusätzlich `fbKey`.
- Eine gespeicherte Regel gilt weiter in jedem Alter; eine Regel auf eine pausierte Aktivität lässt fragen.
- Bilder zeigen Noahs Daten und bleiben privat im Thread; öffentlich gibt es keine.

## Entscheide (eigene Datei `docs/decisions/zaehlen-von-selbst.md`)
- 30.11.2026: 1a, 2a, 3b, 4a, 5a.

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Aktiv öffnen: die eindeutigen Trainings der letzten Tage sind abgehakt, die Karte zeigt nur Prüfen und Älteres.
2. Eine Zeile unter «Trainings zum Prüfen» antippen und «Zählen», dann «Rückgängig» drücken.
