# Kilometer-Stein, Höhenmeter-Jahr und Stunden-Stein

09.12.2026 · Auftrag: Noah «Challenges 13 15 17 Meilensteine 18, 19, 20, 21, 22» (Thread «Alle Auswertungen mit allen Daten sicherstellen», an den Challenges-Thread weitergegeben); hier Paket 1 mit 18, 20 und 22

- **Alle drei laufen über die bestehende Sternen-Rechnung** (`src/lib/flowms.js`, Tageskarten aus `src/lib/flow/msdata.js`); es gibt keine neue Zahl an einer neuen Stelle. Die Stufen lassen sich wie bei allen Meilensteinen ändern oder ausblenden (`flow.msTune`), schon verdiente Sterne bekommen den Tag, an dem sie wirklich erreicht wurden.
- **Kilometer-Stein («Velo-km insgesamt»):** alle km mit dem Velo seit der ersten Fahrt in der App (dieselbe Tageszahl wie «Velo-km {Jahr}», aber ohne Jahresgrenze), ein Stern alle 5'000 km von 10'000 bis 40'000. Noahs Wunsch nannte 20'000 und 25'000 km; seine Zahl liegt schon darüber, darum reichen die Stufen von 10'000 bis 40'000 und der nächste Stern ist immer sichtbar.
- **Prognose «Bei deinem Tempo der letzten 12 Monate: etwa am …»** (`src/lib/flow/msprognose.js`): Durchschnitt der letzten 365 Tage (bei jüngerem Verlauf seit dem ersten Wert), keine Aussage bei weniger als 8 Wochen Daten oder wenn der Tag mehr als zehn Jahre entfernt wäre. Eine Beobachtung, nie ein Urteil. Sie steht auch bei «Stunden insgesamt».
- **Höhenmeter-Jahr («Höhenmeter {Jahr}»):** die Höhenmeter der Velofahrten aus Strava (`rideHmByDay`, ignorierte Velos zählen nie, Indoor-Fahrten zählen wie bei den km, Noah 30.11.2026 «1b»), ab 1. Januar. Der Everest (8'849 m) ist Stern 1; die Etappen sind 1, 2, 3, 5, 8, 10 und 12 Everests. Jedes Jahr beginnt wieder bei 0, die Stufen bleiben.
- **Stunden-Stein («Stunden insgesamt»):** alle Stunden Bewegung seit dem ersten Eintrag (die Einheiten von Auswerten: Strava, Uhr und Haken), ein Stern alle 500 Stunden von 500 bis 3'500.
- Höchstens 7 Stufen pro Meilenstein bleibt die Grenze der Seite; die Stufenlisten reichen für Jahre.
