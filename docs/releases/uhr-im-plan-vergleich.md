# Deine Uhr zählt im Plan-Vergleich

PR · 29.11.2026 · Auftrag: Noah «a» und «aaa» (Thread «Wie war's? nach Fitbit-Aktivität reparieren»)

## Was ist neu
- «Plan erfüllt?» (Training › Analysen, Auswerten) und die Prüfung der verpassten Einheiten (Training › Pläne) zählen auch Trainings, die nur die Fitbit-Uhr aufgezeichnet hat. Die Zeile zeigt Zeit und «von der Uhr» statt «nicht gemacht»; die Antwort leicht/gut/hart steht für die Zone, wenn der Puls fehlt.
- Neue reine Funktion `watchActs`/`withWatch` (`src/lib/flow/uhreinheiten.js`), Lesen der Uhr-Tage `src/lib/flow/uhrquelle.js`.

## Was fällt weg oder rutscht tiefer
- nichts

## Selbst entschieden
- Eine Einheit der Uhr passt auf eine geplante Einheit derselben Art (Velo, Laufen); «Sport» und «Aerobic Workout» der Uhr zählen als «andere» und passen nur auf geplante Einheiten der Art «andere» (wie bei Strava).
- Der Satz unter dem Vergleich sagt jetzt «auch eine, die nur deine Uhr aufgezeichnet hat».
- Keine eigene Funktion in `features.js`: ein Teil der bestehenden Karte «Plan erfüllt?».
- Zur Prüfung der Pläne (`TrainingPlans.svelte`) liest die Seite die letzten zwei Wochen der Uhr-Tage; «Plan erfüllt?» die letzten sechs.

## Entscheide (eigene Datei `docs/decisions/uhr-im-plan-vergleich.md`)
- 29.11.2026: siehe dort.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Training › Analysen › «Plan erfüllt?»: eine geplante Einheit an einem Tag, an dem nur deine Uhr trainiert hat, zeigt die Zeit und «von der Uhr».
2. Eine Fahrt, die dein Garmin über Strava hat, zählt einmal, ohne «von der Uhr».
