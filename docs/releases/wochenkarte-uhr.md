# Die Wochenkarte und Auswerten zählen die Uhr

PR #<Nummer> · 30.11.2026 · Auftrag: Noah «1a» (Gesamttest-Noten, Fund B «Widersprüchliche Wochenzahl») und «Auswerten ebenfalls» (30.11.2026; Thread «Heute «Diese Woche» gleich zählen»)

## Was ist neu
- Die Karte «Diese Woche» auf Heute (`src/lib/home/WeekTile.svelte`) zählt ein Training, das nur die Uhr (Fitbit) aufgezeichnet hat, als aktiven Tag und nennt es in der Liste unter den Tagen. Vorher stand dort «Noch nichts eingetragen», während der Plan-Vergleich in Training › Woche dasselbe Training als erledigt zählte.
- **Eine Regel:** `watchOthers` (`src/lib/flow/tickfokus.js`) liest die Uhr-Trainings mit derselben Regel wie der Plan-Vergleich (`watchActs` in `src/lib/flow/uhreinheiten.js`): kein einfacher Spaziergang, die Stücke, in die die Uhr ein Training zerlegt, sind eines, nichts, was Strava als dieselbe Einheit hat (Garmin über Strava gewinnt). Was «Zählen?» schon als Haken gemacht hat, zählt als Haken und nicht ein zweites Mal.
- **Auswerten ebenfalls:** Auswerten › Woche, das Sportjahr und der Rückblick je Sportart nehmen die Uhr-Trainings in ihre Einheiten und Stunden. `watchUnits` (`src/lib/flow/uhreinheiten.js`) macht aus derselben Regel Einheiten (Quelle «Fitbit-Uhr», Zeit immer gemessen), `einheiten()` bekommt sie über den neuen Eingang `watch`. Ein Training zählt nicht doppelt: nicht, wenn es schon ein Haken ist (seine Nummer steht im Verlauf), nicht, wenn dieselbe Sportart an dem Tag schon einen Haken hat. Eine Uhr-Art ohne eigene Sportart in der App (zum Beispiel Kitesurfen) ist eine Sportart für sich mit dem Namen der Uhr. Im Rückblick je Sportart steht unter «Woher kommt es?» eine Zeile «Fitbit-Uhr».
- **«Nicht zählen» gilt überall:** Was in «Zählen?» mit «Nicht zählen» weggelegt wurde, bleibt auf Heute, in Auswerten und im Plan-Vergleich draussen (`declinedIds`/`watchInput` in `src/lib/flow/uhrquelle.js`). Vorher hätte der Plan-Vergleich ein weggelegtes Training trotzdem gezählt.
- Wächter: `tests/zahlen-gleich.test.js` (dieselbe Regel, gleiche Tage, nie doppelt), `tests/uhreinheiten.test.js` (Einheiten für Auswerten) und Browser-Tests in `tests/e2e/im-fokus.spec.js` und `tests/e2e/auswerten-woche.spec.js`.

## Was fällt weg oder rutscht tiefer
- nichts.

## Selbst entschieden
- Die Karte auf Heute zählt keine Minuten der Uhr-Trainings, nur den Tag (wie bei Strava ohne Haken).

## Entscheide (eigene Datei `docs/decisions/wochenkarte-uhr.md`)
- 30.11.2026: Die Karte «Diese Woche» zählt Uhr-Trainings nach der Regel des Plan-Vergleichs (Noah «1a»).

## Stand im Plan (roadmap.md / vorhaben.md)
- Keine Änderung. Dient «Klarheit»: dieselbe Woche hat überall dieselbe Zahl.

## Prüfschritte (nach dem Merge auf der echten Seite)
1. Heute, Karte «Diese Woche»: ein Tag, an dem nur die Uhr ein Training aufgezeichnet hat (zum Beispiel Tennis), zählt als aktiver Tag; die Zeile unter dem Titel sagt «1 Tag aktiv» statt «Noch nichts eingetragen».
2. Training › Woche: dasselbe Training steht dort als erledigt.
3. Auswerten › Woche: dasselbe Training steht in den Stunden und in der Liste der Sportarten (Quelle «Fitbit-Uhr»); im Sportjahr und im Rückblick der Sportart ebenso.
4. Ein Spaziergang der Uhr zählt auch jetzt nicht.
