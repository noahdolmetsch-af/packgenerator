# La-Gloria-Klicktest, Paket 3: späte Anmeldung und Doppelte

30.12.2026 · Fortsetzung von `rennen-klicktest-paket1.md` und `rennen-klicktest-2.md` (Noah «löse alle probleme» 29.12.2026; ★-Wahl 4a und 5a).

- **5a:** Fristen, die vor dem Eintragen der Tour lagen (`trip.createdAt`), zählen «ab heute»: `sinceOf`, `shiftedDue`, `isShifted` in `src/lib/race/countdown-lib.js`, `paperDueSince` in `prep-lib.js`. Eigene Tage bleiben.
- **4a:** `doublesOf` verbindet Namen über Wortmengen (Nummer, Klammer, «mAh» zählen nicht; das Kürzere hat mindestens zwei Wörter und steht ganz im Längeren). Nur ein Vorschlag mit Rückgängig.
- **Offen:** Tage aus dem Zeitplan auf der Tour-Seite (Wahl 3a, `trip.days` gegen Plan), Rennen-Grundliste (nicht gewählt), Cut-off und Höhenmeter (Rennen-Thread).
