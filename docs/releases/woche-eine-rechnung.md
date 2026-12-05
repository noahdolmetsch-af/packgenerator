# Auswerten › Woche: eine Woche, eine Rechnung

PR (Nummer folgt beim Öffnen) · 05.12.2026 · Auftrag: Noah «1a 2a 3a 4b 5a» auf die impeccable-Prüfung des Wochenrückblicks mit seinen Daten (Paket 1 von 4)

## Was ist neu
- Der Zeitraum «Woche» ist überall die Kalenderwoche Montag bis Sonntag (`rangeOf` in `src/lib/flow/zeitraum.js`), die laufende bis heute. Vorher waren es die letzten 7 Tage, der Wochenrückblick rechnete schon Montag bis Sonntag.
- Eine Regel für zählende Einträge (`moveLog` in `src/lib/weekcalc.js`): ohne Tour-Tage und ohne tägliche Gewohnheiten. Sie gilt für Bericht, Wochenpensum, Wochenrückblick, Wochenstreifen, Sportjahr und Sport-Rückblick.
- Der Vergleich «Zeitraum davor» einer laufenden Woche nimmt dieselben Tage der Woche davor, nicht eine ganze Woche.
- «Blick nach vorn» sagt die übliche Woche aus derselben Rechnung (vorher nur Strava, daher 1:06 h gegen 12:27 h).
- Die Zeile «Dein Tag und deine Woche» sagt «nur die gemessene Zeit», weil sie die Schätzung nie vergleicht.
- Neuer Zahlen-Wächter `tests/zahlen-woche.test.js`: dieselbe Woche gibt in Bericht, Wochenpensum und Wochenrückblick dieselben Stunden, Einheiten und Tage.

## Was fällt weg oder rutscht tiefer
- Nichts. Am Montag hat die laufende Woche nur einen Tag; der Pfeil ‹ zeigt die Woche davor.

## Selbst entschieden
- Die gemessene Zeit in «Dein Tag und deine Woche» bleibt getrennt (Regel vom 27.11.: die Schätzung wird nie verglichen), das Wort «gemessen» steht jetzt dabei.
- Sportjahr und Sport-Rückblick nutzen dieselbe Regel, damit alle Zahlen übereinstimmen.

## Entscheide (eigene Datei `docs/decisions/woche-eine-rechnung.md`)
- 05.12.2026: Noah «1a» (überall Montag bis Sonntag, alle Zahlen aus einer Rechnung).

## Stand im Plan (roadmap.md / vorhaben.md)
- Unverändert.

## Prüfschritte (nach dem Merge)
1. Auswerten › Woche: Zeitraum zeigt Montag bis heute; Stunden im Bericht, Wochenpensum und Wochenrückblick sind gleich.
2. ‹ im Zeitraum: eine ganze Woche Montag bis Sonntag.
